/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Grid,
  History,
  Home,
  Moon,
  PhoneCall,
  PhoneIncoming,
  Server,
  Settings,
  Smartphone,
  Sun,
  Users,
} from 'lucide-react';
import { ActiveCallScreen } from './components/web/ActiveCallScreen';
import { CallWaitingScreen } from './components/web/CallWaitingScreen';
import { ContactsScreen } from './components/web/ContactsScreen';
import { DocsModal } from './components/web/DocsModal';
import { HomeDashboardScreen } from './components/web/HomeDashboardScreen';
import { KeypadScreen } from './components/web/KeypadScreen';
import { OfflineIndicator } from './components/web/OfflineIndicator';
import { PWAInstallButton } from './components/web/PWAInstallButton';
import { RecentsScreen } from './components/web/RecentsScreen';
import { SettingsScreen } from './components/web/SettingsScreen';
import { SipAccountManagerScreen } from './components/web/SipAccountManagerScreen';
import {
  DEFAULT_PREFERENCES,
  INITIAL_TEST_ACCOUNTS,
  INITIAL_TEST_CONTACTS,
  INITIAL_TEST_RECENTS,
} from './data/testData';
import { ACCENT_OPTIONS, STRINGS } from './i18n/translations';
import { WebRtcSipClient } from './services/webrtcSipClient';
import {
  ActiveCallSession,
  ContactItem,
  KothonPreferences,
  RecentCallRecord,
  ScreenId,
  SipAccount,
  SipRegistrationState,
  WaitingCallSession,
} from './types/kothon';

