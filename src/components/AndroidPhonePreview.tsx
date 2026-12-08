import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Delete,
  Grid,
  History,
  Home,
  Moon,
  Network,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Sun,
  Trash2,
  Users,
  X,
} from 'lucide-react';

export type TabKey = 'home' | 'keypad' | 'recents' | 'contacts' | 'settings';
export type AccentKey = 'cyan' | 'violet' | 'gold' | 'blue';
export type LangKey = 'en' | 'bn';

interface SipAccountDraft {
  id: string;
  displayName: string;
  username: string;
  domain: string;
  port: number;
  transport: 'UDP' | 'TCP' | 'TLS';
  isDefault: boolean;
  isEnabled: boolean;
}

const LAUNCHER_ICON_URL = '/src/assets/images/kothon_launcher_icon_1796664947159.jpg';

const ACCENT_HEX: Record<AccentKey, string> = {
  cyan: '#36D9E8',
  violet: '#795BFF',
  gold: '#D6B46A',
  blue: '#278BFF',
};

interface AndroidPhonePreviewProps {
  isDarkTheme: boolean;
  onToggleTheme: () => void;
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
}

export const AndroidPhonePreview: React.FC<AndroidPhonePreviewProps> = ({
  isDarkTheme,
  onToggleTheme,
  activeTab,
  onTabChange,
}) => {
  const [language, setLanguage] = useState<LangKey>('en');
  const [accent, setAccent] = useState<AccentKey>('cyan');
  const [dialInput, setDialInput] = useState('');
  const [accounts, setAccounts] = useState<SipAccountDraft[]>([]);
  const [showAddAccount, setShowAddAccount] = useState(false);

  // New SIP account form state
  const [formDisplay, setFormDisplay] = useState('');
  const [formUser, setFormUser] = useState('');
  const [formPass, setFormPass] = useState('');
  const [formDomain, setFormDomain] = useState('');
  const [formPort, setFormPort] = useState('5060');
  const [formTransport, setFormTransport] = useState<'UDP' | 'TCP' | 'TLS'>('UDP');

  // Settings toggles
  const [wifiOnly, setWifiOnly] = useState(false);
  const [autoReregister, setAutoReregister] = useState(true);
  const [preferOpus, setPreferOpus] = useState(true);
  const [callWaiting, setCallWaiting] = useState(true);
  const [preferSrtp, setPreferSrtp] = useState(true);
  const [batteryMode, setBatteryMode] = useState(true);
  const [recordingConsent, setRecordingConsent] = useState(false);

  // Honest bilingual SIP status notice (no fake calls or fake registration)
  const [sipNotice, setSipNotice] = useState<{ en: string; bn: string } | null>(null);
  const [recentFilter, setRecentFilter] = useState<'All' | 'Incoming' | 'Outgoing' | 'Missed' | 'Rejected'>('All');

  const isBn = language === 'bn';
  const accentHex = ACCENT_HEX[accent];

  const defaultAccount = accounts.find((a) => a.isDefault && a.isEnabled) ?? accounts[0] ?? null;

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formUser.trim() || !formDomain.trim()) return;
    const newAcc: SipAccountDraft = {
      id: `${Date.now()}`,
      displayName: formDisplay.trim() || formUser.trim(),
      username: formUser.trim(),
      domain: formDomain.trim(),
      port: Number(formPort) || 5060,
      transport: formTransport,
      isDefault: accounts.length === 0,
      isEnabled: true,
    };
    setAccounts((prev) => [...prev, newAcc]);
    setFormDisplay('');
    setFormUser('');
    setFormPass('');
    setFormDomain('');
    setShowAddAccount(false);
    setSipNotice({
      en: 'Account saved with Keystore encryption structure. Live SIP REGISTER requires compiling libpjsua2.so in Android Studio/NDK.',
      bn: 'অ্যাকাউন্ট সংরক্ষিত হয়েছে। লাইভ SIP REGISTER চালাতে Android Studio/NDK-তে libpjsua2.so কম্পাইল করতে হবে।',
    });
  };

  const handleAttemptCall = () => {
    if (!dialInput.trim()) return;
    if (!defaultAccount) {
      setSipNotice({
        en: 'Configure and register a SIP account in Settings before placing calls.',
        bn: 'কল করার আগে সেটিংস থেকে একটি SIP অ্যাকাউন্ট কনফিগার ও রেজিস্টার করুন।',
      });
      return;
    }
    setSipNotice({
      en: `SIP INVITE to "${dialInput.trim()}" cannot execute in browser preview. Build the APK with PJSIP native binaries to place real VoIP calls.`,
      bn: `ব্রাউজার প্রিভিউতে "${dialInput.trim()}" নম্বরে SIP INVITE পাঠানো সম্ভব নয়। আসল কল করতে PJSIP নেটিভ বাইনারিসহ APK বিল্ড করুন।`,
    });
  };

  const handleCopyNumber = async () => {
    if (!dialInput) return;
    try {
      await navigator.clipboard.writeText(dialInput);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div className="mx-auto w-full max-w-[392px]">
      <div className="relative rounded-[44px] border-[6px] border-slate-800 bg-slate-950 p-2 shadow-2xl shadow-slate-950/40">
        <div
          className={`relative flex h-[760px] flex-col overflow-hidden rounded-[36px] transition-colors duration-200 ${
            isDarkTheme ? 'bg-[#081426] text-white' : 'bg-[#F5F8FD] text-[#081426]'
          }`}
        >
          {/* Status Strip */}
          <div
            className={`flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-medium tabular-nums ${
              isDarkTheme ? 'bg-[#101E35] text-[#C7D2E0]' : 'bg-white text-[#475A78]'
            }`}
          >
            <span>9:35</span>
            <div className="h-3.5 w-16 rounded-full bg-black/80" aria-hidden="true" />
            <span>Wi-Fi · 98%</span>
          </div>

          {/* One UI Compact Header */}
          <header
            className={`flex h-[54px] shrink-0 items-center justify-between border-b px-4 ${
              isDarkTheme
                ? 'border-[#253C63]/70 bg-[#101E35]'
                : 'border-[#CFD9EA] bg-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <img
                src={LAUNCHER_ICON_URL}
                alt="KOTHON 3D icon"
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-[9px] object-cover"
              />
              <div>
                <p className="font-display text-sm font-bold leading-tight">
                  {isBn ? 'কথন · KOTHON' : 'KOTHON · কথন'}
                </p>
                <p className="font-bengali text-[10px] leading-tight" style={{ color: accentHex }}>
                  কথা হোক সীমাহীন।
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLanguage((l) => (l === 'en' ? 'bn' : 'en'))}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  isDarkTheme
                    ? 'bg-[#12233E] text-[#C7D2E0] hover:bg-[#192E52]'
                    : 'bg-[#E9EFF9] text-[#081426]'
                }`}
              >
                {isBn ? 'EN' : 'বাংলা'}
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-500/15"
              >
                {isDarkTheme ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </header>

          {/* Screen Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            {activeTab === 'home' && (
              <div className="space-y-3.5">
                {/* SIP Registration Glass Card */}
                <section
                  className={`rounded-2xl border p-4 ${
                    isDarkTheme
                      ? 'border-[#253C63]/80 bg-gradient-to-br from-[#12233E] via-[#101E35] to-[#0E203C]'
                      : 'border-[#CFD9EA] bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p
                        className={`text-[11px] font-medium ${
                          isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                        }`}
                      >
                        {isBn ? 'SIP রেজিস্ট্রেশন অবস্থা' : 'SIP Registration Status'}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-amber-400">
                        {defaultAccount
                          ? isBn
                            ? 'বিচ্ছিন্ন (নেটিভ PJSIP প্রয়োজন)'
                            : 'Disconnected (Native PJSIP Required)'
                          : isBn
                          ? 'বিচ্ছিন্ন · অ্যাকাউন্ট নেই'
                          : 'Disconnected · No Account'}
                      </p>
                    </div>
                    <span
                      className="rounded-md px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: `${accentHex}22`,
                        color: accentHex,
                      }}
                    >
                      v1.0.0
                    </span>
                  </div>

                  <p
                    className={`mt-2 text-xs ${
                      isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                    }`}
                  >
                    {defaultAccount
                      ? `${defaultAccount.displayName} · ${defaultAccount.username}@${defaultAccount.domain}:${defaultAccount.port} (${defaultAccount.transport})`
                      : isBn
                      ? 'শুরু করতে সেটিংস থেকে একটি বৈধ SIP অ্যাকাউন্ট যুক্ত করুন।'
                      : 'Add a valid SIP account in Settings to register with your VoIP provider.'}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onTabChange('keypad')}
                      className="flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-[#081426]"
                      style={{ backgroundColor: accentHex }}
                    >
                      <Grid className="h-3.5 w-3.5" />
                      <span>{isBn ? 'কিপ্যাড' : 'Quick Dial'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onTabChange('settings');
                        setShowAddAccount(true);
                      }}
                      className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold ${
                        isDarkTheme
                          ? 'border-[#253C63] text-white hover:bg-white/5'
                          : 'border-[#CFD9EA] text-[#081426]'
                      }`}
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>{defaultAccount ? (isBn ? 'পুনঃসংযোগ' : 'Reconnect') : isBn ? 'অ্যাকাউন্ট যোগ' : 'Add Account'}</span>
                    </button>
                  </div>
                </section>

                {/* Network & Media Quality Cards */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div
                    className={`rounded-2xl border p-3.5 ${
                      isDarkTheme
                        ? 'border-[#253C63]/70 bg-[#12233E]'
                        : 'border-[#CFD9EA] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                      <Network className="h-3.5 w-3.5" />
                      <span>{isBn ? 'নেটওয়ার্ক' : 'Network'}</span>
                    </div>
                    <p className="mt-1 text-xs font-bold">Wi-Fi VoIP</p>
                    <p
                      className={`text-[10px] ${
                        isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                      }`}
                    >
                      {isBn ? 'SIP ওভার IP (IMS নয়)' : 'SIP over IP (Not IMS)'}
                    </p>
                  </div>

                  <div
                    className={`rounded-2xl border p-3.5 ${
                      isDarkTheme
                        ? 'border-[#253C63]/70 bg-[#12233E]'
                        : 'border-[#CFD9EA] bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px]" style={{ color: accentHex }}>
                      <Shield className="h-3.5 w-3.5" />
                      <span>{isBn ? 'অডিও মান' : 'Media Codec'}</span>
                    </div>
                    <p className="mt-1 text-xs font-bold">{isBn ? 'কল নেই' : 'Idle'}</p>
                    <p
                      className={`text-[10px] ${
                        isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                      }`}
                    >
                      {isBn ? 'ভুয়া HD দেখানো হয় না' : 'HD shown only when negotiated'}
                    </p>
                  </div>
                </div>

                {/* Call Statistics (Real Room Counts = 0) */}
                <section
                  className={`rounded-2xl border p-4 ${
                    isDarkTheme
                      ? 'border-[#253C63]/70 bg-[#12233E]'
                      : 'border-[#CFD9EA] bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold">
                    {isBn ? 'কল পরিসংখ্যান (Room DB)' : 'Call Statistics (Room DB)'}
                  </p>
                  <div className="mt-3 grid grid-cols-4 text-center tabular-nums">
                    {[
                      { label: isBn ? 'মোট' : 'Total', val: '0' },
                      { label: isBn ? 'আগত' : 'Incoming', val: '0' },
                      { label: isBn ? 'বহিরাগমন' : 'Outgoing', val: '0' },
                      { label: isBn ? 'মিসড' : 'Missed', val: '0' },
                    ].map((s) => (
                      <div key={s.label}>
                        <p className="text-base font-bold">{s.val}</p>
                        <p
                          className={`text-[10px] ${
                            isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                          }`}
                        >
                          {s.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Honest Empty State for Recent Calls */}
                <section
                  className={`rounded-2xl border p-4 ${
                    isDarkTheme
                      ? 'border-[#253C63]/70 bg-[#12233E]'
                      : 'border-[#CFD9EA] bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold">
                    {isBn ? 'সাম্প্রতিক ও মিসড কল' : 'Recent & Missed Calls'}
                  </p>
                  <p
                    className={`mt-1.5 text-[11px] leading-relaxed ${
                      isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                    }`}
                  >
                    {isBn
                      ? 'কোনো ভুয়া কল ইতিহাস দেখানো হয় না। Android ডিভাইসে প্রকৃত SIP কল করার পর এখানে রেকর্ড যুক্ত হবে।'
                      : 'No simulated call history is displayed. Real records appear after placing or receiving calls on Android.'}
                  </p>
                </section>
              </div>
            )}

            {activeTab === 'keypad' && (
              <div className="flex h-full flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div
                    className={`rounded-xl border px-3 py-2 ${
                      isDarkTheme
                        ? 'border-[#253C63] bg-[#12233E]'
                        : 'border-[#CFD9EA] bg-white'
                    }`}
                  >
                    <p
                      className={`text-[10px] ${
                        isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                      }`}
                    >
                      {isBn ? 'আউটগোয়িং SIP অ্যাকাউন্ট' : 'Outgoing SIP Account'}
                    </p>
                    <p className="truncate text-xs font-semibold">
                      {defaultAccount
                        ? `${defaultAccount.displayName} (${defaultAccount.username}@${defaultAccount.domain})`
                        : isBn
                        ? 'কোনো অ্যাকাউন্ট কনফিগার করা নেই'
                        : 'No registered SIP account'}
                    </p>
                  </div>

                  <div
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                      isDarkTheme
                        ? 'border-[#253C63] bg-[#101E35]'
                        : 'border-[#CFD9EA] bg-white'
                    }`}
                  >
                    <input
                      type="text"
                      value={dialInput}
                      onChange={(e) => setDialInput(e.target.value)}
                      placeholder={isBn ? 'নম্বর বা sip:user@domain' : 'Number or sip:user@domain'}
                      className="font-mono-code w-full bg-transparent text-sm outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      aria-label="Copy number"
                      className="p-1 opacity-70 hover:opacity-100"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* 12-Key SIP Dialpad */}
                <div className="mx-auto grid w-full max-w-[248px] grid-cols-3 gap-2.5">
                  {[
                    ['1', ''],
                    ['2', 'ABC'],
                    ['3', 'DEF'],
                    ['4', 'GHI'],
                    ['5', 'JKL'],
                    ['6', 'MNO'],
                    ['7', 'PQRS'],
                    ['8', 'TUV'],
                    ['9', 'WXYZ'],
                    ['*', ''],
                    ['0', '+'],
                    ['#', ''],
                  ].map(([digit, sub]) => (
                    <button
                      key={digit}
                      type="button"
                      onClick={() => setDialInput((p) => p + digit)}
                      className={`flex h-14 flex-col items-center justify-center rounded-full transition-transform active:scale-95 ${
                        isDarkTheme
                          ? 'bg-[#12233E] text-white hover:bg-[#192E52]'
                          : 'bg-white text-[#081426] shadow-xs'
                      }`}
                    >
                      <span className="text-lg font-semibold leading-none">{digit}</span>
                      {sub && (
                        <span className="mt-0.5 text-[9px] text-slate-400">{sub}</span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-center gap-6 pb-1">
                  <span className="w-11" />
                  <button
                    type="button"
                    disabled={!dialInput.trim()}
                    onClick={handleAttemptCall}
                    aria-label="Place SIP Call"
                    className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg disabled:opacity-40"
                  >
                    <Phone className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    disabled={!dialInput}
                    onClick={() => setDialInput((p) => p.slice(0, -1))}
                    aria-label="Backspace"
                    className="flex h-11 w-11 items-center justify-center rounded-full disabled:opacity-30"
                  >
                    <Delete className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'recents' && (
              <div className="space-y-3">
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {(['All', 'Incoming', 'Outgoing', 'Missed', 'Rejected'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setRecentFilter(f)}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap ${
                        recentFilter === f
                          ? 'border-transparent text-[#081426]'
                          : isDarkTheme
                          ? 'border-[#253C63] bg-[#12233E] text-[#C7D2E0]'
                          : 'border-[#CFD9EA] bg-white text-[#475A78]'
                      }`}
                      style={recentFilter === f ? { backgroundColor: accentHex } : undefined}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <div
                  className={`rounded-2xl border p-5 text-center ${
                    isDarkTheme
                      ? 'border-[#253C63]/70 bg-[#12233E]'
                      : 'border-[#CFD9EA] bg-white'
                  }`}
                >
                  <History className="mx-auto h-7 w-7 opacity-50" />
                  <p className="mt-2 text-xs font-semibold">
                    {isBn ? 'কোনো কল ইতিহাস নেই' : `No ${recentFilter.toLowerCase()} calls`}
                  </p>
                  <p
                    className={`mt-1 text-[11px] ${
                      isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                    }`}
                  >
                    {isBn
                      ? 'Room ডাটাবেস আসল SIP কল লগ সংরক্ষণ করে।'
                      : 'Room database stores real incoming, outgoing, missed, and rejected SIP calls.'}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'contacts' && (
              <div className="space-y-3">
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                    isDarkTheme
                      ? 'border-[#253C63] bg-[#12233E]'
                      : 'border-[#CFD9EA] bg-white'
                  }`}
                >
                  <Search className="h-4 w-4 opacity-60" />
                  <input
                    type="text"
                    readOnly
                    placeholder={isBn ? 'পরিচিতি ও SIP URI খুঁজুন' : 'Search contacts & SIP URIs'}
                    className="w-full bg-transparent text-xs outline-none"
                  />
                </div>
                <div
                  className={`rounded-2xl border p-4 ${
                    isDarkTheme
                      ? 'border-[#253C63]/70 bg-[#12233E]'
                      : 'border-[#CFD9EA] bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold">
                    {isBn ? 'অন-ডিভাইস Android Contacts' : 'On-Device Android Contacts'}
                  </p>
                  <p
                    className={`mt-1.5 text-[11px] leading-relaxed ${
                      isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                    }`}
                  >
                    {isBn
                      ? 'READ_CONTACTS অনুমতির পর ডিভাইসের ফোন নম্বর, পছন্দের তালিকা, স্পিড ডায়াল এবং SIP URI প্রদর্শিত হবে। কোনো কন্টাক্ট আপলোড করা হয় না।'
                      : 'Reads local Android phone numbers, favorites, and SIP URIs via ContactsContract when READ_CONTACTS is granted. Zero external upload.'}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-3">
                {/* 1. SIP Accounts */}
                <div
                  className={`rounded-2xl border p-3.5 ${
                    isDarkTheme
                      ? 'border-[#253C63]/70 bg-[#12233E]'
                      : 'border-[#CFD9EA] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold">
                      {isBn ? '১. SIP অ্যাকাউন্ট' : '1. SIP Accounts (Keystore)'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowAddAccount(true)}
                      className="flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-[#081426]"
                      style={{ backgroundColor: accentHex }}
                    >
                      <Plus className="h-3 w-3" />
                      <span>{isBn ? 'যোগ' : 'Add'}</span>
                    </button>
                  </div>
                  {accounts.length === 0 ? (
                    <p
                      className={`mt-2 text-[11px] ${
                        isDarkTheme ? 'text-[#C7D2E0]' : 'text-[#475A78]'
                      }`}
                    >
                      {isBn ? 'কোনো SIP অ্যাকাউন্ট নেই।' : 'No SIP accounts configured.'}
                    </p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {accounts.map((acc) => (
                        <div
                          key={acc.id}
                          className="flex items-center justify-between rounded-xl border border-slate-500/20 px-2.5 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold">{acc.displayName}</p>
                            <p className="truncate text-[10px] opacity-75">
                              {acc.username}@{acc.domain}:{acc.port} · {acc.transport}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setAccounts((prev) => prev.filter((item) => item.id !== acc.id))
                            }
                            aria-label="Delete account"
                            className="p-1 text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Custom Accent Color & Language */}
                <div
                  className={`rounded-2xl border p-3.5 ${
                    isDarkTheme
                      ? 'border-[#253C63]/70 bg-[#12233E]'
                      : 'border-[#CFD9EA] bg-white'
                  }`}
                >
                  <p className="text-xs font-semibold">
                    {isBn ? '১০ ও ১১. থিম ও ভাষা' : '10 & 11. Theme & Language'}
                  </p>
                  <div className="mt-2.5 flex items-center gap-2.5">
                    {(Object.keys(ACCENT_HEX) as AccentKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setAccent(key)}
                        aria-label={`Accent ${key}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full"
                        style={{ backgroundColor: ACCENT_HEX[key] }}
                      >
                        {accent === key && <Check className="h-3.5 w-3.5 text-[#081426]" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Remaining Key Settings Toggles */}
                <div
                  className={`divide-y rounded-2xl border px-3.5 ${
                    isDarkTheme
                      ? 'divide-[#253C63]/50 border-[#253C63]/70 bg-[#12233E]'
                      : 'divide-[#CFD9EA] border-[#CFD9EA] bg-white'
                  }`}
                >
                  {[
                    { label: '2. Wi-Fi Only VoIP', val: wifiOnly, set: setWifiOnly },
                    { label: '2. Auto Re-register', val: autoReregister, set: setAutoReregister },
                    { label: '4. Prefer Opus HD', val: preferOpus, set: setPreferOpus },
                    { label: '6. SIP Call Waiting', val: callWaiting, set: setCallWaiting },
                    { label: '8. Recording Consent', val: recordingConsent, set: setRecordingConsent },
                    { label: '9. Battery Keep-Alive', val: batteryMode, set: setBatteryMode },
                    { label: '12. SRTP Encryption', val: preferSrtp, set: setPreferSrtp },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between py-2.5">
                      <span className="text-xs font-medium">{row.label}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={row.val}
                        onClick={() => row.set(!row.val)}
                        className="relative h-5 w-9 rounded-full transition-colors"
                        style={{
                          backgroundColor: row.val
                            ? accentHex
                            : isDarkTheme
                            ? '#253C63'
                            : '#CBD5E1',
                        }}
                      >
                        <span
                          className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                            row.val ? 'translate-x-4.5' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 5-Tab One UI Bottom Navigation */}
          <nav
            aria-label="KOTHON 5-tab navigation"
            className={`grid h-[64px] shrink-0 grid-cols-5 border-t px-1 ${
              isDarkTheme
                ? 'border-[#253C63]/70 bg-[#101E35]'
                : 'border-[#CFD9EA] bg-white'
            }`}
          >
            {[
              { key: 'home' as TabKey, en: 'Home', bn: 'হোম', icon: Home },
              { key: 'keypad' as TabKey, en: 'Keypad', bn: 'কিপ্যাড', icon: Grid },
              { key: 'recents' as TabKey, en: 'Recents', bn: 'সাম্প্রতিক', icon: History },
              { key: 'contacts' as TabKey, en: 'Contacts', bn: 'পরিচিতি', icon: Users },
              { key: 'settings' as TabKey, en: 'Settings', bn: 'সেটিংস', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const selected = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onTabChange(item.key)}
                  className="flex min-h-[44px] flex-col items-center justify-center gap-0.5"
                >
                  <Icon
                    className="h-4 w-4"
                    style={selected ? { color: accentHex } : undefined}
                  />
                  <span
                    className="text-[10px] font-medium"
                    style={selected ? { color: accentHex } : undefined}
                  >
                    {isBn ? item.bn : item.en}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Add SIP Account Modal */}
          {showAddAccount && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/65 p-4">
              <form
                onSubmit={handleSaveAccount}
                className={`w-full space-y-2.5 rounded-2xl border p-4 ${
                  isDarkTheme
                    ? 'border-[#253C63] bg-[#101E35] text-white'
                    : 'border-[#CFD9EA] bg-white text-[#081426]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold">Add SIP Account</p>
                  <button type="button" onClick={() => setShowAddAccount(false)}>
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="Display Name"
                  value={formDisplay}
                  onChange={(e) => setFormDisplay(e.target.value)}
                  className="w-full rounded-lg border border-slate-500/30 bg-transparent px-3 py-2 text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="SIP Username"
                  value={formUser}
                  onChange={(e) => setFormUser(e.target.value)}
                  className="w-full rounded-lg border border-slate-500/30 bg-transparent px-3 py-2 text-xs outline-none"
                />
                <input
                  type="password"
                  placeholder="SIP Password (Keystore protected)"
                  value={formPass}
                  onChange={(e) => setFormPass(e.target.value)}
                  className="w-full rounded-lg border border-slate-500/30 bg-transparent px-3 py-2 text-xs outline-none"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="SIP Domain"
                    value={formDomain}
                    onChange={(e) => setFormDomain(e.target.value)}
                    className="col-span-2 rounded-lg border border-slate-500/30 bg-transparent px-3 py-2 text-xs outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Port"
                    value={formPort}
                    onChange={(e) => setFormPort(e.target.value)}
                    className="rounded-lg border border-slate-500/30 bg-transparent px-3 py-2 text-xs outline-none"
                  />
                </div>
                <div className="flex gap-2">
                  {(['UDP', 'TCP', 'TLS'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setFormTransport(t);
                        setFormPort(t === 'TLS' ? '5061' : '5060');
                      }}
                      className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold ${
                        formTransport === t
                          ? 'border-transparent text-[#081426]'
                          : 'border-slate-500/30'
                      }`}
                      style={formTransport === t ? { backgroundColor: accentHex } : undefined}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl py-2.5 text-xs font-semibold text-[#081426]"
                  style={{ backgroundColor: accentHex }}
                >
                  Save Encrypted Account
                </button>
              </form>
            </div>
          )}

          {/* Bilingual Honest Notice Modal */}
          {sipNotice && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/65 p-5">
              <div
                className={`w-full rounded-2xl border p-4 ${
                  isDarkTheme
                    ? 'border-[#253C63] bg-[#12233E] text-white'
                    : 'border-[#CFD9EA] bg-white text-[#081426]'
                }`}
              >
                <div className="flex items-center gap-2 text-amber-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p className="text-xs font-bold">SIP Engine Notice</p>
                </div>
                <p className="mt-2 text-xs leading-relaxed">{sipNotice.en}</p>
                <p className="font-bengali mt-2 text-xs leading-relaxed opacity-85">
                  {sipNotice.bn}
                </p>
                <button
                  type="button"
                  onClick={() => setSipNotice(null)}
                  className="mt-4 w-full rounded-xl py-2 text-xs font-semibold text-[#081426]"
                  style={{ backgroundColor: accentHex }}
                >
                  OK
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
