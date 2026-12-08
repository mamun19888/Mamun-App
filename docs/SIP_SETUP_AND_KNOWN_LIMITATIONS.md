# KOTHON (`com.kothon.sip`) — SIP Setup, Compatibility & Known Limitations

## 1. Configured Android SDK Compatibility Targets
- `minSdk = 26` (Android 8.0)
- `targetSdk = 37` (Android 17 stable)
- `compileSdk = 37` (Android 17 stable)
- Zero Android 18 Beta APIs are used.

## 2. SIP Account Setup Guide
Open **Settings → 1. SIP Accounts → Add**:
- **Display Name**: Friendly label shown on calls and dashboard (e.g., `KOTHON Office`).
- **SIP Username / Auth Username**: Extension or subscriber ID from your VoIP/PBX provider.
- **SIP Password**: Stored encrypted via hardware-backed Android Keystore (`AES/GCM/NoPadding`). Never logged.
- **SIP Server / Domain & Port**: e.g., `sip.yourprovider.com`, Port `5060` (UDP/TCP) or `5061` (TLS).
- **STUN / TURN Servers**: Configure if your carrier NAT blocks symmetric RTP media.
- **Transport**: Choose `TLS` (recommended with SRTP enabled), `TCP` (better battery life under NAT), or `UDP`.

## 3. Licensing Requirements
- **PJSIP (`pjproject`)**: Dual-licensed under **GPLv2** or a commercial license from Teluu. Closed-source Google Play distribution requires a commercial PJSIP license or GPLv2 compliance.
- **Opus Codec**: BSD-style 3-clause license.
- **OpenSSL (for SIP TLS)**: Apache 2.0 license (OpenSSL 3.x).
- **AndroidX / Jetpack Compose / Room**: Apache License 2.0.

## 4. Infrastructure & Platform Requirements (Android 8–17)
- **Foreground Services (API 34–37)**: `KothonCallService` gates `FOREGROUND_SERVICE_TYPE_MICROPHONE` on runtime `RECORD_AUDIO` permission and uses `FOREGROUND_SERVICE_TYPE_PHONE_CALL`.
- **Full-Screen Incoming Calls (API 34–37)**: `KothonCallService` checks `NotificationManager.canUseFullScreenIntent()`, and Settings includes a direct shortcut to `ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT`.
- **Incoming Calls After Process Termination**: Reliable wake-up after Doze or process death requires a provider push wake-up gateway (e.g., Kamailio / Asterisk / FreeSWITCH + FCM push) prior to forwarding SIP `INVITE`.
- **HD Voice, Call Waiting, Hold/Swap & 3-Way Conference**: Depend on endpoint and SIP provider support (`Opus`/`G.722`, `re-INVITE`/`UPDATE`, concurrent dialogs, conference bridge).
- **Wi-Fi & Mobile Data Calling**: SIP VoIP over IP data networks, not carrier cellular IMS / native VoWiFi.

## 5. Honest Verification Status
- **Configured in Source**: `minSdk = 26`, `targetSdk = 37`, `compileSdk = 37`, AGP `8.9.1`, Kotlin `2.1.10`, Android 8–17 permission/foreground-service/lockscreen guards, and 16 KB `jniLibs` packaging.
- **Not Yet Built or Device-Tested**: This cloud Node/Vite environment has no Android SDK, NDK, Gradle runtime, or Android devices. Actual APK compilation, `libpjsua2.so` ARM/16 KB verification, and live SIP calling QA across Android 8–17 devices must be executed in Android Studio prior to claiming verified compatibility.
