import React from 'react';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Grid,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  Radio,
  Server,
  ShieldAlert,
  Star,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { BilingualStrings, getRegistrationStatusText } from '../../i18n/translations';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import {
  ContactItem,
  LanguageCode,
  RecentCallRecord,
  ScreenId,
  SipAccount,
  SipRegistrationState,
} from '../../types/kothon';

interface HomeDashboardScreenProps {
  strings: BilingualStrings;
  language: LanguageCode;
  accentHex: string;
  accounts: SipAccount[];
  regState: SipRegistrationState;
  regDetail?: string;
  recents: RecentCallRecord[];
  contacts: ContactItem[];
  onNavigate: (screen: ScreenId) => void;
  onDialNumber: (target: string) => void;
  onOpenActiveCallPreview: () => void;
  onOpenCallWaitingPreview: () => void;
}

export const HomeDashboardScreen: React.FC<HomeDashboardScreenProps> = ({
  strings,
  language,
  accentHex,
  accounts,
  regState,
  regDetail,
  recents,
  contacts,
  onNavigate,
  onDialNumber,
  onOpenActiveCallPreview,
  onOpenCallWaitingPreview,
}) => {
  const isOnline = useOnlineStatus();
  const isBn = language === 'bn';
  const activeAccount =
    accounts.find((a) => a.isDefault && a.isEnabled) ??
    accounts.find((a) => a.isEnabled) ??
    accounts[0] ??
    null;

  const regInfo = getRegistrationStatusText(regState, language, regDetail);
  const favorites = contacts.filter((c) => c.isFavorite).slice(0, 4);
  const recentPreview = recents.slice(0, 4);

  const stats = {
    total: recents.length,
    incoming: recents.filter((r) => r.direction === 'incoming').length,
    outgoing: recents.filter((r) => r.direction === 'outgoing').length,
    missed: recents.filter((r) => r.direction === 'missed').length,
  };

  const toneTextClass =
    regInfo.tone === 'emerald'
      ? 'text-emerald-600 dark:text-emerald-400'
      : regInfo.tone === 'amber'
      ? 'text-amber-600 dark:text-amber-400'
      : regInfo.tone === 'rose'
      ? 'text-rose-600 dark:text-rose-400'
      : 'text-slate-700 dark:text-[#C7D2E0]';

  return (
    <div className="space-y-5">
      {/* Official Brand Hero + Honest Registration Status Card */}
      <section className="kothon-glass-elevated rounded-3xl p-5 sm:p-6">
        <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[128px_1fr]">
          <div className="flex items-center gap-4 md:block">
            <img
              src="/kothon-logo-official.png"
              alt="KOTHON Official Emblem"
              referrerPolicy="no-referrer"
              className="h-24 w-24 shrink-0 rounded-2xl border border-white/10 object-cover shadow-lg sm:h-28 sm:w-28"
            />
            <div className="md:hidden">
              <p className="text-xs font-semibold tracking-wider text-slate-600 dark:text-[#C7D2E0]">
                {strings.webTestBadge}
              </p>
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {isBn ? 'কথন · KOTHON' : 'KOTHON · কথন'}
              </h1>
              <p className="font-bengali text-xs font-medium" style={{ color: accentHex }}>
                {strings.taglineBn}
              </p>
            </div>
          </div>

          <div className="min-w-0 space-y-3">
            <div className="hidden md:flex md:items-center md:justify-between md:gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {isBn ? 'কথন — KOTHON' : 'KOTHON — কথন'}
                </h1>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-[#C7D2E0]">
                  <span className="font-bengali font-medium" style={{ color: accentHex }}>
                    {strings.taglineBn}
                  </span>
                  <span aria-hidden="true" className="mx-2">·</span>
                  <span>{strings.taglineEn}</span>
                </p>
              </div>
              <span
                className="rounded-lg border px-2.5 py-1 text-xs font-bold tracking-wide whitespace-nowrap shrink-0"
                style={{ borderColor: `${accentHex}66`, color: accentHex }}
              >
                {strings.webTestBadge}
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-700/60 dark:bg-[#081426]/65">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-[#C7D2E0]">
                  {strings.home.registrationTitle}
                </span>
                <span className={`text-xs font-bold ${toneTextClass}`}>{regInfo.label}</span>
              </div>

              <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                <div className="truncate text-slate-700 dark:text-slate-200">
                  <span className="text-slate-500 dark:text-slate-400">
                    {strings.home.activeAccountLabel}:{' '}
                  </span>
                  <span className="font-mono-code font-semibold">
                    {activeAccount
                      ? `${activeAccount.username}@${activeAccount.domain} (${activeAccount.transport})`
                      : strings.home.noAccount}
                  </span>
                </div>
                <div className="truncate text-slate-700 dark:text-slate-200 sm:text-right">
                  <span className="text-slate-500 dark:text-slate-400">
                    {strings.home.balanceLabel}:{' '}
                  </span>
                  <span className="font-medium">{strings.home.balanceUnavailable}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => onNavigate('keypad')}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#081426] transition-transform active:scale-[0.98]"
                style={{ backgroundColor: accentHex }}
              >
                <Grid className="h-4 w-4 shrink-0" />
                <span className="truncate">{strings.home.quickDial}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('accounts')}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-white dark:border-slate-700 dark:bg-[#101E35] dark:text-white dark:hover:bg-[#172B4B]"
              >
                <Server className="h-4 w-4 shrink-0" />
                <span className="truncate">{strings.home.accountManager}</span>
              </button>

              <button
                type="button"
                onClick={onOpenActiveCallPreview}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-white dark:border-slate-700 dark:bg-[#101E35] dark:text-white dark:hover:bg-[#172B4B]"
              >
                <PhoneCall className="h-4 w-4 shrink-0" />
                <span className="truncate">{strings.home.previewActiveCall}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCallWaitingPreview}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-white dark:border-slate-700 dark:bg-[#101E35] dark:text-white dark:hover:bg-[#172B4B]"
              >
                <PhoneIncoming className="h-4 w-4 shrink-0" />
                <span className="truncate">{strings.home.previewCallWaiting}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Network & Media Quality + Call Statistics */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="kothon-glass rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {strings.home.networkTitle} &amp; {strings.home.mediaQualityTitle}
            </h2>
            {isOnline ? (
              <Wifi className="h-4 w-4 text-emerald-500" />
            ) : (
              <WifiOff className="h-4 w-4 text-rose-500" />
            )}
          </div>
          <div className="mt-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2 dark:border-slate-700/50">
              <span className="text-slate-600 dark:text-[#C7D2E0]">
                {strings.home.networkTitle}
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {isOnline ? strings.home.networkOnline : strings.home.networkOffline} · HTTPS
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2 dark:border-slate-700/50">
              <span className="text-slate-600 dark:text-[#C7D2E0]">
                {strings.home.mediaQualityTitle}
              </span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {regState === 'connected' ? 'WebRTC Opus Ready' : strings.home.mediaQualityIdle}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
              {strings.home.mediaQualityDesc}
            </p>
          </div>
        </section>

        <section className="kothon-glass rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {strings.home.callStatsTitle}
            </h2>
            <Activity className="h-4 w-4" style={{ color: accentHex }} />
          </div>
          <div className="mt-4 grid grid-cols-4 gap-2 text-center tabular-nums">
            {[
              { label: strings.home.total, value: stats.total },
              { label: strings.home.incoming, value: stats.incoming },
              { label: strings.home.outgoing, value: stats.outgoing },
              { label: strings.home.missed, value: stats.missed },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 py-3 dark:border-slate-700/50 dark:bg-[#081426]/60"
              >
                <p className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {item.value}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-600 dark:text-[#C7D2E0]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Favorite Contacts & Recent Calls */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="kothon-glass rounded-3xl p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {strings.home.favoriteContactsTitle}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {strings.common.testDataTag}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contacts')}
              className="min-h-[40px] px-2 text-xs font-semibold hover:underline"
              style={{ color: accentHex }}
            >
              {strings.home.viewAll}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {favorites.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onDialNumber(c.sipUri || c.phone)}
                className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/70 p-3 text-left transition-colors hover:bg-white dark:border-slate-700/50 dark:bg-[#081426]/60 dark:hover:bg-[#101E35]"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {isBn && c.nameBn ? c.nameBn : c.name}
                  </p>
                  <p className="font-mono-code truncate text-[11px] text-slate-600 dark:text-[#C7D2E0]">
                    {c.sipUri || c.phone}
                  </p>
                </div>
                <Star className="h-4 w-4 shrink-0 fill-[#D6B46A] text-[#D6B46A]" />
              </button>
            ))}
          </div>
        </section>

        <section className="kothon-glass rounded-3xl p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {strings.home.recentCallsTitle}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {strings.common.testDataTag}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('recents')}
              className="min-h-[40px] px-2 text-xs font-semibold hover:underline"
              style={{ color: accentHex }}
            >
              {strings.home.viewAll}
            </button>
          </div>

          <div className="mt-3 divide-y divide-slate-200/70 dark:divide-slate-700/50">
            {recentPreview.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => onDialNumber(r.sipUri)}
                className="flex min-h-[52px] w-full items-center justify-between gap-3 py-2.5 text-left hover:opacity-85"
              >
                <div className="flex min-w-0 items-center gap-3">
                  {r.direction === 'incoming' && (
                    <ArrowDownLeft className="h-4 w-4 shrink-0 text-emerald-500" />
                  )}
                  {r.direction === 'outgoing' && (
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-sky-400" />
                  )}
                  {(r.direction === 'missed' || r.direction === 'rejected') && (
                    <PhoneMissed className="h-4 w-4 shrink-0 text-rose-500" />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {r.displayName}
                    </p>
                    <p className="font-mono-code truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {r.sipUri}
                    </p>
                  </div>
                </div>
                <span className="font-mono-code text-[11px] text-slate-600 dark:text-[#C7D2E0] shrink-0">
                  {r.durationSeconds > 0
                    ? `${Math.floor(r.durationSeconds / 60)}m ${r.durationSeconds % 60}s`
                    : r.direction}
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Honest WebRTC SIP vs Native Android Architecture Card */}
      <section className="kothon-glass rounded-3xl p-5">
        <div className="flex items-start gap-3.5">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${accentHex}20`, color: accentHex }}
          >
            <Radio className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {strings.home.webrtcBridgeTitle}
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                · {strings.common.nativeOnly} (PJSIP UDP/TCP/TLS)
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#C7D2E0]">
              {strings.home.webrtcBridgeDesc}
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-[#D6B46A]" />
                {isBn
                  ? 'Android Keystore ও ব্যাকগ্রাউন্ড কল সার্ভিস শুধুমাত্র নেটিভ Android অ্যাপে উপলব্ধ'
                  : 'Android Keystore & Foreground Call Service are Native Android Only'}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
