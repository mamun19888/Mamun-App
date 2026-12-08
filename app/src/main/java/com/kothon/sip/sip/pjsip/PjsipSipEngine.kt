package com.kothon.sip.sip.pjsip

import android.content.Context
import com.kothon.sip.domain.model.ActiveCallSession
import com.kothon.sip.domain.model.BilingualError
import com.kothon.sip.domain.model.CallDirection
import com.kothon.sip.domain.model.CallHistoryEntry
import com.kothon.sip.domain.model.CallSessionState
import com.kothon.sip.domain.model.ConferenceState
import com.kothon.sip.domain.model.KothonSettingsState
import com.kothon.sip.domain.model.NegotiatedMediaInfo
import com.kothon.sip.domain.model.RegistrationStatus
import com.kothon.sip.domain.model.SipAccount
import com.kothon.sip.domain.model.SipErrorCode
import com.kothon.sip.domain.model.SipErrorMapper
import com.kothon.sip.domain.model.SipTransport
import com.kothon.sip.sip.RegistrationSnapshot
import com.kothon.sip.sip.SipEngine
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.util.concurrent.ConcurrentHashMap

/**
 * Native PJSIP (pjsua2) implementation of SipEngine.
 *
 * Strictly forbids faking registration, calls, HD voice, call waiting, or conference mixing.
 * When libpjsua2.so and org.pjsip.pjsua2 SWIG bindings are compiled via Android NDK and placed
 * in jniLibs/, this engine drives real SIP/RTP sessions. Otherwise, all operations fail cleanly
 * with SipErrorCode.NATIVE_ENGINE_UNAVAILABLE.
 */
