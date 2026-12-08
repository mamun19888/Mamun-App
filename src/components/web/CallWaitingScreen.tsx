import React, { useState } from 'react';
import {
  ArrowLeftRight,
  GitMerge,
  PauseCircle,
  PhoneIncoming,
  PhoneOff,
} from 'lucide-react';
import { BilingualStrings } from '../../i18n/translations';
import { ActiveCallSession, WaitingCallSession } from '../../types/kothon';

interface CallWaitingScreenProps {
  strings: BilingualStrings;
  accentHex: string;
  primaryCall: ActiveCallSession;
  waitingCall: WaitingCallSession;
  onHoldAndAccept: () => void;
  onEndAndAccept: () => void;
  onDeclineWaiting: () => void;
  onSwapLegs: () => void;
}

export const CallWaitingScreen: React.FC<CallWaitingScreenProps> = ({
  strings,
  accentHex,
  primaryCall,
  waitingCall,
  onHoldAndAccept,
  onEndAndAccept,
  onDeclineWaiting,
  onSwapLegs,
}) => {
  const [conferenceNotice, setConferenceNotice] = useState(false);
  const isPreview = waitingCall.mode === 'ui_preview';

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <section className="kothon-glass-elevated overflow-hidden rounded-3xl">
        <div
          className={`px-4 py-2.5 text-center text-xs font-bold tracking-wide ${
            isPreview
              ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
              : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {isPreview ? strings.callUi.previewBanner : strings.callUi.liveBanner}
        </div>

        <div className="space-y-5 p-6">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {strings.callUi.waitingTitle}
            </h1>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-[#C7D2E0]">
              {strings.callUi.waitingSubtitle}
            </p>
          </div>

          {/* Primary Active / Held Call Strip */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-300/80 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-[#081426]/70">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {strings.callUi.currentCallLabel}
              </p>
              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                {primaryCall.displayName}
              </p>
              <p className="font-mono-code truncate text-xs text-slate-500 dark:text-slate-400">
                {primaryCall.remoteUri}
              </p>
            </div>
            <button
              type="button"
              onClick={onSwapLegs}
              className="flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 px-3 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-[#C7D2E0]"
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span>{strings.callUi.swapCalls}</span>
            </button>
          </div>

          {/* Incoming Waiting Caller Card */}
          <div className="rounded-3xl border border-sky-400/35 bg-sky-500/10 p-5 text-center">
            <div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-[#081426]"
              style={{ backgroundColor: accentHex }}
            >
              <PhoneIncoming className="h-7 w-7" />
            </div>
            <p className="mt-3 text-xs font-bold tracking-wide" style={{ color: accentHex }}>
              {strings.callUi.incomingWaitingLabel}
            </p>
            <h2 className="font-display mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {waitingCall.displayName}
            </h2>
            <p className="font-mono-code mt-0.5 text-xs text-slate-600 dark:text-[#C7D2E0]">
              {waitingCall.remoteUri}
            </p>
          </div>

          {/* Call Waiting Action Buttons */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={onHoldAndAccept}
              className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl px-3 text-xs font-bold text-[#081426]"
              style={{ backgroundColor: accentHex }}
            >
              <PauseCircle className="h-4 w-4 shrink-0" />
              <span>{strings.callUi.holdAndAccept}</span>
            </button>

            <button
              type="button"
              onClick={onEndAndAccept}
              className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-3 text-xs font-bold text-white"
            >
              <PhoneIncoming className="h-4 w-4 shrink-0" />
              <span>{strings.callUi.endAndAccept}</span>
            </button>

            <button
              type="button"
              onClick={onDeclineWaiting}
              className="flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-rose-600 px-3 text-xs font-bold text-white"
            >
              <PhoneOff className="h-4 w-4 shrink-0" />
              <span>{strings.callUi.declineBusy}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setConferenceNotice((v) => !v)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-300/80 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-400"
          >
            <GitMerge className="h-4 w-4" />
            <span>{strings.callUi.conferenceNativeOnly}</span>
          </button>

          {conferenceNotice && (
            <p className="text-center text-xs text-amber-600 dark:text-amber-300">
              {strings.common.nativeOnly}: PJSIP AudioMedia conference mixing runs inside the native Android engine.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
