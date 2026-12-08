import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { LanguageCode } from '../../types/kothon';

interface PWAInstallButtonProps {
  accentHex: string;
  language: LanguageCode;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  accentHex,
  language,
  compact = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const isBn = language === 'bn';

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`flex items-center justify-center gap-1.5 rounded-xl font-semibold text-[#081426] transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[40px] px-3 py-1.5 text-xs' : 'min-h-[44px] w-full px-4 py-2.5 text-sm'
        }`}
        style={{ backgroundColor: accentHex }}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>
          {compact
            ? isBn
              ? 'ইনস্টল'
              : 'Install'
            : isBn
            ? 'অ্যাপ ইনস্টল করুন'
            : 'Install App'}
        </span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`flex items-center justify-center gap-1.5 rounded-xl border border-slate-300/80 bg-white/70 font-medium text-slate-800 transition-colors hover:bg-white dark:border-slate-700 dark:bg-[#12233E]/80 dark:text-[#C7D2E0] dark:hover:bg-[#162C4E] whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[40px] px-2.5 py-1.5 text-xs' : 'min-h-[44px] w-full px-4 py-2.5 text-xs'
        }`}
      >
        {isIOS ? <Share className="h-4 w-4 shrink-0" /> : <Smartphone className="h-4 w-4 shrink-0" />}
        <span>
          {compact
            ? isBn
              ? 'ইনস্টল'
              : 'Install'
            : isIOS
            ? isBn
              ? 'iOS হোম স্ক্রিন'
              : 'Install on iOS'
            : isBn
            ? 'PWA ইনস্টল গাইড'
            : 'Install PWA'}
        </span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="kothon-glass-elevated w-full max-w-md rounded-3xl p-6 text-slate-900 dark:text-white">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-lg font-bold">
                {isIOS
                  ? isBn
                    ? 'iPhone / iPad-এ ইনস্টল করুন'
                    : 'Install on iPhone / iPad'
                  : isBn
                  ? 'Android Chrome-এ PWA ইনস্টল করুন'
                  : 'Install KOTHON PWA in Chrome'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-500/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-[#C7D2E0]">
                <li>
                  1. {isBn ? 'Safari টুলবারের Share বোতামে ট্যাপ করুন।' : 'Tap the Share icon in the Safari toolbar.'}
                </li>
                <li>
                  2. {isBn ? 'নিচে স্ক্রল করে "Add to Home Screen" বেছে নিন।' : 'Scroll down and tap "Add to Home Screen".'}
                </li>
                <li>
                  3. {isBn ? '"Add" ট্যাপ করে KOTHON আইকন চালু করুন।' : 'Tap "Add" to launch KOTHON in standalone mode.'}
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-[#C7D2E0]">
                <li>
                  1. {isBn ? 'পাবলিক HTTPS URL-টি Android Chrome-এ খুলুন।' : 'Open the public HTTPS URL in Android Chrome.'}
                </li>
                <li>
                  2. {isBn ? 'উপরের ডানদিকের মেনু (⋮) ট্যাপ করুন।' : 'Tap the Chrome overflow menu (⋮) in the top-right.'}
                </li>
                <li>
                  3. {isBn ? '"Install app" বা "Add to Home screen" নির্বাচন করুন।' : 'Tap "Install app" (or "Add to Home screen").'}
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[44px] rounded-xl font-semibold text-[#081426]"
              style={{ backgroundColor: accentHex }}
            >
              {isBn ? 'বুঝেছি' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
