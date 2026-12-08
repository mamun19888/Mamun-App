package com.kothon.sip.di

import android.content.Context
import com.kothon.sip.audio.KothonAudioManager
import com.kothon.sip.data.local.KothonDatabase
import com.kothon.sip.data.repository.CallHistoryRepository
import com.kothon.sip.data.repository.DeviceContactsRepository
import com.kothon.sip.data.repository.SettingsRepository
import com.kothon.sip.data.repository.SipAccountRepository
import com.kothon.sip.network.NetworkConnectivityObserver
import com.kothon.sip.recording.CallRecordingManager
import com.kothon.sip.security.KeystoreCryptoManager
import com.kothon.sip.sip.SipEngine
import com.kothon.sip.sip.pjsip.PjsipSipEngine
import com.kothon.sip.ui.viewmodel.KothonViewModel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

class AppContainer(context: Context) {
    private val appScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    private val database = KothonDatabase.getInstance(context)
    private val cryptoManager = KeystoreCryptoManager()
    val settingsRepository = SettingsRepository(context)
    val accountRepository = SipAccountRepository(database.accountDao(), cryptoManager)
    val callHistoryRepository = CallHistoryRepository(database.callHistoryDao())
    val contactsRepository = DeviceContactsRepository(context)
    val recordingManager = CallRecordingManager(context, database.recordingDao())
    val audioManager = KothonAudioManager(context)

    val sipEngine: SipEngine = PjsipSipEngine(
        context = context,
        onCallFinished = { entry -> callHistoryRepository.recordCall(entry) }
    )

    val networkObserver = NetworkConnectivityObserver(context) { net ->
        if (settingsRepository.state.value.autoReregisterOnNetworkChange) {
            appScope.launch {
                sipEngine.handleNetworkChanged(
                    isConnected = net.isConnected,
                    isWifi = net.networkType == com.kothon.sip.domain.model.NetworkType.WIFI
                )
            }
        }
    }

    val viewModel: KothonViewModel by lazy {
        KothonViewModel(
            accountRepository = accountRepository,
            callHistoryRepository = callHistoryRepository,
            contactsRepository = contactsRepository,
            settingsRepository = settingsRepository,
            recordingManager = recordingManager,
            audioManager = audioManager,
            networkObserver = networkObserver,
            sipEngine = sipEngine
        )
    }
}
