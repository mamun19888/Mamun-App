package com.kothon.sip.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.kothon.sip.audio.KothonAudioManager
import com.kothon.sip.data.repository.CallHistoryRepository
import com.kothon.sip.data.repository.DeviceContactsRepository
import com.kothon.sip.data.repository.SettingsRepository
import com.kothon.sip.data.repository.SipAccountRepository
import com.kothon.sip.domain.model.ActiveCallSession
import com.kothon.sip.domain.model.AudioRoute
import com.kothon.sip.domain.model.BilingualError
import com.kothon.sip.domain.model.CallHistoryEntry
import com.kothon.sip.domain.model.ConferenceState
import com.kothon.sip.domain.model.DeviceContact
import com.kothon.sip.domain.model.KothonSettingsState
import com.kothon.sip.domain.model.NetworkStatusInfo
import com.kothon.sip.domain.model.RecordingEntry
import com.kothon.sip.domain.model.RegistrationStatus
import com.kothon.sip.domain.model.SipAccount
import com.kothon.sip.domain.model.SipAccountForm
import com.kothon.sip.domain.model.SipErrorCode
import com.kothon.sip.domain.model.SipErrorMapper
import com.kothon.sip.network.NetworkConnectivityObserver
import com.kothon.sip.recording.CallRecordingManager
import com.kothon.sip.sip.SipEngine
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class KothonViewModel(
    private val accountRepository: SipAccountRepository,
    private val callHistoryRepository: CallHistoryRepository,
    private val contactsRepository: DeviceContactsRepository,
    private val settingsRepository: SettingsRepository,
    private val recordingManager: CallRecordingManager,
    private val audioManager: KothonAudioManager,
    private val networkObserver: NetworkConnectivityObserver,
    private val sipEngine: SipEngine
) : ViewModel() {

    val settings: StateFlow<KothonSettingsState> = settingsRepository.state
    val networkStatus: StateFlow<NetworkStatusInfo> = networkObserver.status
    val activeCalls: StateFlow<List<ActiveCallSession>> = sipEngine.activeCalls
    val incomingWaitingCall: StateFlow<ActiveCallSession?> = sipEngine.incomingWaitingCall
    val conferenceState: StateFlow<ConferenceState> = sipEngine.conferenceState

    val accounts: StateFlow<List<SipAccount>> = combine(
        accountRepository.observeAccounts(),
        sipEngine.registrationStates
    ) { stored, liveMap ->
        stored.map { acc ->
            val snap = liveMap[acc.id]
            if (snap != null) {
                acc.copy(
                    registrationStatus = snap.status,
                    statusDetail = snap.detail,
                    accountBalance = snap.balance
                )
            } else {
                acc
            }
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val callHistory: StateFlow<List<CallHistoryEntry>> = callHistoryRepository.observeHistory()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val recordings: StateFlow<List<RecordingEntry>> = recordingManager.observeRecordings()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    private val _contacts = MutableStateFlow<List<DeviceContact>>(emptyList())
    val contacts: StateFlow<List<DeviceContact>> = _contacts.asStateFlow()

    private val _hasContactsPermission = MutableStateFlow(contactsRepository.hasContactsPermission())
    val hasContactsPermission: StateFlow<Boolean> = _hasContactsPermission.asStateFlow()

    private val _lastError = MutableStateFlow<BilingualError?>(null)
    val lastError: StateFlow<BilingualError?> = _lastError.asStateFlow()

    private val _selectedAudioRoute = MutableStateFlow(AudioRoute.EARPIECE)
    val selectedAudioRoute: StateFlow<AudioRoute> = _selectedAudioRoute.asStateFlow()

    val isNativeSipReady: Boolean
        get() = sipEngine.isNativeLibraryLoaded

    init {
        networkObserver.start()
        viewModelScope.launch {
            sipEngine.initialize(settings.value)
            if (contactsRepository.hasContactsPermission()) {
                _contacts.value = contactsRepository.loadContacts()
            }
        }
        viewModelScope.launch {
            sipEngine.errors.collect { err ->
                _lastError.value = err
            }
        }
    }

    fun dismissError() {
        _lastError.value = null
    }

    fun refreshContactsPermissionAndLoad() {
        val granted = contactsRepository.hasContactsPermission()
        _hasContactsPermission.value = granted
        if (granted) {
            viewModelScope.launch {
                _contacts.value = contactsRepository.loadContacts()
            }
        }
    }

    fun updateSettings(transform: (KothonSettingsState) -> KothonSettingsState) {
        settingsRepository.update(transform)
        viewModelScope.launch {
            sipEngine.updateCodecPreferences(settings.value)
        }
    }

    fun saveAccount(form: SipAccountForm, registerImmediately: Boolean = true) {
        viewModelScope.launch {
            val saved = accountRepository.saveAccount(form)
            if (registerImmediately && saved.isEnabled) {
                registerAccount(saved.id)
            }
        }
    }

    fun registerAccount(accountId: String) {
        viewModelScope.launch {
            val account = accounts.value.firstOrNull { it.id == accountId } ?: return@launch
            if (!networkStatus.value.isConnected) {
                _lastError.value = SipErrorMapper.fromCode(SipErrorCode.NETWORK_UNAVAILABLE)
                return@launch
            }
            val password = accountRepository.getDecryptedPassword(accountId)
            sipEngine.registerAccount(account, password)
        }
    }

    fun unregisterAccount(accountId: String) {
        viewModelScope.launch {
            sipEngine.unregisterAccount(accountId)
        }
    }

    fun setDefaultAccount(accountId: String) {
        viewModelScope.launch {
            accountRepository.setDefaultAccount(accountId)
        }
    }

    fun setAccountEnabled(accountId: String, enabled: Boolean) {
        viewModelScope.launch {
            accountRepository.setAccountEnabled(accountId, enabled)
            if (!enabled) {
                sipEngine.unregisterAccount(accountId)
            } else {
                registerAccount(accountId)
            }
        }
    }

    fun deleteAccount(accountId: String) {
        viewModelScope.launch {
            sipEngine.unregisterAccount(accountId)
            accountRepository.deleteAccount(accountId)
        }
    }

    fun placeSipCall(targetNumberOrUri: String, explicitAccountId: String? = null) {
        val cleanTarget = targetNumberOrUri.trim()
        if (cleanTarget.isEmpty()) return

        if (!networkStatus.value.isConnected) {
            _lastError.value = SipErrorMapper.fromCode(SipErrorCode.NETWORK_UNAVAILABLE)
            return
        }

        val net = networkStatus.value
        if (settings.value.wifiOnlyVoip && net.networkType != com.kothon.sip.domain.model.NetworkType.WIFI) {
            _lastError.value = SipErrorMapper.fromCode(
                SipErrorCode.NETWORK_UNAVAILABLE,
                "Wi-Fi Only mode enabled"
            )
            return
        }

        val targetAccount = accounts.value.firstOrNull { it.id == explicitAccountId }
            ?: accounts.value.firstOrNull { it.isDefault && it.isEnabled }
            ?: accounts.value.firstOrNull { it.isEnabled }

        if (targetAccount == null) {
            _lastError.value = SipErrorMapper.fromCode(SipErrorCode.NO_REGISTERED_ACCOUNT)
            return
        }

        if (!sipEngine.isNativeLibraryLoaded) {
            _lastError.value = SipErrorMapper.fromCode(SipErrorCode.NATIVE_ENGINE_UNAVAILABLE)
            return
        }

        if (targetAccount.registrationStatus != RegistrationStatus.CONNECTED) {
            _lastError.value = SipErrorMapper.fromCode(SipErrorCode.NO_REGISTERED_ACCOUNT)
            return
        }

        viewModelScope.launch {
            audioManager.requestVoipAudioFocus()
            sipEngine.makeCall(targetAccount.id, cleanTarget)
        }
    }

    fun acceptIncomingCall(callId: Int, holdCurrent: Boolean) {
        viewModelScope.launch {
            audioManager.requestVoipAudioFocus()
            sipEngine.answerCall(callId, holdExistingActiveCall = holdCurrent)
        }
    }

    fun rejectIncomingCall(callId: Int) {
        viewModelScope.launch {
            sipEngine.rejectCall(callId)
        }
    }

    fun hangupCall(callId: Int) {
        viewModelScope.launch {
            sipEngine.hangupCall(callId)
            if (activeCalls.value.isEmpty()) {
                audioManager.releaseVoipAudioFocus()
            }
        }
    }

    fun toggleHold(call: ActiveCallSession) {
        viewModelScope.launch {
            if (call.state == com.kothon.sip.domain.model.CallSessionState.HOLDING) {
                sipEngine.resumeCall(call.callId)
            } else {
                sipEngine.holdCall(call.callId)
            }
        }
    }

    fun swapActiveAndHeldCalls(activeCallId: Int, heldCallId: Int) {
        viewModelScope.launch {
            sipEngine.swapCalls(activeCallId, heldCallId)
        }
    }

    fun sendDtmf(callId: Int, digit: String) {
        viewModelScope.launch {
            sipEngine.sendDtmf(callId, digit)
        }
    }

    fun toggleMute(call: ActiveCallSession) {
        val nextMuted = !call.isMuted
        audioManager.setMicrophoneMuted(nextMuted)
        viewModelScope.launch {
            sipEngine.setMicMute(call.callId, nextMuted)
        }
    }

    fun setAudioRoute(route: AudioRoute) {
        if (audioManager.setAudioRoute(route)) {
            _selectedAudioRoute.value = route
        }
    }

    fun mergeConference() {
        viewModelScope.launch {
            sipEngine.mergeActiveCallsIntoConference()
        }
    }

    fun deleteCallHistoryItem(id: Long) {
        viewModelScope.launch { callHistoryRepository.deleteRecord(id) }
    }

    fun clearCallHistory() {
        viewModelScope.launch { callHistoryRepository.clearAll() }
    }

    fun renameRecording(entry: RecordingEntry, newName: String) {
        viewModelScope.launch { recordingManager.renameRecording(entry, newName) }
    }

    fun deleteRecording(entry: RecordingEntry) {
        viewModelScope.launch { recordingManager.deleteRecording(entry) }
    }

    override fun onCleared() {
        networkObserver.stop()
        audioManager.releaseVoipAudioFocus()
        sipEngine.shutdown()
        super.onCleared()
    }
}
