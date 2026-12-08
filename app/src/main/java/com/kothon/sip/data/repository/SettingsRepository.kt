package com.kothon.sip.data.repository

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import com.kothon.sip.domain.model.AccentPreset
import com.kothon.sip.domain.model.AppLanguage
import com.kothon.sip.domain.model.KothonSettingsState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

class SettingsRepository(context: Context) {

    private val prefs: SharedPreferences = run {
        val masterKey = MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()

        EncryptedSharedPreferences.create(
            context,
            PREFS_NAME,
            masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    private val _state = MutableStateFlow(readState())
    val state: StateFlow<KothonSettingsState> = _state.asStateFlow()

    fun update(transform: (KothonSettingsState) -> KothonSettingsState) {
        val updated = transform(_state.value)
        writeState(updated)
        _state.value = updated
    }

    private fun readState(): KothonSettingsState {
        val accentName = prefs.getString(KEY_ACCENT, AccentPreset.ELECTRIC_CYAN.name)
        val langCode = prefs.getString(KEY_LANGUAGE, AppLanguage.ENGLISH.code)
        return KothonSettingsState(
            isDarkTheme = prefs.getBoolean(KEY_DARK_THEME, true),
            accentPreset = AccentPreset.entries.find { it.name == accentName }
                ?: AccentPreset.ELECTRIC_CYAN,
            language = AppLanguage.entries.find { it.code == langCode } ?: AppLanguage.ENGLISH,
            wifiOnlyVoip = prefs.getBoolean(KEY_WIFI_ONLY, false),
            autoReregisterOnNetworkChange = prefs.getBoolean(KEY_AUTO_REREGISTER, true),
            keepAliveIntervalSec = prefs.getInt(KEY_KEEP_ALIVE, 90),
            startRegistrationOnLaunch = prefs.getBoolean(KEY_START_ON_LAUNCH, false),
            callWaitingEnabled = prefs.getBoolean(KEY_CALL_WAITING, true),
            autoCallRecordingEnabled = prefs.getBoolean(KEY_AUTO_RECORDING, false),
            recordingConsentAccepted = prefs.getBoolean(KEY_RECORDING_CONSENT, false),
            preferOpusCodec = prefs.getBoolean(KEY_PREFER_OPUS, true),
            allowG711Alaw = prefs.getBoolean(KEY_G711_ALAW, true),
            allowG711Ulaw = prefs.getBoolean(KEY_G711_ULAW, true),
            echoCancellation = prefs.getBoolean(KEY_AEC, true),
            noiseSuppression = prefs.getBoolean(KEY_NS, true),
            preferSrtp = prefs.getBoolean(KEY_SRTP, true),
            batterySaverMode = prefs.getBoolean(KEY_BATTERY_SAVER, true),
            pushWakeupEnabled = prefs.getBoolean(KEY_PUSH_WAKEUP, false)
        )
    }

    private fun writeState(s: KothonSettingsState) {
        prefs.edit()
            .putBoolean(KEY_DARK_THEME, s.isDarkTheme)
            .putString(KEY_ACCENT, s.accentPreset.name)
            .putString(KEY_LANGUAGE, s.language.code)
            .putBoolean(KEY_WIFI_ONLY, s.wifiOnlyVoip)
            .putBoolean(KEY_AUTO_REREGISTER, s.autoReregisterOnNetworkChange)
            .putInt(KEY_KEEP_ALIVE, s.keepAliveIntervalSec)
            .putBoolean(KEY_START_ON_LAUNCH, s.startRegistrationOnLaunch)
            .putBoolean(KEY_CALL_WAITING, s.callWaitingEnabled)
            .putBoolean(KEY_AUTO_RECORDING, s.autoCallRecordingEnabled)
            .putBoolean(KEY_RECORDING_CONSENT, s.recordingConsentAccepted)
            .putBoolean(KEY_PREFER_OPUS, s.preferOpusCodec)
            .putBoolean(KEY_G711_ALAW, s.allowG711Alaw)
            .putBoolean(KEY_G711_ULAW, s.allowG711Ulaw)
            .putBoolean(KEY_AEC, s.echoCancellation)
            .putBoolean(KEY_NS, s.noiseSuppression)
            .putBoolean(KEY_SRTP, s.preferSrtp)
            .putBoolean(KEY_BATTERY_SAVER, s.batterySaverMode)
            .putBoolean(KEY_PUSH_WAKEUP, s.pushWakeupEnabled)
            .apply()
    }

    companion object {
        private const val PREFS_NAME = "kothon_secure_prefs"
        private const val KEY_DARK_THEME = "dark_theme"
        private const val KEY_ACCENT = "accent_preset"
        private const val KEY_LANGUAGE = "language"
        private const val KEY_WIFI_ONLY = "wifi_only"
        private const val KEY_AUTO_REREGISTER = "auto_reregister"
        private const val KEY_KEEP_ALIVE = "keep_alive_sec"
        private const val KEY_START_ON_LAUNCH = "start_on_launch"
        private const val KEY_CALL_WAITING = "call_waiting"
        private const val KEY_AUTO_RECORDING = "auto_recording"
        private const val KEY_RECORDING_CONSENT = "recording_consent"
        private const val KEY_PREFER_OPUS = "prefer_opus"
        private const val KEY_G711_ALAW = "g711_alaw"
        private const val KEY_G711_ULAW = "g711_ulaw"
        private const val KEY_AEC = "aec"
        private const val KEY_NS = "ns"
        private const val KEY_SRTP = "srtp"
        private const val KEY_BATTERY_SAVER = "battery_saver"
        private const val KEY_PUSH_WAKEUP = "push_wakeup"
    }
}
