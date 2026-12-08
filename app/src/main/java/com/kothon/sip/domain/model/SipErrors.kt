package com.kothon.sip.domain.model

enum class SipErrorCode {
    INVALID_CREDENTIALS,
    REGISTRATION_FAILED,
    SERVER_UNAVAILABLE,
    NETWORK_UNAVAILABLE,
    CALL_REJECTED,
    BUSY,
    NO_ANSWER,
    AUDIO_PERMISSION_DENIED,
    MICROPHONE_UNAVAILABLE,
    CODEC_NEGOTIATION_FAILED,
    CONNECTION_LOST,
    PUSH_NOTIFICATION_FAILED,
    NATIVE_ENGINE_UNAVAILABLE,
    NO_REGISTERED_ACCOUNT
}

data class BilingualError(
    val code: SipErrorCode,
    val messageEn: String,
    val messageBn: String
)

object SipErrorMapper {
    fun fromCode(code: SipErrorCode, detail: String? = null): BilingualError {
        val suffix = if (!detail.isNullOrBlank()) " ($detail)" else ""
        return when (code) {
            SipErrorCode.INVALID_CREDENTIALS -> BilingualError(
                code,
                "Invalid SIP username or password$suffix.",
                "SIP ইউজারনেম বা পাসওয়ার্ড সঠিক নয়$suffix।"
            )
            SipErrorCode.REGISTRATION_FAILED -> BilingualError(
                code,
                "SIP registration failed$suffix.",
                "SIP রেজিস্ট্রেশন ব্যর্থ হয়েছে$suffix।"
            )
            SipErrorCode.SERVER_UNAVAILABLE -> BilingualError(
                code,
                "SIP server unreachable or timed out$suffix.",
                "SIP সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি$suffix।"
            )
            SipErrorCode.NETWORK_UNAVAILABLE -> BilingualError(
                code,
                "No active Wi-Fi or mobile data connection.",
                "সক্রিয় Wi-Fi বা মোবাইল ডেটা সংযোগ নেই।"
            )
            SipErrorCode.CALL_REJECTED -> BilingualError(
                code,
                "Call was rejected by the remote party.",
                "অপর প্রান্ত থেকে কলটি প্রত্যাখ্যান করা হয়েছে।"
            )
            SipErrorCode.BUSY -> BilingualError(
                code,
                "Remote party is busy on another call.",
                "অপর প্রান্ত বর্তমানে অন্য কলে ব্যস্ত আছেন।"
            )
            SipErrorCode.NO_ANSWER -> BilingualError(
                code,
                "No answer from destination.",
                "কোনো উত্তর পাওয়া যায়নি।"
            )
            SipErrorCode.AUDIO_PERMISSION_DENIED -> BilingualError(
                code,
                "Microphone permission is required to place or answer SIP calls.",
                "SIP কল করতে বা গ্রহণ করতে মাইক্রোফোন অনুমতি প্রয়োজন।"
            )
            SipErrorCode.MICROPHONE_UNAVAILABLE -> BilingualError(
                code,
                "Audio capture device is currently busy or unavailable.",
                "মাইক্রোফোন বর্তমানে ব্যবহারযোগ্য নয়।"
            )
            SipErrorCode.CODEC_NEGOTIATION_FAILED -> BilingualError(
                code,
                "No compatible audio codec could be negotiated with the server.",
                "সার্ভারের সাথে সামঞ্জস্যপূর্ণ অডিও কোডেক মেলেনি।"
            )
            SipErrorCode.CONNECTION_LOST -> BilingualError(
                code,
                "SIP signaling or media connection lost during call.",
                "কল চলাকালীন সংযোগ বিচ্ছিন্ন হয়েছে।"
            )
            SipErrorCode.PUSH_NOTIFICATION_FAILED -> BilingualError(
                code,
                "Push wake-up service is not configured for background wakeups.",
                "ব্যাকগ্রাউন্ড কলের জন্য পুশ নোটিফিকেশন কনফিগার করা নেই।"
            )
            SipErrorCode.NATIVE_ENGINE_UNAVAILABLE -> BilingualError(
                code,
                "Native PJSIP library (libpjsua2.so) is not bundled in this build.",
                "এই বিল্ডে নেটিভ PJSIP লাইব্রেরি (libpjsua2.so) সংযুক্ত নেই।"
            )
            SipErrorCode.NO_REGISTERED_ACCOUNT -> BilingualError(
                code,
                "Configure and register a SIP account before placing calls.",
                "কল করার আগে একটি SIP অ্যাকাউন্ট কনফিগার ও রেজিস্টার করুন।"
            )
        }
    }

    fun fromSipStatusCode(sipStatus: Int): SipErrorCode = when (sipStatus) {
        401, 403, 407 -> SipErrorCode.INVALID_CREDENTIALS
        408, 502, 503, 504 -> SipErrorCode.SERVER_UNAVAILABLE
        486, 600 -> SipErrorCode.BUSY
        480, 487 -> SipErrorCode.NO_ANSWER
        603 -> SipErrorCode.CALL_REJECTED
        488 -> SipErrorCode.CODEC_NEGOTIATION_FAILED
        else -> SipErrorCode.REGISTRATION_FAILED
    }
}
