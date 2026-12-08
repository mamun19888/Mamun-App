import mainActivityKt from '../../app/src/main/java/com/kothon/sip/MainActivity.kt?raw';
import kothonApplicationKt from '../../app/src/main/java/com/kothon/sip/KothonApplication.kt?raw';
import appContainerKt from '../../app/src/main/java/com/kothon/sip/di/AppContainer.kt?raw';
import sipModelsKt from '../../app/src/main/java/com/kothon/sip/domain/model/SipModels.kt?raw';
import sipErrorsKt from '../../app/src/main/java/com/kothon/sip/domain/model/SipErrors.kt?raw';
import keystoreCryptoKt from '../../app/src/main/java/com/kothon/sip/security/KeystoreCryptoManager.kt?raw';
import entitiesKt from '../../app/src/main/java/com/kothon/sip/data/local/KothonEntities.kt?raw';
import daosKt from '../../app/src/main/java/com/kothon/sip/data/local/KothonDaos.kt?raw';
import databaseKt from '../../app/src/main/java/com/kothon/sip/data/local/KothonDatabase.kt?raw';
import accountRepoKt from '../../app/src/main/java/com/kothon/sip/data/repository/SipAccountRepository.kt?raw';
import historyRepoKt from '../../app/src/main/java/com/kothon/sip/data/repository/CallHistoryRepository.kt?raw';
import contactsRepoKt from '../../app/src/main/java/com/kothon/sip/data/repository/DeviceContactsRepository.kt?raw';
import settingsRepoKt from '../../app/src/main/java/com/kothon/sip/data/repository/SettingsRepository.kt?raw';
import sipEngineKt from '../../app/src/main/java/com/kothon/sip/sip/SipEngine.kt?raw';
import pjsipEngineKt from '../../app/src/main/java/com/kothon/sip/sip/pjsip/PjsipSipEngine.kt?raw';
import audioManagerKt from '../../app/src/main/java/com/kothon/sip/audio/KothonAudioManager.kt?raw';
import recordingManagerKt from '../../app/src/main/java/com/kothon/sip/recording/CallRecordingManager.kt?raw';
import networkObserverKt from '../../app/src/main/java/com/kothon/sip/network/NetworkConnectivityObserver.kt?raw';
import callServiceKt from '../../app/src/main/java/com/kothon/sip/service/KothonCallService.kt?raw';
import colorKt from '../../app/src/main/java/com/kothon/sip/ui/theme/Color.kt?raw';
import typeKt from '../../app/src/main/java/com/kothon/sip/ui/theme/Type.kt?raw';
import themeKt from '../../app/src/main/java/com/kothon/sip/ui/theme/Theme.kt?raw';
import viewModelKt from '../../app/src/main/java/com/kothon/sip/ui/viewmodel/KothonViewModel.kt?raw';
import destinationKt from '../../app/src/main/java/com/kothon/sip/ui/navigation/KothonDestination.kt?raw';
import navGraphKt from '../../app/src/main/java/com/kothon/sip/ui/navigation/KothonNavGraph.kt?raw';
import homeDashboardKt from '../../app/src/main/java/com/kothon/sip/ui/screens/HomeDashboardScreen.kt?raw';
import keypadScreenKt from '../../app/src/main/java/com/kothon/sip/ui/screens/KeypadScreen.kt?raw';
import recentsScreenKt from '../../app/src/main/java/com/kothon/sip/ui/screens/RecentsScreen.kt?raw';
import contactsScreenKt from '../../app/src/main/java/com/kothon/sip/ui/screens/ContactsScreen.kt?raw';
import settingsScreenKt from '../../app/src/main/java/com/kothon/sip/ui/screens/SettingsScreen.kt?raw';
import activeCallKt from '../../app/src/main/java/com/kothon/sip/ui/call/ActiveCallScreen.kt?raw';
import incomingCallKt from '../../app/src/main/java/com/kothon/sip/ui/call/IncomingCallActivity.kt?raw';
import appBuildGradle from '../../app/build.gradle.kts?raw';
import libsVersionsToml from '../../gradle/libs.versions.toml?raw';
import gradleWrapperProps from '../../gradle/wrapper/gradle-wrapper.properties?raw';
import androidManifestXml from '../../app/src/main/AndroidManifest.xml?raw';
import buildDocsMd from '../../docs/BUILD_AND_SIGNING.md?raw';
import limitationsDocsMd from '../../docs/SIP_SETUP_AND_KNOWN_LIMITATIONS.md?raw';