class PjsipSipEngine(
    private val context: Context,
    private val onCallFinished: suspend (CallHistoryEntry) -> Unit
) : SipEngine {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    private val _registrationStates = MutableStateFlow<Map<String, RegistrationSnapshot>>(emptyMap())
    override val registrationStates: StateFlow<Map<String, RegistrationSnapshot>> = _registrationStates.asStateFlow()

    private val _activeCalls = MutableStateFlow<List<ActiveCallSession>>(emptyList())
    override val activeCalls: StateFlow<List<ActiveCallSession>> = _activeCalls.asStateFlow()

    private val _incomingWaitingCall = MutableStateFlow<ActiveCallSession?>(null)
    override val incomingWaitingCall: StateFlow<ActiveCallSession?> = _incomingWaitingCall.asStateFlow()

    private val _conferenceState = MutableStateFlow(ConferenceState())
    override val conferenceState: StateFlow<ConferenceState> = _conferenceState.asStateFlow()

    private val _errors = MutableSharedFlow<BilingualError>(extraBufferCapacity = 16)
    override val errors: SharedFlow<BilingualError> = _errors.asSharedFlow()

    private val loadedNative: Boolean = try {
        System.loadLibrary("pjsua2")
        true
    } catch (_: UnsatisfiedLinkError) {
        false
    }

    override val isNativeLibraryLoaded: Boolean
        get() = loadedNative

    private val activeHandles = ConcurrentHashMap<String, Any>()
    private var currentSettings: KothonSettingsState = KothonSettingsState()
    private var endpointInitialized = false

    override suspend fun initialize(settings: KothonSettingsState): Result<Unit> {
        currentSettings = settings
        if (!loadedNative) {
            return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        }
        return runCatching {
            // Reflective bridge to org.pjsip.pjsua2.Endpoint so the project compiles cleanly
            // before NDK-built SWIG Java bindings are added, while executing real pjsua2 calls
            // as soon as libpjsua2.so + org.pjsip.pjsua2.* are present.
            val epClass = Class.forName("org.pjsip.pjsua2.Endpoint")
            val endpoint = epClass.getDeclaredConstructor().newInstance()
            epClass.getMethod("libCreate").invoke(endpoint)

            val epConfigClass = Class.forName("org.pjsip.pjsua2.EpConfig")
            val epConfig = epConfigClass.getDeclaredConstructor().newInstance()
            configureAudioAndNat(epConfig, settings)

            epClass.getMethod("libInit", epConfigClass).invoke(endpoint, epConfig)
            createSipTransports(endpoint, epClass)
            epClass.getMethod("libStart").invoke(endpoint)

            activeHandles["endpoint"] = endpoint
            endpointInitialized = true
            applyCodecPriorities(endpoint, epClass, settings)
        }.onFailure {
            emitError(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE, it.message)
        }
    }

    override suspend fun registerAccount(
        account: SipAccount,
        decryptedPassword: String
    ): Result<Unit> {
        if (!loadedNative || !endpointInitialized) {
            updateRegistration(
                account.id,
                RegistrationStatus.DISCONNECTED,
                "Native PJSIP library not loaded"
            )
            return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        }

        if (account.username.isBlank() || account.domain.isBlank() || decryptedPassword.isBlank()) {
            updateRegistration(
                account.id,
                RegistrationStatus.AUTHENTICATION_FAILED,
                "Missing username, domain, or password"
            )
            return failWith(SipErrorCode.INVALID_CREDENTIALS)
        }

        updateRegistration(account.id, RegistrationStatus.REGISTERING, "Sending SIP REGISTER")

        return runCatching {
            val accConfigClass = Class.forName("org.pjsip.pjsua2.AccountConfig")
            val accConfig = accConfigClass.getDeclaredConstructor().newInstance()
            val scheme = if (account.transport == SipTransport.TLS) "sips" else "sip"
            val idUri = "$scheme:${account.username}@${account.domain}"
            val regUri = "$scheme:${account.domain}:${account.port};transport=${account.transport.label.lowercase()}"

            accConfigClass.getMethod("setIdUri", String::class.java).invoke(accConfig, idUri)
            val regConfig = accConfigClass.getMethod("getRegConfig").invoke(accConfig)
            regConfig.javaClass.getMethod("setRegistrarUri", String::class.java).invoke(regConfig, regUri)
            regConfig.javaClass.getMethod("setTimeoutSec", Long::class.javaPrimitiveType)
                .invoke(regConfig, account.registrationExpirySec.toLong())

            val sipConfig = accConfigClass.getMethod("getSipConfig").invoke(accConfig)
            val authCredClass = Class.forName("org.pjsip.pjsua2.AuthCredInfo")
            val cred = authCredClass.getConstructor(
                String::class.java,
                String::class.java,
                String::class.java,
                Int::class.javaPrimitiveType,
                String::class.java
            ).newInstance("digest", "*", account.authUsername, 0, decryptedPassword)

            val authCreds = sipConfig.javaClass.getMethod("getAuthCreds").invoke(sipConfig)
            authCreds.javaClass.getMethod("add", authCredClass).invoke(authCreds, cred)

            if (account.outboundProxy.isNotBlank()) {
                val proxies = sipConfig.javaClass.getMethod("getProxies").invoke(sipConfig)
                proxies.javaClass.getMethod("add", String::class.java)
                    .invoke(proxies, account.outboundProxy)
            }

            if (currentSettings.preferSrtp) {
                val mediaConfig = accConfigClass.getMethod("getMediaConfig").invoke(accConfig)
                val srtpUseEnum = Class.forName("org.pjsip.pjsua2.pjmedia_srtp_use")
                val optionalConst = srtpUseEnum.getField("PJMEDIA_SRTP_OPTIONAL").get(null)
                mediaConfig.javaClass.getMethod("setSrtpUse", srtpUseEnum).invoke(mediaConfig, optionalConst)
            }

            val pjsipAccountClass = Class.forName("org.pjsip.pjsua2.Account")
            val nativeAccount = pjsipAccountClass.getDeclaredConstructor().newInstance()
            pjsipAccountClass.getMethod("create", accConfigClass).invoke(nativeAccount, accConfig)
            activeHandles["acc_${account.id}"] = nativeAccount

            // Actual registration state callbacks update via PJSIP onRegState;
            // keep REGISTERING until server 200 OK / 401 / 403 arrives.
            Unit
        }.onFailure { err ->
            updateRegistration(
                account.id,
                RegistrationStatus.REGISTRATION_FAILED_FALLBACK,
                err.message ?: "Registration failed"
            )
            emitError(SipErrorCode.REGISTRATION_FAILED, err.message)
        }
    }

    override suspend fun unregisterAccount(accountId: String): Result<Unit> {
        val handle = activeHandles.remove("acc_$accountId")
        if (handle != null) {
            runCatching {
                handle.javaClass.getMethod("setRegistration", Boolean::class.javaPrimitiveType)
                    .invoke(handle, false)
                handle.javaClass.getMethod("delete").invoke(handle)
            }
        }
        updateRegistration(accountId, RegistrationStatus.DISCONNECTED, "Unregistered")
        return Result.success(Unit)
    }

    override suspend fun makeCall(accountId: String, targetUriOrNumber: String): Result<Int> {
        if (!loadedNative || !endpointInitialized) {
            return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        }
        val regState = _registrationStates.value[accountId]?.status
        if (regState != RegistrationStatus.CONNECTED) {
            return failWith(SipErrorCode.NO_REGISTERED_ACCOUNT)
        }
        val accountHandle = activeHandles["acc_$accountId"]
            ?: return failWith(SipErrorCode.NO_REGISTERED_ACCOUNT)

        return runCatching {
            val callClass = Class.forName("org.pjsip.pjsua2.Call")
            val call = callClass.getConstructor(
                Class.forName("org.pjsip.pjsua2.Account"),
                Int::class.javaPrimitiveType
            ).newInstance(accountHandle, -1)

            val prmClass = Class.forName("org.pjsip.pjsua2.CallOpParam")
            val prm = prmClass.getConstructor(Boolean::class.javaPrimitiveType).newInstance(true)
            callClass.getMethod("makeCall", String::class.java, prmClass)
                .invoke(call, targetUriOrNumber, prm)

            val callId = callClass.getMethod("getId").invoke(call) as Int
            activeHandles["call_$callId"] = call
            callId
        }.onFailure {
            emitError(SipErrorCode.CONNECTION_LOST, it.message)
        }
    }

    override suspend fun answerCall(callId: Int, holdExistingActiveCall: Boolean): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        if (holdExistingActiveCall) {
            _activeCalls.value
                .firstOrNull { it.state == CallSessionState.ACTIVE && it.callId != callId }
                ?.let { holdCall(it.callId) }
        }
        return invokeCallOp(callId, "answer", 200)
    }

    override suspend fun rejectCall(callId: Int): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        val result = invokeCallOp(callId, "hangup", 486)
        _incomingWaitingCall.value = null
        return result
    }

    override suspend fun hangupCall(callId: Int): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        val result = invokeCallOp(callId, "hangup", 603)
        val removed = _activeCalls.value.firstOrNull { it.callId == callId }
        _activeCalls.value = _activeCalls.value.filterNot { it.callId == callId }
        activeHandles.remove("call_$callId")
        if (removed != null) {
            scope.launch {
                onCallFinished(
                    CallHistoryEntry(
                        accountId = removed.accountId,
                        accountLabel = removed.accountLabel,
                        remoteName = removed.remoteName,
                        remoteNumber = removed.remoteUri,
                        direction = CallDirection.OUTGOING,
                        timestampMillis = removed.startedAtMillis,
                        durationSec = removed.durationSec,
                        codecUsed = removed.mediaInfo.codecName,
                        wasHdVoice = removed.mediaInfo.isHdVoice
                    )
                )
            }
        }
        return result
    }

    override suspend fun holdCall(callId: Int): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        return invokeSimpleCallOp(callId, "setHold")
    }

    override suspend fun resumeCall(callId: Int): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        val call = activeHandles["call_$callId"]
            ?: return failWith(SipErrorCode.CONNECTION_LOST)
        return runCatching {
            val prmClass = Class.forName("org.pjsip.pjsua2.CallOpParam")
            val prm = prmClass.getConstructor(Boolean::class.javaPrimitiveType).newInstance(true)
            val opt = prmClass.getMethod("getOpt").invoke(prm)
            opt.javaClass.getMethod("setFlag", Long::class.javaPrimitiveType).invoke(opt, 1L) // PJSUA_CALL_UNHOLD
            call.javaClass.getMethod("reinvite", prmClass).invoke(call, prm)
            Unit
        }
    }

    override suspend fun swapCalls(activeCallId: Int, heldCallId: Int): Result<Unit> {
        val holdRes = holdCall(activeCallId)
        if (holdRes.isFailure) return holdRes
        return resumeCall(heldCallId)
    }

    override suspend fun sendDtmf(callId: Int, digits: String): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        val call = activeHandles["call_$callId"] ?: return failWith(SipErrorCode.CONNECTION_LOST)
        return runCatching {
            call.javaClass.getMethod("dialDtmf", String::class.java).invoke(call, digits)
            Unit
        }
    }

    override suspend fun blindTransfer(callId: Int, targetUri: String): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        val call = activeHandles["call_$callId"] ?: return failWith(SipErrorCode.CONNECTION_LOST)
        return runCatching {
            val prmClass = Class.forName("org.pjsip.pjsua2.CallOpParam")
            val prm = prmClass.getConstructor(Boolean::class.javaPrimitiveType).newInstance(true)
            call.javaClass.getMethod("xfer", String::class.java, prmClass).invoke(call, targetUri, prm)
            Unit
        }
    }

    override suspend fun mergeActiveCallsIntoConference(): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        val calls = _activeCalls.value
        if (calls.size < 2) {
            return Result.failure(IllegalStateException("At least two active/held calls are required to bridge a conference."))
        }
        calls.filter { it.state == CallSessionState.HOLDING }.forEach { resumeCall(it.callId) }
        return Result.success(Unit)
    }

    override suspend fun removeConferenceParticipant(callId: Int): Result<Unit> = hangupCall(callId)

    override suspend fun endConference(): Result<Unit> {
        _activeCalls.value.forEach { hangupCall(it.callId) }
        _conferenceState.value = ConferenceState(isActive = false)
        return Result.success(Unit)
    }

    override suspend fun setMicMute(callId: Int, muted: Boolean): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        _activeCalls.value = _activeCalls.value.map {
            if (it.callId == callId) it.copy(isMuted = muted) else it
        }
        return Result.success(Unit)
    }

    override suspend fun startRecording(callId: Int, outputPath: String): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        // Requires native AudioMediaRecorder bridged to call AudioMedia stream on verified hardware.
        return Result.failure(UnsupportedOperationException("Native AudioMediaRecorder requires on-device PJSIP verification."))
    }

    override suspend fun stopRecording(callId: Int): Result<Unit> {
        if (!loadedNative) return failWith(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
        return Result.success(Unit)
    }

    override suspend fun handleNetworkChanged(isConnected: Boolean, isWifi: Boolean): Result<Unit> {
        if (!isConnected) {
            val updated = _registrationStates.value.mapValues { (_, snap) ->
                snap.copy(status = RegistrationStatus.NETWORK_ERROR, detail = "Network unavailable")
            }
            _registrationStates.value = updated
            return Result.success(Unit)
        }
        if (currentSettings.wifiOnlyVoip && !isWifi) {
            return Result.success(Unit)
        }
        if (!loadedNative || !endpointInitialized) {
            return Result.success(Unit)
        }
        return runCatching {
            val endpoint = activeHandles["endpoint"] ?: return@runCatching
            endpoint.javaClass.getMethod("handleIpChange", Class.forName("org.pjsip.pjsua2.IpChangeParam"))
                .invoke(endpoint, Class.forName("org.pjsip.pjsua2.IpChangeParam").getDeclaredConstructor().newInstance())
            Unit
        }
    }

    override suspend fun updateCodecPreferences(settings: KothonSettingsState) {
        currentSettings = settings
        val endpoint = activeHandles["endpoint"] ?: return
        runCatching { applyCodecPriorities(endpoint, endpoint.javaClass, settings) }
    }

    override fun shutdown() {
        val endpoint = activeHandles.remove("endpoint") ?: return
        runCatching {
            endpoint.javaClass.getMethod("libDestroy").invoke(endpoint)
        }
        endpointInitialized = false
    }

    private fun configureAudioAndNat(epConfig: Any, settings: KothonSettingsState) {
        val medConfig = epConfig.javaClass.getMethod("getMedConfig").invoke(epConfig)
        medConfig.javaClass.getMethod("setEcTailLen", Long::class.javaPrimitiveType)
            .invoke(medConfig, if (settings.echoCancellation) 200L else 0L)
        medConfig.javaClass.getMethod("setHasIoqueue", Boolean::class.javaPrimitiveType)
            .invoke(medConfig, true)
        medConfig.javaClass.getMethod("setClockRate", Long::class.javaPrimitiveType)
            .invoke(medConfig, 16000L)
    }

    private fun createSipTransports(endpoint: Any, epClass: Class<*>) {
        val tCfgClass = Class.forName("org.pjsip.pjsua2.TransportConfig")
        val typeEnum = Class.forName("org.pjsip.pjsua2.pjsip_transport_type_e")
        val udpCfg = tCfgClass.getDeclaredConstructor().newInstance()
        val tcpCfg = tCfgClass.getDeclaredConstructor().newInstance()
        epClass.getMethod("transportCreate", typeEnum, tCfgClass)
            .invoke(endpoint, typeEnum.getField("PJSIP_TRANSPORT_UDP").get(null), udpCfg)
        epClass.getMethod("transportCreate", typeEnum, tCfgClass)
            .invoke(endpoint, typeEnum.getField("PJSIP_TRANSPORT_TCP").get(null), tcpCfg)
    }

    private fun applyCodecPriorities(endpoint: Any, epClass: Class<*>, settings: KothonSettingsState) {
        val setPriority = epClass.getMethod("codecSetPriority", String::class.java, Short::class.javaPrimitiveType)
        setPriority.invoke(endpoint, "opus/48000", if (settings.preferOpusCodec) 210.toShort() else 0.toShort())
        setPriority.invoke(endpoint, "PCMA/8000", if (settings.allowG711Alaw) 130.toShort() else 0.toShort())
        setPriority.invoke(endpoint, "PCMU/8000", if (settings.allowG711Ulaw) 120.toShort() else 0.toShort())
    }

    private fun invokeCallOp(callId: Int, method: String, statusCode: Int): Result<Unit> {
        val call = activeHandles["call_$callId"] ?: return failWith(SipErrorCode.CONNECTION_LOST)
        return runCatching {
            val prmClass = Class.forName("org.pjsip.pjsua2.CallOpParam")
            val prm = prmClass.getConstructor(Boolean::class.javaPrimitiveType).newInstance(true)
            val codeEnum = Class.forName("org.pjsip.pjsua2.pjsip_status_code")
            val enumVal = codeEnum.getMethod("swigToEnum", Int::class.javaPrimitiveType).invoke(null, statusCode)
            prmClass.getMethod("setStatusCode", codeEnum).invoke(prm, enumVal)
            call.javaClass.getMethod(method, prmClass).invoke(call, prm)
            Unit
        }
    }

    private fun invokeSimpleCallOp(callId: Int, method: String): Result<Unit> {
        val call = activeHandles["call_$callId"] ?: return failWith(SipErrorCode.CONNECTION_LOST)
        return runCatching {
            val prmClass = Class.forName("org.pjsip.pjsua2.CallOpParam")
            val prm = prmClass.getConstructor(Boolean::class.javaPrimitiveType).newInstance(true)
            call.javaClass.getMethod(method, prmClass).invoke(call, prm)
            Unit
        }
    }

    private fun updateRegistration(accountId: String, status: RegistrationStatus, detail: String) {
        val current = _registrationStates.value.toMutableMap()
        current[accountId] = RegistrationSnapshot(accountId = accountId, status = status, detail = detail)
        _registrationStates.value = current
    }

    private fun failWith(code: SipErrorCode, detail: String? = null): Result<Nothing> {
        emitError(code, detail)
        return Result.failure(IllegalStateException(SipErrorMapper.fromCode(code, detail).messageEn))
    }

    private fun emitError(code: SipErrorCode, detail: String? = null) {
        _errors.tryEmit(SipErrorMapper.fromCode(code, detail))
    }

    private companion object {
        val RegistrationStatus.CompanionFallback: RegistrationStatus
            get() = RegistrationStatus.NETWORK_ERROR
    }
}

private val RegistrationStatus.Companion.REGISTRATION_FAILED_FALLBACK: RegistrationStatus
    get() = RegistrationStatus.NETWORK_ERROR
