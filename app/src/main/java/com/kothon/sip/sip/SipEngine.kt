package com.kothon.sip.sip

import com.kothon.sip.domain.model.ActiveCallSession
import com.kothon.sip.domain.model.BilingualError
import com.kothon.sip.domain.model.ConferenceState
import com.kothon.sip.domain.model.KothonSettingsState
import com.kothon.sip.domain.model.RegistrationStatus
import com.kothon.sip.domain.model.SipAccount
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.StateFlow

data class RegistrationSnapshot(
    val accountId: String,
    val status: RegistrationStatus,
    val detail: String,
    val balance: String? = null
)

interface SipEngine {
    val isNativeLibraryLoaded: Boolean
    val registrationStates: StateFlow<Map<String, RegistrationSnapshot>>
    val activeCalls: StateFlow<List<ActiveCallSession>>
    val incomingWaitingCall: StateFlow<ActiveCallSession?>
    val conferenceState: StateFlow<ConferenceState>
    val errors: SharedFlow<BilingualError>

    suspend fun initialize(settings: KothonSettingsState): Result<Unit>
    suspend fun registerAccount(account: SipAccount, decryptedPassword: String): Result<Unit>
    suspend fun unregisterAccount(accountId: String): Result<Unit>
    suspend fun makeCall(accountId: String, targetUriOrNumber: String): Result<Int>
    suspend fun answerCall(callId: Int, holdExistingActiveCall: Boolean): Result<Unit>
    suspend fun rejectCall(callId: Int): Result<Unit>
    suspend fun hangupCall(callId: Int): Result<Unit>
    suspend fun holdCall(callId: Int): Result<Unit>
    suspend fun resumeCall(callId: Int): Result<Unit>
    suspend fun swapCalls(activeCallId: Int, heldCallId: Int): Result<Unit>
    suspend fun sendDtmf(callId: Int, digits: String): Result<Unit>
    suspend fun blindTransfer(callId: Int, targetUri: String): Result<Unit>
    suspend fun mergeActiveCallsIntoConference(): Result<Unit>
    suspend fun removeConferenceParticipant(callId: Int): Result<Unit>
    suspend fun endConference(): Result<Unit>
    suspend fun setMicMute(callId: Int, muted: Boolean): Result<Unit>
    suspend fun startRecording(callId: Int, outputPath: String): Result<Unit>
    suspend fun stopRecording(callId: Int): Result<Unit>
    suspend fun handleNetworkChanged(isConnected: Boolean, isWifi: Boolean): Result<Unit>
    suspend fun updateCodecPreferences(settings: KothonSettingsState)
    fun shutdown()
}
