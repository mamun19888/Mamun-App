import React, { useEffect, useState } from 'react';
import {
  ArrowRightLeft,
  Grid,
  Mic,
  MicOff,
  Pause,
  PhoneIncoming,
  PhoneOff,
  Play,
  Radio,
  Shield,
  Volume2,
} from 'lucide-react';
import { BilingualStrings } from '../../i18n/translations';
import { ActiveCallSession } from '../../types/kothon';
import { playDtmfTone } from '../../utils/dtmfAudio';

interface ActiveCallScreenProps {
  strings: BilingualStrings;
  accentHex: string;
  session: ActiveCallSession;
  dtmfTones: boolean;
  onToggleMute: () => void;
  onToggleHold: () => void;
  onCycleAudioRoute: () => void;
  onTriggerCallWaiting: () => void;
  onEndCall: () => void;
}

export const ActiveCallScreen: React.FC<ActiveCallScreenProps> = ({
  strings,
  accentHex,
  session,
  dtmfTones,
  onToggleMute,
  onToggleHold,
  onCycleAudioRoute,
  onTriggerCallWaiting,
  onEndCall,
}) => {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [showDtmf, setShowDtmf] = useState(false);
  const [dtmfLog, setDtmfLog] = useState('');
  const [showTransferInput, setShowTransferInput] = useState(false);
  const [transferTarget, setTransferTarget] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - session.startedAtMs) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [session.startedAtMs]);

  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const ss = String(elapsedSec % 60).padStart(2, '0');
  const isPreview = session.mode === 'ui_preview';

  return (
    <div className="mx-auto max-w-xl">
      <section className="kothon-glass-elevated overflow-hidden rounded-3xl">
        {/* Honest Mode Banner */}
        <div
          className={`px-4 py-2.5 text-center text-xs font-bold tracking-wide ${
            isPreview
              ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300'
              : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {isPreview ? strings.callUi.previewBanner : strings.callUi.liveBanner}
        </div>

        <div className="space-y-6 p-6 text-center sm:p-8">
          <div className="space-y-2">
            <div
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 text-2xl font-bold"
              style={{ borderColor: accentHex, color: accentHex }}
            >
              {session.displayName.slice(0, 2).toUpperCase()}
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {session.displayName}
            </h1>
            <p className="font-mono-code text-xs text-slate-600 dark:text-[#C7D2E0]">
              {session.remoteUri}
            </p>
            <p className="font-mono-code text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {session.isOnHold ? 'ON HOLD' : `${mm}:${ss}`}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <span>{session.stateLabel}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{session.codec}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span className="inline-flex items-center gap-1">
                <Shield className="h-3 w-3" />
                {session.srtpActive ? 'SRTP' : 'No SRTP'}
              </span>
            </p>
          </div>

          {notice && (
            <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
              {notice}
            </div>
          )}

          {/* Optional DTMF Keypad Drawer */}
          {showDtmf && (
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-700/60 dark:bg-[#081426]/70">
              <p className="font-mono-code mb-3 min-h-[20px] text-sm font-bold text-slate-900 dark:text-white">
                {dtmfLog || 'DTMF'}
              </p>
              <div className="mx-auto grid max-w-[240px] grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      if (dtmfTones) playDtmfTone(d);
                      setDtmfLog((prev) => (prev + d).slice(-18));
                    }}
                    className="h-11 rounded-xl border border-slate-300 bg-white text-sm font-bold text-slate-900 active:scale-95 dark:border-slate-700 dark:bg-[#101E35] dark:text-white"
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Optional Transfer Box */}
          {showTransferInput && (
            <div className="flex gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-700 dark:bg-[#081426]/70">
              <input
                type="text"
                value={transferTarget}
                onChange={(e) => setTransferTarget(e.target.value)}
                placeholder="sip:target@domain"
                className="font-mono-code min-w-0 flex-1 bg-transparent px-2 text-xs outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setNotice(
                    isPreview
                      ? 'Blind transfer requires a live SIP dialog (UI Preview mode).'
                      : `REFER ${transferTarget || 'target'} requires server REFER support.`
                  );
                  setShowTransferInput(false);
                }}
                className="min-h-[38px] rounded-xl px-3 text-xs font-bold text-[#081426]"
                style={{ backgroundColor: accentHex }}
              >
                {strings.callUi.transfer}
              </button>
            </div>
          )}

          {/* Call Control Grid */}
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={onToggleMute}
              className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border text-xs font-semibold ${
                session.isMuted
                  ? 'border-transparent text-[#081426]'
                  : 'border-slate-300 bg-white/70 text-slate-800 dark:border-slate-700 dark:bg-[#101E35] dark:text-white'
              }`}
              style={session.isMuted ? { backgroundColor: accentHex } : undefined}
            >
              {session.isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              <span>{session.isMuted ? strings.callUi.unmute : strings.callUi.mute}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDtmf((v) => !v)}
              className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border text-xs font-semibold ${
                showDtmf
                  ? 'border-transparent text-[#081426]'
                  : 'border-slate-300 bg-white/70 text-slate-800 dark:border-slate-700 dark:bg-[#101E35] dark:text-white'
              }`}
              style={showDtmf ? { backgroundColor: accentHex } : undefined}
            >
              <Grid className="h-5 w-5" />
              <span>{strings.callUi.keypad}</span>
            </button>

            <button
              type="button"
              onClick={onCycleAudioRoute}
              className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white/70 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#101E35] dark:text-white"
            >
              <Volume2 className="h-5 w-5" />
              <span className="capitalize">{session.audioRoute}</span>
            </button>

            <button
              type="button"
              onClick={onToggleHold}
              className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border text-xs font-semibold ${
                session.isOnHold
                  ? 'border-transparent text-[#081426]'
                  : 'border-slate-300 bg-white/70 text-slate-800 dark:border-slate-700 dark:bg-[#101E35] dark:text-white'
              }`}
              style={session.isOnHold ? { backgroundColor: accentHex } : undefined}
            >
              {session.isOnHold ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
              <span>{session.isOnHold ? strings.callUi.resume : strings.callUi.hold}</span>
            </button>

            <button
              type="button"
              onClick={onTriggerCallWaiting}
              className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white/70 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#101E35] dark:text-white"
            >
              <PhoneIncoming className="h-5 w-5" />
              <span>{strings.callUi.addCall}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowTransferInput((v) => !v)}
              className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white/70 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#101E35] dark:text-white"
            >
              <ArrowRightLeft className="h-5 w-5" />
              <span>{strings.callUi.transfer}</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() =>
                setNotice(
                  `${strings.common.nativeOnly}: Call recording uses Android PJSIP AudioMediaRecorder + EncryptedFile.`
                )
              }
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-300/80 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-400"
            >
              <Radio className="h-4 w-4" />
              <span>{strings.callUi.recordNativeOnly}</span>
            </button>

            <button
              type="button"
              onClick={onEndCall}
              className="flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-600 text-sm font-bold text-white shadow-lg hover:bg-rose-500 active:scale-[0.98]"
            >
              <PhoneOff className="h-5 w-5" />
              <span>{strings.callUi.endCall}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
