package com.kothon.sip.domain.model

enum class SipTransport(val label: String, val defaultPort: Int) {
    UDP("UDP", 5060),
    TCP("TCP", 5060),
    TLS("TLS", 5061)
}

enum class RegistrationStatus(
    val titleEn: String,
    val titleBn: String
) {
    CONNECTED("Connected", "সংযুক্ত"),
    REGISTERING("Registering", "রেজিস্টার হচ্ছে"),
    DISCONNECTED("Disconnected", "বিচ্ছিন্ন"),
    AUTHENTICATION_FAILED("Authentication Failed", "প্রমাণীকরণ ব্যর্থ"),
    NETWORK_ERROR("Network Error", "নেটওয়ার্ক ত্রুটি")
}

data class SipAccount(
    val id: String,
    val displayName: String,
    val username: String,
    val authUsername: String,
    val domain: String,
    val port: Int = 5060,
    val transport: SipTransport = SipTransport.UDP,
    val outboundProxy: String = "",
    val stunServer: String = "",
    val turnServer: String = "",
    val registrationExpirySec: Int = 300,
    val isEnabled: Boolean = true,
    val isDefault: Boolean = false,
    val registrationStatus: RegistrationStatus = RegistrationStatus.DISCONNECTED,
    val statusDetail: String = "Not registered",
    val accountBalance: String? = null
)

data class SipAccountForm(
    val id: String? = null,
    val displayName: String = "",
    val username: String = "",
    val authUsername: String = "",
    val password: String = "",
    val domain: String = "",
    val port: Int = 5060,
    val transport: SipTransport = SipTransport.UDP,
    val outboundProxy: String = "",
    val stunServer: String = "",
    val turnServer: String = "",
    val registrationExpirySec: Int = 300,
    val isEnabled: Boolean = true,
    val isDefault: Boolean = false
)

enum class CallDirection {
    INCOMING,
    OUTGOING,
    MISSED,
    REJECTED
}

enum class CallSessionState {
    DIALING,
    RINGING,
    INCOMING,
    ACTIVE,
    HOLDING,
    ENDED
}

data class NegotiatedMediaInfo(
    val codecName: String = "None",
    val clockRateHz: Int = 8000,
    val isHdVoice: Boolean = false,
    val srtpEncrypted: Boolean = false,
    val jitterMs: Int = 0,
    val packetLossPercent: Float = 0f,
    val rttMs: Int = 0
) {
    companion object {
        fun computeIsHd(codecName: String, clockRateHz: Int, packetLossPercent: Float): Boolean {
            val widebandCodec = codecName.equals("opus", ignoreCase = true) ||
                codecName.equals("G722", ignoreCase = true) ||
                codecName.equals("AMR-WB", ignoreCase = true)
            return widebandCodec && clockRateHz >= 16000 && packetLossPercent < 3.0f
        }
    }
}

data class ActiveCallSession(
    val callId: Int,
    val accountId: String,
    val accountLabel: String,
    val remoteName: String,
    val remoteUri: String,
    val state: CallSessionState,
    val startedAtMillis: Long,
    val durationSec: Long = 0,
    val isMuted: Boolean = false,
    val isSpeakerOn: Boolean = false,
    val isBluetoothOn: Boolean = false,
    val isRecording: Boolean = false,
    val mediaInfo: NegotiatedMediaInfo = NegotiatedMediaInfo()
)

data class ConferenceParticipant(
    val callId: Int,
    val displayName: String,
    val uri: String,
    val isMuted: Boolean = false
)

data class ConferenceState(
    val isActive: Boolean = false,
    val participants: List<ConferenceParticipant> = emptyList(),
    val providerNote: String = "Requires SIP provider or bridge support for 3-way mixing."
)

data class CallHistoryEntry(
    val id: Long = 0,
    val accountId: String,
    val accountLabel: String,
    val remoteName: String,
    val remoteNumber: String,
    val direction: CallDirection,
    val timestampMillis: Long,
    val durationSec: Long,
    val codecUsed: String,
    val wasHdVoice: Boolean
)

data class DeviceContact(
    val id: String,
    val displayName: String,
    val phoneNumbers: List<String>,
    val sipUris: List<String>,
    val isFavorite: Boolean = false,
    val speedDialDigit: Int? = null
)

data class RecordingEntry(
    val id: Long = 0,
    val fileName: String,
    val filePath: String,
    val remoteNumber: String,
    val remoteName: String,
    val createdAtMillis: Long,
    val durationSec: Long,
    val isEncrypted: Boolean = true
)

enum class NetworkType {
    WIFI,
    CELLULAR,
    ETHERNET,
    NONE
}

data class NetworkStatusInfo(
    val isConnected: Boolean = false,
    val networkType: NetworkType = NetworkType.NONE,
    val isMetered: Boolean = false,
    val localIpAddress: String? = null
)

enum class AppLanguage(val code: String, val label: String) {
    ENGLISH("en", "English"),
    BENGALI("bn", "বাংলা")
}

enum class AccentPreset(val label: String, val primaryHex: Long, val secondaryHex: Long) {
    ELECTRIC_CYAN("Electric Cyan", 0xFF36D9E8, 0xFF278BFF),
    ROYAL_VIOLET("Royal Violet", 0xFF795BFF, 0xFF36D9E8),
    BENGAL_GOLD("Bengal Gold", 0xFFD6B46A, 0xFF278BFF),
    COBALT_BLUE("Cobalt Blue", 0xFF278BFF, 0xFFC7D2E0)
}

enum class AudioRoute {
    EARPIECE,
    SPEAKER,
    BLUETOOTH
}

data class KothonSettingsState(
    val isDarkTheme: Boolean = true,
    val accentPreset: AccentPreset = AccentPreset.ELECTRIC_CYAN,
    val language: AppLanguage = AppLanguage.ENGLISH,
    val wifiOnlyVoip: Boolean = false,
    val autoReregisterOnNetworkChange: Boolean = true,
    val keepAliveIntervalSec: Int = 90,
    val startRegistrationOnLaunch: Boolean = false,
    val callWaitingEnabled: Boolean = true,
    val autoCallRecordingEnabled: Boolean = false,
    val recordingConsentAccepted: Boolean = false,
    val preferOpusCodec: Boolean = true,
    val allowG711Alaw: Boolean = true,
    val allowG711Ulaw: Boolean = true,
    val echoCancellation: Boolean = true,
    val noiseSuppression: Boolean = true,
    val preferSrtp: Boolean = true,
    val batterySaverMode: Boolean = true,
    val pushWakeupEnabled: Boolean = false
)
