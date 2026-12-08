import React from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  Globe,
  Moon,
  RotateCcw,
  Server,
  ShieldCheck,
  Smartphone,
  Sun,
} from 'lucide-react';
import { ACCENT_OPTIONS, BilingualStrings } from '../../i18n/translations';
import {
  AccentKey,
  KothonPreferences,
  ScreenId,
} from '../../types/kothon';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsScreenProps {
  strings: BilingualStrings;
  accentHex: string;
  prefs: KothonPreferences;
  accountCount: number;
  onUpdatePrefs: (patch: Partial<KothonPreferences>) => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenDocs: (tab: 'chrome' | 'limitations') => void;
  onResetAllTestData: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  strings,
  accentHex,
  prefs,
  accountCount,
  onUpdatePrefs,
  onNavigate,
  onOpenDocs,
  onResetAllTestData,
}) => {
  const isBn = prefs.language === 'bn';

  const toggleRows: Array<{
    key: keyof KothonPreferences;
    label: string;
    tag?: string;
  }> = [
    { key: 'dtmfTones', label: strings.settings.dtmfToneLabel },
    { key: 'preferOpus', label: strings.settings.preferOpusLabel, tag: 'SDP / PJSIP' },
    { key: 'preferG711', label: strings.settings.preferG711Label, tag: strings.common.nativeOnly },
    { key: 'wifiOnly', label: strings.settings.wifiOnlyLabel, tag: strings.common.nativeOnly },
    { key: 'autoReregister', label: strings.settings.autoReregisterLabel },
    { key: 'callWaitingEnabled', label: strings.settings.callWaitingLabel },
    { key: 'stunEnabled', label: strings.settings.stunTraversalLabel },
    { key: 'preferSrtp', label: strings.settings.srtpLabel, tag: 'DTLS / SRTP' },
    { key: 'batteryKeepAlive', label: strings.settings.batteryModeLabel, tag: strings.common.nativeOnly },
    { key: 'recordingConsent', label: strings.settings.recordingConsentLabel, tag: strings.common.nativeOnly },
  ];

  const nativeOnlyCapabilities = isBn
    ? [
        'PJSIP নেটিভ UDP / TCP / TLS সকেট (libpjsua2.so)',
        'Android Keystore হার্ডওয়্যার AES-256-GCM ক্রেডেনশিয়াল এনক্রিপশন',
        'Foreground Phone-Call সার্ভিস ও লকস্ক্রিন Full-Screen Intent',
        'Bluetooth SCO / BLE হেডসেট অডিও রাউটিং এবং Call Recording (AudioMediaRecorder)',
        'অন-ডিভাইস ContactsContract সিঙ্ক',
      ]
    : [
        'PJSIP native UDP / TCP / TLS SIP transport sockets (libpjsua2.so)',
        'Android Keystore hardware AES-256-GCM SIP password storage',
        'Foreground Phone-Call service & lockscreen Full-Screen Intent',
        'Bluetooth SCO / BLE headset routing & native AudioMediaRecorder',
        'On-device Android ContactsContract synchronization',
      ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          {strings.settings.title}
        </h1>
        <p className="text-xs text-slate-600 dark:text-[#C7D2E0]">
          {strings.settings.subtitle}
        </p>
      </div>

      {/* Appearance: Language, Theme, Accent */}
      <section className="kothon-glass rounded-3xl p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          {strings.settings.appearanceSection}
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-[#C7D2E0]">
            <Globe className="h-4 w-4" />
            <span>{strings.settings.languageLabel}</span>
          </div>
          <div className="flex gap-1.5 rounded-xl bg-slate-200/70 p-1 dark:bg-[#081426]/80">
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'bn', label: 'বাংলা' },
              ] as const
            ).map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onUpdatePrefs({ language: lang.code })}
                className={`min-h-[36px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                  prefs.language === lang.code
                    ? 'text-[#081426]'
                    : 'text-slate-600 dark:text-[#C7D2E0]'
                }`}
                style={prefs.language === lang.code ? { backgroundColor: accentHex } : undefined}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-[#C7D2E0]">
            {prefs.theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            <span>{strings.settings.themeLabel}</span>
          </div>
          <div className="flex gap-1.5 rounded-xl bg-slate-200/70 p-1 dark:bg-[#081426]/80">
            {(
              [
                { mode: 'dark', label: strings.common.themeDark },
                { mode: 'light', label: strings.common.themeLight },
              ] as const
            ).map((t) => (
              <button
                key={t.mode}
                type="button"
                onClick={() => onUpdatePrefs({ theme: t.mode })}
                className={`min-h-[36px] rounded-lg px-3.5 text-xs font-bold transition-colors ${
                  prefs.theme === t.mode
                    ? 'text-[#081426]'
                    : 'text-slate-600 dark:text-[#C7D2E0]'
                }`}
                style={prefs.theme === t.mode ? { backgroundColor: accentHex } : undefined}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-[#C7D2E0]">
            {strings.settings.accentLabel}
          </span>
          <div className="flex items-center gap-2.5">
            {(Object.keys(ACCENT_OPTIONS) as AccentKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onUpdatePrefs({ accent: key })}
                aria-label={ACCENT_OPTIONS[key].labelEn}
                title={isBn ? ACCENT_OPTIONS[key].labelBn : ACCENT_OPTIONS[key].labelEn}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 transition-transform active:scale-95"
                style={{ backgroundColor: ACCENT_OPTIONS[key].hex }}
              >
                {prefs.accent === key && <Check className="h-4 w-4 text-[#081426]" />}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SIP Account Manager Shortcut + PWA Install */}
      <section className="kothon-glass rounded-3xl p-5 space-y-3">
        <button
          type="button"
          onClick={() => onNavigate('accounts')}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/70 px-4 py-3 text-left hover:bg-white dark:border-slate-700/60 dark:bg-[#081426]/65 dark:hover:bg-[#101E35]"
        >
          <div className="flex items-center gap-3">
            <Server className="h-5 w-5" style={{ color: accentHex }} />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {strings.accounts.title}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {accountCount} {isBn ? 'টি প্রোফাইল কনফিগার করা' : 'profiles configured'}
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </button>

        <PWAInstallButton accentHex={accentHex} language={prefs.language} />
      </section>

      {/* Audio, Codecs & Network Toggles */}
      <section className="kothon-glass divide-y divide-slate-200/80 rounded-3xl px-5 dark:divide-slate-700/50">
        <div className="py-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {strings.settings.networkAudioSection}
          </h2>
        </div>

        {toggleRows.map((row) => {
          const val = Boolean(prefs[row.key]);
          return (
            <div
              key={row.key}
              className="flex min-h-[54px] items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  {row.label}
                </p>
                {row.tag && (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{row.tag}</p>
                )}
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={val}
                aria-label={row.label}
                onClick={() => onUpdatePrefs({ [row.key]: !val })}
                className="relative h-6 w-11 shrink-0 rounded-full transition-colors"
                style={{
                  backgroundColor: val ? accentHex : '#475569',
                }}
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                    val ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </section>

      {/* Native Android Only Matrix */}
      <section className="kothon-glass rounded-3xl p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#D6B46A]" />
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {strings.settings.nativeCapabilitiesSection}
          </h2>
        </div>
        <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-[#C7D2E0]">
          {nativeOnlyCapabilities.map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D6B46A]" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Docs & Reset */}
      <section className="kothon-glass rounded-3xl p-5 space-y-2.5">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
          {strings.settings.deploymentDocsSection}
        </h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => onOpenDocs('chrome')}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-3 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#081426]/65 dark:text-white"
          >
            <Smartphone className="h-4 w-4" />
            <span>{strings.common.chromeGuide}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenDocs('limitations')}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-3 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#081426]/65 dark:text-white"
          >
            <BookOpen className="h-4 w-4" />
            <span>{strings.common.limitations}</span>
          </button>

          <button
            type="button"
            onClick={onResetAllTestData}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 text-xs font-semibold text-rose-500"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{strings.common.resetSample}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