export interface AndroidProjectFile {
  id: string;
  name: string;
  path: string;
  group:
    | 'SIP Engine & Audio'
    | 'Data, Room & Security'
    | 'UI, Theme & Navigation'
    | 'Gradle, Manifest & Docs';
  summary: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidProjectFile[] = [
  {
    id: 'pjsip-engine',
    name: 'PjsipSipEngine.kt',
    path: 'app/src/main/java/com/kothon/sip/sip/pjsip/PjsipSipEngine.kt',
    group: 'SIP Engine & Audio',
    summary: 'Native libpjsua2 bridge supporting UDP/TCP/TLS, SRTP, Opus/G.711 codecs, Hold/Swap, Call Waiting, DTMF, and Conference.',
    content: pjsipEngineKt,
  },
  {
    id: 'sip-engine',
    name: 'SipEngine.kt',
    path: 'app/src/main/java/com/kothon/sip/sip/SipEngine.kt',
    group: 'SIP Engine & Audio',
    summary: 'Clean Architecture SIP engine interface with StateFlow registration and call state contracts.',
    content: sipEngineKt,
  },
  {
    id: 'audio-manager',
    name: 'KothonAudioManager.kt',
    path: 'app/src/main/java/com/kothon/sip/audio/KothonAudioManager.kt',
    group: 'SIP Engine & Audio',
    summary: 'Android AudioManager voice communication focus, microphone mute, speakerphone, and Bluetooth SCO/BLE routing.',
    content: audioManagerKt,
  },
  {
    id: 'network-observer',
    name: 'NetworkConnectivityObserver.kt',
    path: 'app/src/main/java/com/kothon/sip/network/NetworkConnectivityObserver.kt',
    group: 'SIP Engine & Audio',
    summary: 'Event-driven ConnectivityManager callback for Wi-Fi and Mobile Data VoIP handoff without polling.',
    content: networkObserverKt,
  },
  {
    id: 'call-service',
    name: 'KothonCallService.kt',
    path: 'app/src/main/java/com/kothon/sip/service/KothonCallService.kt',
    group: 'SIP Engine & Audio',
    summary: 'Foreground phoneCall|microphone service and Android 8+ notification channels.',
    content: callServiceKt,
  },
  {
    id: 'recording-manager',
    name: 'CallRecordingManager.kt',
    path: 'app/src/main/java/com/kothon/sip/recording/CallRecordingManager.kt',
    group: 'SIP Engine & Audio',
    summary: 'AES-256 EncryptedFile local call recording manager with legal consent enforcement.',
    content: recordingManagerKt,
  },
  {
    id: 'keystore-crypto',
    name: 'KeystoreCryptoManager.kt',
    path: 'app/src/main/java/com/kothon/sip/security/KeystoreCryptoManager.kt',
    group: 'Data, Room & Security',
    summary: 'Hardware-backed Android Keystore AES-GCM cipher protecting SIP account passwords.',
    content: keystoreCryptoKt,
  },
  {
    id: 'sip-models',
    name: 'SipModels.kt',
    path: 'app/src/main/java/com/kothon/sip/domain/model/SipModels.kt',
    group: 'Data, Room & Security',
    summary: 'Domain models for SIP accounts, negotiated codec quality, call waiting, conference, and settings.',
    content: sipModelsKt,
  },
  {
    id: 'sip-errors',
    name: 'SipErrors.kt',
    path: 'app/src/main/java/com/kothon/sip/domain/model/SipErrors.kt',
    group: 'Data, Room & Security',
    summary: 'Bilingual English and Bengali SIP status and runtime error mapper.',
    content: sipErrorsKt,
  },
  {
    id: 'room-db',
    name: 'KothonDatabase.kt',
    path: 'app/src/main/java/com/kothon/sip/data/local/KothonDatabase.kt',
    group: 'Data, Room & Security',
    summary: 'Room database persisting SIP accounts, call history, and encrypted recording metadata.',
    content: databaseKt,
  },
  {
    id: 'room-entities',
    name: 'KothonEntities.kt',
    path: 'app/src/main/java/com/kothon/sip/data/local/KothonEntities.kt',
    group: 'Data, Room & Security',
    summary: 'Room SQLite entity definitions.',
    content: entitiesKt,
  },
  {
    id: 'room-daos',
    name: 'KothonDaos.kt',
    path: 'app/src/main/java/com/kothon/sip/data/local/KothonDaos.kt',
    group: 'Data, Room & Security',
    summary: 'Room DAO queries for reactive Flow observation.',
    content: daosKt,
  },
  {
    id: 'account-repo',
    name: 'SipAccountRepository.kt',
    path: 'app/src/main/java/com/kothon/sip/data/repository/SipAccountRepository.kt',
    group: 'Data, Room & Security',
    summary: 'Account CRUD repository encrypting passwords via KeystoreCryptoManager.',
    content: accountRepoKt,
  },
  {
    id: 'history-repo',
    name: 'CallHistoryRepository.kt',
    path: 'app/src/main/java/com/kothon/sip/data/repository/CallHistoryRepository.kt',
    group: 'Data, Room & Security',
    summary: 'Room-backed call log repository.',
    content: historyRepoKt,
  },
  {
    id: 'contacts-repo',
    name: 'DeviceContactsRepository.kt',
    path: 'app/src/main/java/com/kothon/sip/data/repository/DeviceContactsRepository.kt',
    group: 'Data, Room & Security',
    summary: 'On-device ContactsContract reader supporting phone numbers and SIP URIs without uploading.',
    content: contactsRepoKt,
  },
  {
    id: 'settings-repo',
    name: 'SettingsRepository.kt',
    path: 'app/src/main/java/com/kothon/sip/data/repository/SettingsRepository.kt',
    group: 'Data, Room & Security',
    summary: 'EncryptedSharedPreferences store for all 14 KOTHON settings sections.',
    content: settingsRepoKt,
  },
  {
    id: 'home-dashboard',
    name: 'HomeDashboardScreen.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/screens/HomeDashboardScreen.kt',
    group: 'UI, Theme & Navigation',
    summary: 'One UI-inspired SIP Dashboard with real registration status, network status, stats, and favorites.',
    content: homeDashboardKt,
  },
  {
    id: 'keypad-screen',
    name: 'KeypadScreen.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/screens/KeypadScreen.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Full SIP keypad supporting DTMF tones, international dialing, SIP URIs, copy/paste, and redial.',
    content: keypadScreenKt,
  },
  {
    id: 'recents-screen',
    name: 'RecentsScreen.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/screens/RecentsScreen.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Filterable Room call history screen with details dialog and callback.',
    content: recentsScreenKt,
  },
  {
    id: 'contacts-screen',
    name: 'ContactsScreen.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/screens/ContactsScreen.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Device contacts and SIP URI directory with consent gate.',
    content: contactsScreenKt,
  },
  {
    id: 'settings-screen',
    name: 'SettingsScreen.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/screens/SettingsScreen.kt',
    group: 'UI, Theme & Navigation',
    summary: 'All 14 settings sections including full SIP Account Manager and EN/বাংলা language switcher.',
    content: settingsScreenKt,
  },
  {
    id: 'active-call',
    name: 'ActiveCallScreen.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/call/ActiveCallScreen.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Full-screen VoIP call screen with Call Waiting, Hold/Swap, 3-Way Conference, DTMF, and HD Voice status.',
    content: activeCallKt,
  },
  {
    id: 'incoming-call',
    name: 'IncomingCallActivity.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/call/IncomingCallActivity.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Lock-screen full-screen incoming SIP call activity.',
    content: incomingCallKt,
  },
  {
    id: 'viewmodel',
    name: 'KothonViewModel.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/viewmodel/KothonViewModel.kt',
    group: 'UI, Theme & Navigation',
    summary: 'MVVM ViewModel orchestrating SIP registration, calls, audio routing, and Room state.',
    content: viewModelKt,
  },
  {
    id: 'nav-graph',
    name: 'KothonNavGraph.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/navigation/KothonNavGraph.kt',
    group: 'UI, Theme & Navigation',
    summary: '5-tab One UI navigation scaffold and active call overlay switching.',
    content: navGraphKt,
  },
  {
    id: 'destination',
    name: 'KothonDestination.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/navigation/KothonDestination.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Home, Keypad, Recents, Contacts, and Settings destination definitions.',
    content: destinationKt,
  },
  {
    id: 'theme',
    name: 'Theme.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/theme/Theme.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Material 3 Dark/Light theme with custom AccentPreset support.',
    content: themeKt,
  },
  {
    id: 'color',
    name: 'Color.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/theme/Color.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Official KOTHON brand palette (#081426, #101E35, #278BFF, #36D9E8, #795BFF, #C7D2E0, #D6B46A).',
    content: colorKt,
  },
  {
    id: 'type',
    name: 'Type.kt',
    path: 'app/src/main/java/com/kothon/sip/ui/theme/Type.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Plus Jakarta Sans and Noto Sans Bengali typography definitions.',
    content: typeKt,
  },
  {
    id: 'main-activity',
    name: 'MainActivity.kt',
    path: 'app/src/main/java/com/kothon/sip/MainActivity.kt',
    group: 'UI, Theme & Navigation',
    summary: 'SplashScreen host activity requesting VoIP microphone, notification, and Bluetooth permissions.',
    content: mainActivityKt,
  },
  {
    id: 'app-container',
    name: 'AppContainer.kt',
    path: 'app/src/main/java/com/kothon/sip/di/AppContainer.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Clean Architecture dependency container.',
    content: appContainerKt,
  },
  {
    id: 'kothon-app',
    name: 'KothonApplication.kt',
    path: 'app/src/main/java/com/kothon/sip/KothonApplication.kt',
    group: 'UI, Theme & Navigation',
    summary: 'Application class creating notification channels and DI container.',
    content: kothonApplicationKt,
  },
  {
    id: 'app-gradle',
    name: 'app/build.gradle.kts',
    path: 'app/build.gradle.kts',
    group: 'Gradle, Manifest & Docs',
    summary: 'Module Gradle build config for com.kothon.sip v1.0.0 (minSdk 26, compileSdk 37, targetSdk 37, 16KB jniLibs).',
    content: appBuildGradle,
  },
  {
    id: 'libs-toml',
    name: 'libs.versions.toml',
    path: 'gradle/libs.versions.toml',
    group: 'Gradle, Manifest & Docs',
    summary: 'Version catalog for AGP 8.9.1, Kotlin 2.1.10, Compose BOM 2025.02.00, Room, and Security Crypto.',
    content: libsVersionsToml,
  },
  {
    id: 'gradle-wrapper',
    name: 'gradle-wrapper.properties',
    path: 'gradle/wrapper/gradle-wrapper.properties',
    group: 'Gradle, Manifest & Docs',
    summary: 'Gradle 8.11.1 wrapper distribution configuration for AGP 8.9.1.',
    content: gradleWrapperProps,
  },
  {
    id: 'manifest',
    name: 'AndroidManifest.xml',
    path: 'app/src/main/AndroidManifest.xml',
    group: 'Gradle, Manifest & Docs',
    summary: 'VoIP permissions, ForegroundService declaration, lock-screen activity, and adaptive icons.',
    content: androidManifestXml,
  },
  {
    id: 'build-docs',
    name: 'BUILD_AND_SIGNING.md',
    path: 'docs/BUILD_AND_SIGNING.md',
    group: 'Gradle, Manifest & Docs',
    summary: 'PJSIP NDK compilation, Gradle release build, and APK signing instructions.',
    content: buildDocsMd,
  },
  {
    id: 'limitations-docs',
    name: 'SIP_SETUP_AND_KNOWN_LIMITATIONS.md',
    path: 'docs/SIP_SETUP_AND_KNOWN_LIMITATIONS.md',
    group: 'Gradle, Manifest & Docs',
    summary: 'SIP setup guide, licensing notes, provider dependencies, and environment verification status.',
    content: limitationsDocsMd,
  },
];

export const KOTHON_COLOR_TOKENS = [
  { name: 'Primary Background', hex: '#081426', role: 'Deep space canvas' },
  { name: 'Secondary Background', hex: '#101E35', role: 'Bottom bar & base surfaces' },
  { name: 'Electric Blue', hex: '#278BFF', role: 'Light theme primary & highlights' },
  { name: 'Neon Cyan', hex: '#36D9E8', role: 'Dark theme primary accent' },
  { name: 'Royal Violet', hex: '#795BFF', role: 'Tertiary brand gradient' },
  { name: 'Premium Silver', hex: '#C7D2E0', role: 'Secondary typography & rims' },
  { name: 'Accent Gold', hex: '#D6B46A', role: 'Balance & favorite accents' },
];
