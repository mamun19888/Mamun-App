# KOTHON (`com.kothon.sip`) — Build, Android 8–17 Compatibility & APK Signing Guide

## 1. Configured SDK & Toolchain Versions
- **Application ID**: `com.kothon.sip`
- **minSdk**: `26` (Android 8.0 Oreo)
- **targetSdk**: `37` (Android 17 stable)
- **compileSdk**: `37` (Android 17 stable)
- **Android Gradle Plugin (AGP)**: `8.9.1` (Gradle `8.11.1`)
- **Kotlin / KSP**: `2.1.10` / `2.1.10-1.0.31`
- **Beta API Policy**: Zero Android 18 Beta APIs are referenced; all runtime checks stay within stable API levels 26–37.

## 2. Prerequisites
- Android Studio Meerkat (2024.3.1+) or newer
- Android SDK Platform 37 (`compileSdk = 37`)
- JDK 17
- Android NDK r28+ and SWIG 4.x (recommended for 16 KB page-size alignment on Android 15–17)

## 3. Building Native PJSIP (`libpjsua2.so`) for ARM & 16 KB Page Alignment
Android 15, 16, and 17 `arm64-v8a` devices require 16 KB ELF page alignment for all native `.so` libraries:

1. Download PJSIP (`pjproject` 2.14+) from `https://github.com/pjsip/pjproject/releases`.
2. Configure `pjlib/include/pj/config_site.h`:
   ```c
   #define PJ_CONFIG_ANDROID 1
   #define PJMEDIA_HAS_OPUS_CODEC 1
   #define PJMEDIA_HAS_SRTP 1
   #include <pj/config_site_sample.h>
   ```
3. Compile with NDK r28+ and explicit 16 KB linker alignment for `arm64-v8a`, `armeabi-v7a`, and `x86_64`:
   ```bash
   export ANDROID_NDK_ROOT=/path/to/android-sdk/ndk/28.x
   CFLAGS="-D__BIONIC_NO_PAGE_SIZE_MACRO" \
   LDFLAGS="-Wl,-z,max-page-size=16384" \
   TARGET_ABI=arm64-v8a \
   ./configure-android --use-ndk-cflags --with-ssl=/path/to/openssl --with-opus=/path/to/opus
   make dep && make
   ```
4. Verify 16 KB segment alignment (`align 0x4000`):
   ```bash
   $ANDROID_NDK_ROOT/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-readelf -l libpjsua2.so | grep LOAD
   ```
5. Place `libpjsua2.so` and companion `.so` binaries in `app/src/main/jniLibs/<abi>/`, and generated `org/pjsip/pjsua2/*.java` SWIG bindings in `app/src/main/java/org/pjsip/pjsua2/`.
   (`app/build.gradle.kts` sets `packaging.jniLibs.useLegacyPackaging = false`.)

## 4. Release Keystore & Signing
Generate a release keystore (keep outside Git):
```bash
keytool -genkeypair -v \
  -keystore kothon-release.jks \
  -alias kothon-release \
  -keyalg RSA -keysize 2048 -validity 10000
```

Export environment variables and build the signed release APK:
```bash
export KOTHON_KEYSTORE_PATH="/path/to/kothon-release.jks"
export KOTHON_KEYSTORE_PASSWORD="your-store-password"
export KOTHON_KEY_ALIAS="kothon-release"
export KOTHON_KEY_PASSWORD="your-key-password"

./gradlew assembleRelease
apksigner verify --verbose app/build/outputs/apk/release/app-release.apk
```

## 5. Multi-Version Device Verification Checklist (Android 8.0 – Android 17)
Before asserting runtime compatibility on target Android releases, install and verify on physical devices or emulators covering:
- **Android 8.0–9 (API 26–28)**: Notification channels, legacy `FLAG_SHOW_WHEN_LOCKED`, Bluetooth SCO fallback.
- **Android 10–11 (API 29–30)**: Foreground service `phoneCall`, scoped storage / encrypted files.
- **Android 12–13 (API 31–33)**: `BLUETOOTH_CONNECT`, `POST_NOTIFICATIONS`, `AudioManager.setCommunicationDevice`, SplashScreen API.
- **Android 14–17 (API 34–37)**: `FOREGROUND_SERVICE_PHONE_CALL` / `MICROPHONE` permission gates, `canUseFullScreenIntent()`, 16 KB page alignment on `arm64-v8a`.
