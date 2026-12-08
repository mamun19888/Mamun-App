import React from 'react';
import { AlertTriangle, Smartphone, X } from 'lucide-react';
import { LanguageCode } from '../../types/kothon';

interface DocsModalProps {
  initialTab: 'chrome' | 'limitations';
  language: LanguageCode;
  accentHex: string;
  publicUrl: string;
  onClose: () => void;
}

export const DocsModal: React.FC<DocsModalProps> = ({
  initialTab,
  language,
  accentHex,
  publicUrl,
  onClose,
}) => {
  const [tab, setTab] = React.useState<'chrome' | 'limitations'>(initialTab);
  const isBn = language === 'bn';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
    >
      <div className="kothon-glass-elevated max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 text-slate-900 dark:text-white">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            {tab === 'chrome' ? (
              <Smartphone className="h-5 w-5" style={{ color: accentHex }} />
            ) : (
              <AlertTriangle className="h-5 w-5 text-[#D6B46A]" />
            )}
            <h2 className="font-display text-lg font-bold">
              {tab === 'chrome'
                ? isBn
                  ? 'Android Chrome পরীক্ষা ও PWA গাইড'
                  : 'Android Chrome Testing & PWA Guide'
                : isBn
                ? 'ওয়েব টেস্ট সংস্করণের সীমাবদ্ধতা'
                : 'Known Limitations — Web Test Edition'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-500/15"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setTab('chrome')}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-bold ${
              tab === 'chrome'
                ? 'text-[#081426]'
                : 'border border-slate-300 dark:border-slate-700'
            }`}
            style={tab === 'chrome' ? { backgroundColor: accentHex } : undefined}
          >
            {isBn ? 'Android Chrome নির্দেশিকা' : 'Android Chrome Guide'}
          </button>
          <button
            type="button"
            onClick={() => setTab('limitations')}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-bold ${
              tab === 'limitations'
                ? 'text-[#081426]'
                : 'border border-slate-300 dark:border-slate-700'
            }`}
            style={tab === 'limitations' ? { backgroundColor: accentHex } : undefined}
          >
            {isBn ? 'জানা সীমাবদ্ধতা' : 'Known Limitations'}
          </button>
        </div>

        {tab === 'chrome' ? (
          <div className="mt-5 space-y-4 text-xs leading-relaxed text-slate-700 dark:text-[#C7D2E0]">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-700 dark:bg-[#081426]/65">
              <p className="font-semibold text-slate-900 dark:text-white">
                {isBn ? 'সার্ভিস URL (HTTPS):' : 'Public HTTPS URL:'}
              </p>
              <p className="font-mono-code mt-1 break-all font-semibold" style={{ color: accentHex }}>
                {publicUrl}
              </p>
            </div>

            <ol className="space-y-2.5">
              <li>
                <strong>1. Open in Android Chrome:</strong>{' '}
                {isBn
                  ? 'উপরের HTTPS URL-টি Android ফোনের Chrome ব্রাউজারে খুলুন। পাবলিক অ্যাক্সেসের জন্য ইনকগনিটো ট্যাবেও পরীক্ষা করুন।'
                  : 'Open the public HTTPS URL in Google Chrome on Android (also verify access in an Incognito tab).'}
              </li>
              <li>
                <strong>2. Install KOTHON PWA:</strong>{' '}
                {isBn
                  ? 'অ্যাপের ভেতরের "Install App" বাটনে ট্যাপ করুন অথবা Chrome মেনু (⋮) → "Install app" / "Add to Home screen" নির্বাচন করুন।'
                  : 'Tap the in-app "Install App" button or Chrome menu (⋮) → "Install app" / "Add to Home screen" to install the standalone KOTHON icon.'}
              </li>
              <li>
                <strong>3. Verify UI & Persistence:</strong>{' '}
                {isBn
                  ? 'থিম (Dark/Light), ভাষা (EN/বাংলা), অ্যাকসেন্ট রঙ, কিপ্যাড DTMF টোন, পরিচিতি অনুসন্ধান এবং কল ওয়েটিং/সক্রিয় কল প্রিভিউ পরীক্ষা করুন। রিলোড করলেও পছন্দগুলো থাকবে।'
                  : 'Test Dark/Light theme, EN/বাংলা language switch, accent colors, keypad DTMF tones, contact search, and Active Call / Call Waiting UI previews. Reload to verify localStorage persistence.'}
              </li>
              <li>
                <strong>4. Optional WebRTC SIP Test:</strong>{' '}
                {isBn
                  ? 'আপনার নিজস্ব SIP-over-WebSocket (wss://) সার্ভার থাকলে SIP Account Manager-এ গিয়ে সংযোগ পরীক্ষা করুন (মাইক্রোফোন অনুমতি চাইতে পারে)।'
                  : 'If you operate a SIP-over-WebSocket (wss://) PBX (Asterisk, FreeSWITCH, Kamailio), enter your wss:// URL and session password in SIP Account Manager.'}
              </li>
            </ol>
          </div>
        ) : (
          <div className="mt-5 space-y-3 text-xs leading-relaxed text-slate-700 dark:text-[#C7D2E0]">
            <ul className="space-y-2.5">
              <li>
                <strong>1. No Raw UDP/TCP/TLS SIP Sockets in Browsers:</strong> Standard SIP (RFC 3261 over UDP/TCP port 5060/5061) requires native OS sockets via PJSIP inside the KOTHON Android APK. Browsers can only connect to SIP providers supporting RFC 7118 WebSocket (`wss://`).
              </li>
              <li>
                <strong>2. No Simulated Calls or Registration:</strong> KOTHON Web Test Edition never fakes `Connected` or `200 OK`. Active Call and Call Waiting preview screens are explicitly labeled `UI PREVIEW ONLY` unless backed by a real WebRTC WSS call.
              </li>
              <li>
                <strong>3. Native-Only Hardware & Android Services:</strong> Android Keystore AES-256-GCM credential encryption, `ContactsContract` device sync, `FOREGROUND_SERVICE_PHONE_CALL`, lockscreen `FullScreenIntent`, Bluetooth SCO routing, and `AudioMediaRecorder` call recording operate strictly in the native Android project.
              </li>
              <li>
                <strong>4. Browser Password Handling:</strong> SIP passwords entered for optional WebRTC WSS tests are held only in volatile React memory and never saved to `localStorage` or frontend source files.
              </li>
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full min-h-[44px] rounded-xl text-sm font-bold text-[#081426]"
          style={{ backgroundColor: accentHex }}
        >
          {isBn ? 'বন্ধ করুন' : 'Close'}
        </button>
      </div>
    </div>
  );
};
