export type ScreenId =
  | 'home'
  | 'keypad'
  | 'recents'
  | 'contacts'
  | 'settings'
  | 'accounts'
  | 'active_call'
  | 'call_waiting';

export type LanguageCode = 'en' | 'bn';
export type ThemeMode = 'dark' | 'light';
export type AccentKey = 'cyan' | 'blue' | 'violet' | 'gold';

export type SipTransport = 'WSS' | 'UDP' | 'TCP' | 'TLS';

export type SipRegistrationState =
  | 'disconnected'
  | 'registering'
  | 'connected'
  | 'auth_failed'
  | 'network_error';

export type CallDirection = 'incoming' | 'outgoing' | 'missed' | 'rejected';

export interface SipAccount {
  id: string;
  displayName: string;
  username: string;
  domain: string;
  port: number;
  transport: SipTransport;
  wsUrl: string;
  stunServer: string;
  isDefault: boolean;
  isEnabled: boolean;
  isSampleProfile?: boolean;
  note?: string;
}

export interface RecentCallRecord {
  id: string;
  displayName: string;
  sipUri: string;
  direction: CallDirection;
  timestampIso: string;
  durationSeconds: number;
  codecLabel: string;
  accountLabel: string;
  isTestData: boolean;
}

export interface ContactItem {
  id: string;
  name: string;
  nameBn?: string;
  organization: string;
  phone: string;
  sipUri: string;
  isFavorite: boolean;
  speedDialSlot?: number;
  isTestData: boolean;
}

export interface KothonPreferences {
  language: LanguageCode;
  theme: ThemeMode;
  accent: AccentKey;
  dtmfTones: boolean;
  preferOpus: boolean;
  preferG711: boolean;
  wifiOnly: boolean;
  autoReregister: boolean;
  callWaitingEnabled: boolean;
  preferSrtp: boolean;
  stunEnabled: boolean;
  stunServer: string;
  recordingConsent: boolean;
  batteryKeepAlive: boolean;
}

export interface ActiveCallSession {
  id: string;
  displayName: string;
  remoteUri: string;
  mode: 'webrtc_live' | 'ui_preview';
  stateLabel: string;
  startedAtMs: number;
  isMuted: boolean;
  isOnHold: boolean;
  audioRoute: 'speaker' | 'earpiece' | 'bluetooth';
  codec: string;
  srtpActive: boolean;
}

export interface WaitingCallSession {
  id: string;
  displayName: string;
  remoteUri: string;
  mode: 'webrtc_live' | 'ui_preview';
  receivedAtMs: number;
}