const STORAGE_KEYS = {
  prefs: 'kothon_web_prefs_v1',
  accounts: 'kothon_web_accounts_v1',
  contacts: 'kothon_web_contacts_v1',
  recents: 'kothon_web_recents_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [prefs, setPrefs] = useState<KothonPreferences>(() => ({
    ...DEFAULT_PREFERENCES,
    ...readStorage<Partial<KothonPreferences>>(STORAGE_KEYS.prefs, {}),
  }));
  const [accounts, setAccounts] = useState<SipAccount[]>(() =>
    readStorage<SipAccount[]>(STORAGE_KEYS.accounts, INITIAL_TEST_ACCOUNTS)
  );
  const [contacts, setContacts] = useState<ContactItem[]>(() =>
    readStorage<ContactItem[]>(STORAGE_KEYS.contacts, INITIAL_TEST_CONTACTS)
  );
  const [recents, setRecents] = useState<RecentCallRecord[]>(() =>
    readStorage<RecentCallRecord[]>(STORAGE_KEYS.recents, INITIAL_TEST_RECENTS)
  );

  const [screen, setScreen] = useState<ScreenId>('home');
  const [dialInput, setDialInput] = useState('');
  const [regState, setRegState] = useState<SipRegistrationState>('disconnected');
  const [regDetail, setRegDetail] = useState<string | undefined>(undefined);
  const [connectedAccountId, setConnectedAccountId] = useState<string | null>(null);

  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);
  const [waitingCall, setWaitingCall] = useState<WaitingCallSession | null>(null);
  const [docsModalTab, setDocsModalTab] = useState<'chrome' | 'limitations' | null>(null);

  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const sipClientRef = useRef<WebRtcSipClient | null>(null);

  const strings = STRINGS[prefs.language];
  const accentHex = ACCENT_OPTIONS[prefs.accent].hex;

  const activeAccount = useMemo(
    () =>
      accounts.find((a) => a.id === connectedAccountId) ??
      accounts.find((a) => a.isDefault && a.isEnabled) ??
      accounts.find((a) => a.isEnabled) ??
      accounts[0] ??
      null,
    [accounts, connectedAccountId]
  );

  // Sync theme with <html> class and <meta name="theme-color">
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', prefs.theme === 'dark' ? '#081426' : '#F4F7FC');
    }
  }, [prefs.theme]);

  // Persist preferences and local test datasets (passwords are NEVER persisted)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs));
    } catch {
      // ignore quota errors
    }
  }, [prefs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }, [accounts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(contacts));
    } catch {
      // ignore
    }
  }, [contacts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.recents, JSON.stringify(recents));
    } catch {
      // ignore
    }
  }, [recents]);

  // Initialize WebRTC SIP-over-WebSocket client once
  useEffect(() => {
    const client = new WebRtcSipClient({
      onRegistrationChange: (nextState, detail) => {
        setRegState(nextState);
        setRegDetail(detail);
        if (nextState === 'disconnected') {
          setConnectedAccountId(null);
        }
      },
      onCallStateChange: (event, info) => {
        if (event === 'ringing_out' || event === 'connected') {
          setActiveCall((prev) => ({
            id: info.callId,
            displayName: info.remoteUri.replace(/^sip:/, '').split('@')[0] || info.remoteUri,
            remoteUri: info.remoteUri,
            mode: 'webrtc_live',
            stateLabel: info.statusText,
            startedAtMs: prev?.startedAtMs ?? Date.now(),
            isMuted: prev?.isMuted ?? false,
            isOnHold: prev?.isOnHold ?? false,
            audioRoute: 'speaker',
            codec: info.codec ?? 'WebRTC Opus',
            srtpActive: true,
          }));
          setScreen('active_call');
        } else if (event === 'incoming') {
          setWaitingCall({
            id: info.callId,
            displayName: info.remoteUri.replace(/^sip:/, '').split('@')[0] || info.remoteUri,
            remoteUri: info.remoteUri,
            mode: 'webrtc_live',
            receivedAtMs: Date.now(),
          });
          setScreen('call_waiting');
        } else if (event === 'ended') {
          setActiveCall(null);
          setWaitingCall(null);
          setScreen('home');
        }
      },
      onRemoteStream: (stream) => {
        if (remoteAudioRef.current) {
          remoteAudioRef.current.srcObject = stream;
        }
      },
    });
    sipClientRef.current = client;

    return () => {
      client.disconnect();
    };
  }, []);

  const updatePrefs = (patch: Partial<KothonPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const handleDialFromList = (target: string) => {
    setDialInput(target);
    setScreen('keypad');
  };

  const handleOpenActiveCallPreview = (target = 'sip:tanvir@pbx.example.invalid') => {
    setActiveCall({
      id: `preview-${Date.now()}`,
      displayName: 'Tanvir Rahman (UI Preview)',
      remoteUri: target,
      mode: 'ui_preview',
      stateLabel: 'Layout Preview · No SIP Media',
      startedAtMs: Date.now(),
      isMuted: false,
      isOnHold: false,
      audioRoute: 'earpiece',
      codec: 'No Live Codec',
      srtpActive: false,
    });
    setScreen('active_call');
  };

  const handleOpenCallWaitingPreview = () => {
    const primary: ActiveCallSession = activeCall ?? {
      id: 'preview-primary',
      displayName: 'Nusrat Jahan (UI Preview)',
      remoteUri: 'sip:nusrat@pbx.example.invalid',
      mode: 'ui_preview',
      stateLabel: 'Layout Preview · Primary Leg',
      startedAtMs: Date.now() - 45000,
      isMuted: false,
      isOnHold: false,
      audioRoute: 'earpiece',
      codec: 'No Live Codec',
      srtpActive: false,
    };
    setActiveCall(primary);
    setWaitingCall({
      id: `preview-wait-${Date.now()}`,
      displayName: 'Tanvir Rahman (UI Preview)',
      remoteUri: 'sip:tanvir@pbx.example.invalid',
      mode: 'ui_preview',
      receivedAtMs: Date.now(),
    });
    setScreen('call_waiting');
  };

  const handleSaveAccount = (account: SipAccount) => {
    setAccounts((prev) => {
      const exists = prev.some((item) => item.id === account.id);
      if (exists) {
        return prev.map((item) => (item.id === account.id ? account : item));
      }
      return [...prev, account];
    });
  };

  const handleDeleteAccount = (id: string) => {
    if (connectedAccountId === id) {
      sipClientRef.current?.disconnect();
    }
    setAccounts((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSetDefaultAccount = (id: string) => {
    setAccounts((prev) =>
      prev.map((item) => ({
        ...item,
        isDefault: item.id === id,
        isEnabled: item.id === id ? true : item.isEnabled,
      }))
    );
  };

  const handleConnectWss = (account: SipAccount, password: string) => {
    setConnectedAccountId(account.id);
    sipClientRef.current?.connectAndRegister(account, password);
  };

  const handleDisconnectWss = () => {
    sipClientRef.current?.disconnect();
  };

  const handlePlaceWebRtcCall = async (target: string) => {
    await sipClientRef.current?.placeCall(target);
    setRecents((prev) => [
      {
        id: `call-${Date.now()}`,
        displayName: target,
        sipUri: target.startsWith('sip:') ? target : `sip:${target}`,
        direction: 'outgoing',
        timestampIso: new Date().toISOString(),
        durationSeconds: 0,
        codecLabel: 'WebRTC WSS Attempt',
        accountLabel: activeAccount ? `${activeAccount.username}@${activeAccount.domain}` : 'WSS',
        isTestData: false,
      },
      ...prev,
    ]);
  };

  const handleResetAllTestData = () => {
    sipClientRef.current?.disconnect();
    setAccounts(INITIAL_TEST_ACCOUNTS);
    setContacts(INITIAL_TEST_CONTACTS);
    setRecents(INITIAL_TEST_RECENTS);
  };

  const primaryTabs: Array<{ id: ScreenId; label: string; icon: typeof Home }> = [
    { id: 'home', label: strings.nav.home, icon: Home },
    { id: 'keypad', label: strings.nav.keypad, icon: Grid },
    { id: 'recents', label: strings.nav.recents, icon: History },
    { id: 'contacts', label: strings.nav.contacts, icon: Users },
    { id: 'settings', label: strings.nav.settings, icon: Settings },
  ];

  const publicUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://ais-pre-afyrnypl6yhyy27iyqern2-834251147839.asia-southeast1.run.app';

  return (
    <div className="min-h-screen bg-[#F4F7FC] text-[#081426] transition-colors duration-200 dark:bg-[#081426] dark:text-[#F8FAFC]">
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      {/* Top Navigation Bar — Clean 3-Zone Contract on Desktop, Compact App Bar on Mobile */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-[#253C63]/70 dark:bg-[#081426]/90 pt-safe">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:gap-8">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="flex min-w-0 items-center gap-2 text-left sm:gap-2.5"
          >
            <img
              src="/pwa-192x192.png"
              alt="KOTHON icon"
              referrerPolicy="no-referrer"
              className="h-8 w-8 shrink-0 rounded-lg object-cover"
            />
            <span className="font-display truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-white">
              {strings.brandName}
            </span>
          </button>

          {/* Zone 2: 5 Primary Single-Line Nav Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-[#C7D2E0]"
          >
            {primaryTabs.map((tab) => {
              const selected = screen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setScreen(tab.id)}
                  className={`min-h-[40px] px-1 transition-colors hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 ${
                    selected
                      ? 'font-bold text-slate-900 underline underline-offset-8 dark:text-white'
                      : ''
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Install Action + Primary Action on Desktop / Quick Controls on Mobile */}
          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton accentHex={accentHex} language={prefs.language} compact />

            <div className="lg:hidden flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  updatePrefs({ language: prefs.language === 'en' ? 'bn' : 'en' })
                }
                className="min-h-[40px] rounded-xl border border-slate-300 px-2 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-[#C7D2E0]"
              >
                {prefs.language === 'en' ? 'বাংলা' : 'EN'}
              </button>
              <button
                type="button"
                onClick={() =>
                  updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })
                }
                aria-label="Toggle color theme"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 text-slate-700 dark:border-slate-700 dark:text-[#C7D2E0]"
              >
                {prefs.theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            </div>

            <div className="hidden lg:block">
              <button
                type="button"
                onClick={() => setScreen('accounts')}
                className="min-h-[40px] rounded-xl px-4 py-2 text-xs font-bold text-[#081426] whitespace-nowrap shrink-0"
                style={{ backgroundColor: accentHex }}
              >
                {strings.common.manageAccounts}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Responsive Layout */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 pt-5 pb-24 sm:px-6 lg:grid-cols-[248px_1fr] lg:pb-10">
        {/* Desktop Utility Rail */}
        <aside className="hidden lg:block space-y-4">
          <div className="kothon-glass rounded-3xl p-4 space-y-2">
            <p className="text-[11px] font-bold tracking-wider text-slate-500 dark:text-slate-400">
              {strings.webTestBadge}
            </p>
            <p className="font-bengali text-xs font-medium" style={{ color: accentHex }}>
              {strings.taglineBn}
            </p>

            <div className="pt-2 space-y-1.5">
              <button
                type="button"
                onClick={() => setScreen('accounts')}
                className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold ${
                  screen === 'accounts'
                    ? 'text-[#081426]'
                    : 'text-slate-700 hover:bg-slate-200/60 dark:text-[#C7D2E0] dark:hover:bg-white/5'
                }`}
                style={screen === 'accounts' ? { backgroundColor: accentHex } : undefined}
              >
                <Server className="h-4 w-4 shrink-0" />
                <span>{strings.accounts.title}</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenActiveCallPreview()}
                className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold ${
                  screen === 'active_call'
                    ? 'text-[#081426]'
                    : 'text-slate-700 hover:bg-slate-200/60 dark:text-[#C7D2E0] dark:hover:bg-white/5'
                }`}
                style={screen === 'active_call' ? { backgroundColor: accentHex } : undefined}
              >
                <PhoneCall className="h-4 w-4 shrink-0" />
                <span>{strings.home.previewActiveCall}</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenCallWaitingPreview()}
                className={`flex min-h-[42px] w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold ${
                  screen === 'call_waiting'
                    ? 'text-[#081426]'
                    : 'text-slate-700 hover:bg-slate-200/60 dark:text-[#C7D2E0] dark:hover:bg-white/5'
                }`}
                style={screen === 'call_waiting' ? { backgroundColor: accentHex } : undefined}
              >
                <PhoneIncoming className="h-4 w-4 shrink-0" />
                <span>{strings.home.previewCallWaiting}</span>
              </button>
            </div>
          </div>

          <div className="kothon-glass rounded-3xl p-4 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  updatePrefs({ language: prefs.language === 'en' ? 'bn' : 'en' })
                }
                className="min-h-[40px] rounded-xl border border-slate-300 text-xs font-bold text-slate-800 dark:border-slate-700 dark:text-white"
              >
                {prefs.language === 'en' ? 'বাংলা' : 'English'}
              </button>
              <button
                type="button"
                onClick={() =>
                  updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })
                }
                className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 dark:border-slate-700 dark:text-white"
              >
                {prefs.theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
                <span>{prefs.theme === 'dark' ? 'Light' : 'Dark'}</span>
              </button>
            </div>

            <PWAInstallButton accentHex={accentHex} language={prefs.language} />

            <button
              type="button"
              onClick={() => setDocsModalTab('chrome')}
              className="flex min-h-[40px] w-full items-center gap-2 rounded-xl px-2 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-[#C7D2E0] dark:hover:text-white"
            >
              <Smartphone className="h-4 w-4 shrink-0" />
              <span>{strings.common.chromeGuide}</span>
            </button>
            <button
              type="button"
              onClick={() => setDocsModalTab('limitations')}
              className="flex min-h-[40px] w-full items-center gap-2 rounded-xl px-2 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-[#C7D2E0] dark:hover:text-white"
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>{strings.common.limitations}</span>
            </button>
          </div>
        </aside>

        {/* Active Screen Viewport */}
        <main className="min-w-0">
          {screen === 'home' && (
            <HomeDashboardScreen
              strings={strings}
              language={prefs.language}
              accentHex={accentHex}
              accounts={accounts}
              regState={regState}
              regDetail={regDetail}
              recents={recents}
              contacts={contacts}
              onNavigate={setScreen}
              onDialNumber={handleDialFromList}
              onOpenActiveCallPreview={() => handleOpenActiveCallPreview()}
              onOpenCallWaitingPreview={handleOpenCallWaitingPreview}
            />
          )}

          {screen === 'keypad' && (
            <KeypadScreen
              strings={strings}
              language={prefs.language}
              accentHex={accentHex}
              dialInput={dialInput}
              onDialInputChange={setDialInput}
              dtmfTones={prefs.dtmfTones}
              onToggleDtmfTones={() => updatePrefs({ dtmfTones: !prefs.dtmfTones })}
              activeAccount={activeAccount}
              regState={regState}
              contacts={contacts}
              onPlaceWebRtcCall={handlePlaceWebRtcCall}
              onOpenCallPreview={(target) => handleOpenActiveCallPreview(target)}
              onNavigate={setScreen}
            />
          )}

          {screen === 'recents' && (
            <RecentsScreen
              strings={strings}
              accentHex={accentHex}
              recents={recents}
              onDialNumber={handleDialFromList}
              onDeleteRecent={(id) =>
                setRecents((prev) => prev.filter((item) => item.id !== id))
              }
              onClearRecents={() => setRecents([])}
              onRestoreSamples={() => setRecents(INITIAL_TEST_RECENTS)}
            />
          )}

          {screen === 'contacts' && (
            <ContactsScreen
              strings={strings}
              language={prefs.language}
              accentHex={accentHex}
              contacts={contacts}
              onDialNumber={handleDialFromList}
              onToggleFavorite={(id) =>
                setContacts((prev) =>
                  prev.map((c) =>
                    c.id === id ? { ...c, isFavorite: !c.isFavorite } : c
                  )
                )
              }
              onAddContact={(item) =>
                setContacts((prev) => [
                  { ...item, id: `contact-${Date.now()}`, isTestData: false },
                  ...prev,
                ])
              }
              onDeleteContact={(id) =>
                setContacts((prev) => prev.filter((c) => c.id !== id))
              }
            />
          )}

          {screen === 'settings' && (
            <SettingsScreen
              strings={strings}
              accentHex={accentHex}
              prefs={prefs}
              accountCount={accounts.length}
              onUpdatePrefs={updatePrefs}
              onNavigate={setScreen}
              onOpenDocs={(tab) => setDocsModalTab(tab)}
              onResetAllTestData={handleResetAllTestData}
            />
          )}

          {screen === 'accounts' && (
            <SipAccountManagerScreen
              strings={strings}
              language={prefs.language}
              accentHex={accentHex}
              accounts={accounts}
              regState={regState}
              regDetail={regDetail}
              connectedAccountId={connectedAccountId}
              onSaveAccount={handleSaveAccount}
              onDeleteAccount={handleDeleteAccount}
              onSetDefaultAccount={handleSetDefaultAccount}
              onConnectWss={handleConnectWss}
              onDisconnectWss={handleDisconnectWss}
            />
          )}

          {screen === 'active_call' && activeCall && (
            <ActiveCallScreen
              strings={strings}
              accentHex={accentHex}
              session={activeCall}
              dtmfTones={prefs.dtmfTones}
              onToggleMute={() => {
                const nextMuted = !activeCall.isMuted;
                if (activeCall.mode === 'webrtc_live') {
                  sipClientRef.current?.setMuted(nextMuted);
                }
                setActiveCall((prev) => (prev ? { ...prev, isMuted: nextMuted } : null));
              }}
              onToggleHold={() =>
                setActiveCall((prev) =>
                  prev ? { ...prev, isOnHold: !prev.isOnHold } : null
                )
              }
              onCycleAudioRoute={() =>
                setActiveCall((prev) => {
                  if (!prev) return null;
                  const order: Array<'earpiece' | 'speaker' | 'bluetooth'> = [
                    'earpiece',
                    'speaker',
                    'bluetooth',
                  ];
                  const next = order[(order.indexOf(prev.audioRoute) + 1) % order.length];
                  return { ...prev, audioRoute: next };
                })
              }
              onTriggerCallWaiting={handleOpenCallWaitingPreview}
              onEndCall={() => {
                if (activeCall.mode === 'webrtc_live') {
                  sipClientRef.current?.endCall();
                }
                setActiveCall(null);
                setWaitingCall(null);
                setScreen('home');
              }}
            />
          )}

          {screen === 'call_waiting' && activeCall && waitingCall && (
            <CallWaitingScreen
              strings={strings}
              accentHex={accentHex}
              primaryCall={activeCall}
              waitingCall={waitingCall}
              onHoldAndAccept={() => {
                if (waitingCall.mode === 'webrtc_live') {
                  void sipClientRef.current?.acceptIncomingCall();
                } else {
                  setActiveCall({
                    ...activeCall,
                    id: waitingCall.id,
                    displayName: waitingCall.displayName,
                    remoteUri: waitingCall.remoteUri,
                    isOnHold: false,
                    startedAtMs: Date.now(),
                  });
                  setWaitingCall(null);
                  setScreen('active_call');
                }
              }}
              onEndAndAccept={() => {
                if (waitingCall.mode === 'webrtc_live') {
                  void sipClientRef.current?.acceptIncomingCall();
                } else {
                  setActiveCall({
                    ...activeCall,
                    id: waitingCall.id,
                    displayName: waitingCall.displayName,
                    remoteUri: waitingCall.remoteUri,
                    isOnHold: false,
                    startedAtMs: Date.now(),
                  });
                  setWaitingCall(null);
                  setScreen('active_call');
                }
              }}
              onDeclineWaiting={() => {
                if (waitingCall.mode === 'webrtc_live') {
                  sipClientRef.current?.declineIncomingCall();
                }
                setWaitingCall(null);
                setScreen('active_call');
              }}
              onSwapLegs={() => {
                setActiveCall((prev) =>
                  prev
                    ? {
                        ...prev,
                        displayName: waitingCall.displayName,
                        remoteUri: waitingCall.remoteUri,
                      }
                    : null
                );
                setWaitingCall((prev) =>
                  prev
                    ? {
                        ...prev,
                        displayName: activeCall.displayName,
                        remoteUri: activeCall.remoteUri,
                      }
                    : null
                );
              }}
            />
          )}
        </main>
      </div>

      {/* Samsung One UI-Inspired 5-Tab Fixed Bottom Navigation (Mobile / Tablet) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-5 border-t border-slate-200/80 bg-white/92 backdrop-blur-md pb-safe dark:border-[#253C63]/70 dark:bg-[#081426]/92 lg:hidden"
      >
        {primaryTabs.map((tab) => {
          const Icon = tab.icon;
          const active = screen === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setScreen(tab.id)}
              className="flex min-h-[44px] flex-col items-center justify-center gap-0.5"
            >
              <Icon
                className="h-5 w-5"
                style={active ? { color: accentHex } : undefined}
              />
              <span
                className="text-[11px] font-semibold tracking-tight"
                style={active ? { color: accentHex } : undefined}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator strings={strings} />

      {docsModalTab && (
        <DocsModal
          initialTab={docsModalTab}
          language={prefs.language}
          accentHex={accentHex}
          publicUrl={publicUrl}
          onClose={() => setDocsModalTab(null)}
        />
      )}
    </div>
  );
}
