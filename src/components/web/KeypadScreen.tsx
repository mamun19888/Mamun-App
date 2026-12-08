import React, { useState } from 'react';
import {
  AlertCircle,
  ClipboardPaste,
  Copy,
  Delete,
  Eye,
  Phone,
  Server,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BilingualStrings } from '../../i18n/translations';
import {
  ContactItem,
  LanguageCode,
  ScreenId,
  SipAccount,
  SipRegistrationState,
} from '../../types/kothon';
import { playDtmfTone } from '../../utils/dtmfAudio';

interface KeypadScreenProps {
  strings: BilingualStrings;
  language: LanguageCode;
  accentHex: string;
  dialInput: string;
  onDialInputChange: (val: string) => void;
  dtmfTones: boolean;
  onToggleDtmfTones: () => void;
  activeAccount: SipAccount | null;
  regState: SipRegistrationState;
  contacts: ContactItem[];
  onPlaceWebRtcCall: (target: string) => Promise<void>;
  onOpenCallPreview: (target: string) => void;
  onNavigate: (screen: ScreenId) => void;
}

const DIALPAD_KEYS: Array<[string, string]> = [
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
];

export const KeypadScreen: React.FC<KeypadScreenProps> = ({
  strings,
  language,
  accentHex,
  dialInput,
  onDialInputChange,
  dtmfTones,
  onToggleDtmfTones,
  activeAccount,
  regState,
  contacts,
  onPlaceWebRtcCall,
  onOpenCallPreview,
  onNavigate,
}) => {
  const [guardModal, setGuardModal] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const isBn = language === 'bn';

  const speedDialContacts = contacts.filter((c) => typeof c.speedDialSlot === 'number');

  const handleDigitPress = (digit: string) => {
    if (dtmfTones) {
      playDtmfTone(digit);
    }
    onDialInputChange(dialInput + digit);
  };

  const handleCopy = async () => {
    if (!dialInput) return;
    try {
      await navigator.clipboard.writeText(dialInput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) onDialInputChange(text.trim());
    } catch {
      // ignore permission denial
    }
  };

  const handleCallAttempt = async () => {
    const trimmed = dialInput.trim();
    if (!trimmed) return;

    if (activeAccount?.transport === 'WSS' && regState === 'connected') {
      try {
        await onPlaceWebRtcCall(trimmed);
      } catch (err) {
        setGuardModal(
          err instanceof Error
            ? err.message
            : 'WebRTC WSS call setup failed (check microphone permission and WSS endpoint).'
        );
      }
      return;
    }

    if (activeAccount && activeAccount.transport !== 'WSS') {
      setGuardModal(strings.keypad.nativeSipNoticeBody);
    } else {
      setGuardModal(strings.keypad.noWssAccountBody);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
      {/* Primary Keypad Card */}
      <section className="kothon-glass-elevated flex flex-col justify-between rounded-3xl p-5 sm:p-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-2.5 dark:border-slate-700/50 dark:bg-[#081426]/65">
            <div className="min-w-0">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {strings.keypad.outgoingAccount}
              </p>
              <p className="font-mono-code truncate text-xs font-semibold text-slate-900 dark:text-white">
                {activeAccount
                  ? `${activeAccount.username}@${activeAccount.domain} · ${activeAccount.transport}`
                  : strings.home.noAccount}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleDtmfTones}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-white dark:border-slate-700 dark:text-[#C7D2E0] dark:hover:bg-[#101E35]"
            >
              {dtmfTones ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span className="whitespace-nowrap">
                {dtmfTones ? strings.keypad.dtmfAudioOn : strings.keypad.dtmfAudioOff}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-slate-300/90 bg-white/90 px-4 py-3 dark:border-slate-700 dark:bg-[#081426]/80">
            <input
              type="text"
              value={dialInput}
              onChange={(e) => onDialInputChange(e.target.value)}
              placeholder={strings.keypad.inputPlaceholder}
              aria-label={strings.keypad.inputPlaceholder}
              className="font-mono-code min-w-0 flex-1 bg-transparent text-base font-semibold text-slate-900 outline-none placeholder:text-slate-400 dark:text-white sm:text-lg"
            />
            <button
              type="button"
              onClick={() => void handleCopy()}
              aria-label={strings.keypad.copy}
              title={copied ? 'Copied' : strings.keypad.copy}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-200/70 dark:text-[#C7D2E0] dark:hover:bg-slate-800"
            >
              <Copy className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void handlePaste()}
              aria-label={strings.keypad.paste}
              title={strings.keypad.paste}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-200/70 dark:text-[#C7D2E0] dark:hover:bg-slate-800"
            >
              <ClipboardPaste className="h-4 w-4" />
            </button>
            {dialInput && (
              <button
                type="button"
                onClick={() => onDialInputChange('')}
                aria-label={strings.common.clear}
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-200/70 dark:text-[#C7D2E0] dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* 3x4 Responsive Ergonomic SIP Keypad */}
        <div className="mx-auto my-5 grid w-full max-w-[320px] grid-cols-3 gap-3">
          {DIALPAD_KEYS.map(([digit, sub]) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigitPress(digit)}
              className="flex h-16 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xs transition-transform hover:bg-slate-50 active:scale-95 dark:border-slate-700/70 dark:bg-[#12233E] dark:text-white dark:hover:bg-[#183055]"
            >
              <span className="font-display text-2xl font-bold leading-none tabular-nums">
                {digit}
              </span>
              {sub && (
                <span className="mt-1 text-[10px] font-medium tracking-widest text-slate-500 dark:text-slate-400">
                  {sub}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="mx-auto flex w-full max-w-[320px] items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onOpenCallPreview(dialInput.trim() || 'sip:echo@pbx.example.invalid')}
            className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white/80 px-3 text-xs font-semibold text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-[#101E35] dark:text-[#C7D2E0]"
          >
            <Eye className="h-4 w-4 shrink-0" />
            <span className="truncate">{strings.common.previewOnly}</span>
          </button>

          <button
            type="button"
            disabled={!dialInput.trim()}
            onClick={() => void handleCallAttempt()}
            aria-label={strings.keypad.callButton}
            className="flex h-14 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg transition-transform hover:bg-emerald-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Phone className="h-6 w-6" />
          </button>

          <button
            type="button"
            disabled={!dialInput}
            onClick={() => onDialInputChange(dialInput.slice(0, -1))}
            aria-label={strings.keypad.backspace}
            className="flex h-12 w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-300 bg-white/80 text-slate-700 hover:bg-white disabled:opacity-35 dark:border-slate-700 dark:bg-[#101E35] dark:text-[#C7D2E0]"
          >
            <Delete className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* Speed Dial & Honest SIP Execution Guide */}
      <aside className="space-y-4">
        <section className="kothon-glass rounded-3xl p-5">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            {strings.keypad.speedDial} ({strings.common.testDataTag})
          </h2>
          <div className="mt-3 space-y-2">
            {speedDialContacts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  if (dtmfTones) playDtmfTone(String(c.speedDialSlot ?? 1));
                  onDialInputChange(c.sipUri || c.phone);
                }}
                className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/70 px-3.5 py-2 text-left hover:bg-white dark:border-slate-700/60 dark:bg-[#081426]/65 dark:hover:bg-[#101E35]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="font-mono-code flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-[#081426]"
                    style={{ backgroundColor: accentHex }}
                  >
                    #{c.speedDialSlot}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {isBn && c.nameBn ? c.nameBn : c.name}
                    </p>
                    <p className="font-mono-code truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {c.sipUri}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="kothon-glass rounded-3xl p-5 text-xs leading-relaxed text-slate-600 dark:text-[#C7D2E0]">
          <p className="font-bold text-slate-900 dark:text-white">
            {strings.keypad.nativeSipNoticeTitle}
          </p>
          <p className="mt-1.5">{strings.keypad.nativeSipNoticeBody}</p>
        </section>
      </aside>

      {/* Honest SIP Execution Guard Modal */}
      {guardModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <div className="kothon-glass-elevated w-full max-w-md rounded-3xl p-6 text-slate-900 dark:text-white">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
              <div className="min-w-0">
                <h3 className="font-display text-base font-bold">
                  {strings.keypad.nativeSipNoticeTitle}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-[#C7D2E0]">
                  {guardModal}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setGuardModal(null);
                  onNavigate('accounts');
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl font-semibold text-[#081426]"
                style={{ backgroundColor: accentHex }}
              >
                <Server className="h-4 w-4" />
                <span>{strings.keypad.openAccountsBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = dialInput.trim();
                  setGuardModal(null);
                  onOpenCallPreview(target);
                }}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/70 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-[#101E35] dark:text-white"
              >
                <Eye className="h-4 w-4" />
                <span>{strings.keypad.openCallPreviewBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setGuardModal(null)}
                className="min-h-[40px] rounded-xl text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                {strings.common.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
