import React, { useState } from 'react';
import {
  Check,
  Edit3,
  KeyRound,
  Link2,
  Plus,
  Server,
  ShieldAlert,
  Trash2,
  Unlink,
  X,
} from 'lucide-react';
import { BilingualStrings, getRegistrationStatusText } from '../../i18n/translations';
import {
  LanguageCode,
  SipAccount,
  SipRegistrationState,
  SipTransport,
} from '../../types/kothon';

interface SipAccountManagerScreenProps {
  strings: BilingualStrings;
  language: LanguageCode;
  accentHex: string;
  accounts: SipAccount[];
  regState: SipRegistrationState;
  regDetail?: string;
  connectedAccountId: string | null;
  onSaveAccount: (account: SipAccount) => void;
  onDeleteAccount: (id: string) => void;
  onSetDefaultAccount: (id: string) => void;
  onConnectWss: (account: SipAccount, password: string) => void;
  onDisconnectWss: () => void;
}

export const SipAccountManagerScreen: React.FC<SipAccountManagerScreenProps> = ({
  strings,
  language,
  accentHex,
  accounts,
  regState,
  regDetail,
  connectedAccountId,
  onSaveAccount,
  onDeleteAccount,
  onSetDefaultAccount,
  onConnectWss,
  onDisconnectWss,
}) => {
  const [editing, setEditing] = useState<SipAccount | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [domain, setDomain] = useState('');
  const [port, setPort] = useState('8089');
  const [transport, setTransport] = useState<SipTransport>('WSS');
  const [wsUrl, setWsUrl] = useState('');
  const [stunServer, setStunServer] = useState('stun:stun.l.google.com:19302');

  // Session passwords kept strictly in React state (RAM only — never written to localStorage)
  const [sessionPasswords, setSessionPasswords] = useState<Record<string, string>>({});

  const regInfo = getRegistrationStatusText(regState, language, regDetail);

  const openNewForm = () => {
    setEditing(null);
    setDisplayName('');
    setUsername('');
    setDomain('');
    setPort('8089');
    setTransport('WSS');
    setWsUrl('wss://');
    setStunServer('stun:stun.l.google.com:19302');
    setShowForm(true);
  };

  const openEditForm = (acc: SipAccount) => {
    setEditing(acc);
    setDisplayName(acc.displayName);
    setUsername(acc.username);
    setDomain(acc.domain);
    setPort(String(acc.port));
    setTransport(acc.transport);
    setWsUrl(acc.wsUrl);
    setStunServer(acc.stunServer);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !domain.trim()) return;

    const next: SipAccount = {
      id: editing?.id ?? `acc-${Date.now()}`,
      displayName: displayName.trim() || username.trim(),
      username: username.trim(),
      domain: domain.trim(),
      port: Number(port) || (transport === 'WSS' ? 8089 : transport === 'TLS' ? 5061 : 5060),
      transport,
      wsUrl: transport === 'WSS' ? wsUrl.trim() : '',
      stunServer: stunServer.trim() || 'stun:stun.l.google.com:19302',
      isDefault: editing ? editing.isDefault : accounts.length === 0,
      isEnabled: editing ? editing.isEnabled : true,
      isSampleProfile: false,
    };

    onSaveAccount(next);
    setShowForm(false);
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {strings.accounts.title}
          </h1>
          <p className="text-xs text-slate-600 dark:text-[#C7D2E0]">
            {strings.accounts.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#081426]"
          style={{ backgroundColor: accentHex }}
        >
          <Plus className="h-4 w-4" />
          <span className="whitespace-nowrap">{strings.accounts.addAccount}</span>
        </button>
      </div>

      {/* Security & Transport Notice */}
      <div className="kothon-glass rounded-2xl p-4 text-xs leading-relaxed text-slate-700 dark:text-[#C7D2E0]">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D6B46A]" />
          <div className="space-y-1">
            <p>{strings.accounts.securityNote}</p>
            <p className="font-semibold text-slate-900 dark:text-white">
              {regInfo.label}
            </p>
          </div>
        </div>
      </div>

      {/* Account List */}
      {accounts.length === 0 ? (
        <div className="kothon-glass rounded-3xl p-8 text-center">
          <Server className="mx-auto h-9 w-9 text-slate-400" />
          <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
            {strings.accounts.emptyTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-[#C7D2E0]">
            {strings.accounts.emptyBody}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {accounts.map((acc) => {
            const isConnectedThis =
              connectedAccountId === acc.id &&
              (regState === 'connected' || regState === 'registering');
            const isWss = acc.transport === 'WSS';

            return (
              <div key={acc.id} className="kothon-glass rounded-3xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                        {acc.displayName}
                      </h2>
                      {acc.isDefault && (
                        <span
                          className="text-xs font-bold"
                          style={{ color: accentHex }}
                        >
                          · {strings.accounts.defaultLabel}
                        </span>
                      )}
                      {acc.isSampleProfile && (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          · {strings.common.testDataTag}
                        </span>
                      )}
                    </div>

                    <p className="font-mono-code mt-1 truncate text-xs text-slate-700 dark:text-[#C7D2E0]">
                      sip:{acc.username}@{acc.domain}:{acc.port} · {acc.transport}
                    </p>
                    {acc.wsUrl && (
                      <p className="font-mono-code mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {acc.wsUrl}
                      </p>
                    )}
                    {acc.note && (
                      <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {acc.note}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {!acc.isDefault && (
                      <button
                        type="button"
                        onClick={() => onSetDefaultAccount(acc.id)}
                        className="flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-300 px-2.5 text-xs font-semibold text-slate-700 hover:bg-white dark:border-slate-700 dark:text-[#C7D2E0]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{strings.accounts.setDefault}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEditForm(acc)}
                      aria-label={strings.common.edit}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 text-slate-700 hover:bg-white dark:border-slate-700 dark:text-[#C7D2E0]"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAccount(acc.id)}
                      aria-label={strings.common.delete}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/30 text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* WebRTC WSS Real Connection Row or Native Android Notice */}
                <div className="mt-4 border-t border-slate-200/80 pt-3.5 dark:border-slate-700/50">
                  {isWss ? (
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                      <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-3 py-2 dark:border-slate-700 dark:bg-[#081426]/65">
                        <KeyRound className="h-4 w-4 shrink-0 text-slate-400" />
                        <input
                          type="password"
                          value={sessionPasswords[acc.id] ?? ''}
                          onChange={(e) =>
                            setSessionPasswords((prev) => ({
                              ...prev,
                              [acc.id]: e.target.value,
                            }))
                          }
                          placeholder={strings.accounts.passwordMemoryOnly}
                          aria-label={strings.accounts.passwordMemoryOnly}
                          className="min-w-0 flex-1 bg-transparent text-xs outline-none"
                        />
                      </div>

                      {isConnectedThis ? (
                        <button
                          type="button"
                          onClick={onDisconnectWss}
                          className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-rose-500 px-4 text-xs font-bold text-white"
                        >
                          <Unlink className="h-4 w-4" />
                          <span>{strings.accounts.disconnectWss}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onConnectWss(acc, sessionPasswords[acc.id] ?? '')}
                          className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-bold text-[#081426]"
                          style={{ backgroundColor: accentHex }}
                        >
                          <Link2 className="h-4 w-4" />
                          <span>{strings.accounts.registerWss}</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-amber-600 dark:text-amber-400">
                      {strings.common.nativeOnly}: {strings.accounts.nativeTransportWarn}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit SIP Account Modal */}
      {showForm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSubmit}
            className="kothon-glass-elevated max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl p-6 text-slate-900 dark:text-white"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold">
                {editing ? strings.accounts.editAccount : strings.accounts.addAccount}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-500/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <input
              type="text"
              placeholder={strings.accounts.displayName}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm outline-none dark:border-slate-700"
            />
            <input
              type="text"
              required
              placeholder={strings.accounts.username}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="font-mono-code w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm outline-none dark:border-slate-700"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                placeholder={strings.accounts.domain}
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="font-mono-code col-span-2 rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm outline-none dark:border-slate-700"
              />
              <input
                type="number"
                placeholder={strings.accounts.port}
                value={port}
                onChange={(e) => setPort(e.target.value)}
                className="font-mono-code rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm outline-none dark:border-slate-700"
              />
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-600 dark:text-[#C7D2E0]">
                {strings.accounts.transport}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {(['WSS', 'UDP', 'TCP', 'TLS'] as SipTransport[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTransport(t);
                      setPort(t === 'WSS' ? '8089' : t === 'TLS' ? '5061' : '5060');
                    }}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold ${
                      transport === t
                        ? 'border-transparent text-[#081426]'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                    style={transport === t ? { backgroundColor: accentHex } : undefined}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {transport === 'WSS' ? (
              <input
                type="url"
                placeholder={strings.accounts.wsUrl}
                value={wsUrl}
                onChange={(e) => setWsUrl(e.target.value)}
                className="font-mono-code w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-xs outline-none dark:border-slate-700"
              />
            ) : (
              <p className="text-xs text-amber-600 dark:text-amber-400">
                {strings.accounts.nativeTransportWarn}
              </p>
            )}

            <input
              type="text"
              placeholder={strings.accounts.stunServer}
              value={stunServer}
              onChange={(e) => setStunServer(e.target.value)}
              className="font-mono-code w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-xs outline-none dark:border-slate-700"
            />

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="min-h-[44px] flex-1 rounded-xl border border-slate-300 text-sm font-semibold dark:border-slate-700"
              >
                {strings.common.cancel}
              </button>
              <button
                type="submit"
                className="min-h-[44px] flex-1 rounded-xl text-sm font-bold text-[#081426]"
                style={{ backgroundColor: accentHex }}
              >
                {strings.common.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
