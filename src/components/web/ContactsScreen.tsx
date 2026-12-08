import React, { useMemo, useState } from 'react';
import { Phone, Plus, Search, Star, Trash2, Users, X } from 'lucide-react';
import { BilingualStrings } from '../../i18n/translations';
import { ContactItem, LanguageCode } from '../../types/kothon';

interface ContactsScreenProps {
  strings: BilingualStrings;
  language: LanguageCode;
  accentHex: string;
  contacts: ContactItem[];
  onDialNumber: (target: string) => void;
  onToggleFavorite: (id: string) => void;
  onAddContact: (item: Omit<ContactItem, 'id' | 'isTestData'>) => void;
  onDeleteContact: (id: string) => void;
}

type ContactFilter = 'all' | 'favorites' | 'sip';

export const ContactsScreen: React.FC<ContactsScreenProps> = ({
  strings,
  language,
  accentHex,
  contacts,
  onDialNumber,
  onToggleFavorite,
  onAddContact,
  onDeleteContact,
}) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ContactFilter>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [phone, setPhone] = useState('');
  const [sipUri, setSipUri] = useState('');

  const isBn = language === 'bn';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return contacts.filter((c) => {
      if (filter === 'favorites' && !c.isFavorite) return false;
      if (filter === 'sip' && !c.sipUri.trim()) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.nameBn ?? '').toLowerCase().includes(q) ||
        c.organization.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.sipUri.toLowerCase().includes(q)
      );
    });
  }, [contacts, filter, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || (!phone.trim() && !sipUri.trim())) return;
    onAddContact({
      name: name.trim(),
      organization: org.trim() || 'Local Contact',
      phone: phone.trim(),
      sipUri: sipUri.trim(),
      isFavorite: false,
    });
    setName('');
    setOrg('');
    setPhone('');
    setSipUri('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {strings.contacts.title}
          </h1>
          <p className="text-xs text-slate-600 dark:text-[#C7D2E0]">
            {strings.contacts.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-[#081426]"
          style={{ backgroundColor: accentHex }}
        >
          <Plus className="h-4 w-4" />
          <span className="whitespace-nowrap">{strings.contacts.addContact}</span>
        </button>
      </div>

      {/* Search Input & Filter Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-2xl border border-slate-300/80 bg-white/90 px-3.5 py-2.5 dark:border-slate-700 dark:bg-[#101E35]">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={strings.contacts.searchPlaceholder}
            aria-label={strings.contacts.searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={strings.common.clear}
              className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex gap-1.5">
          {(
            [
              { id: 'all', label: strings.contacts.filterAll },
              { id: 'favorites', label: strings.contacts.filterFavorites },
              { id: 'sip', label: strings.contacts.filterSip },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[42px] rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#081426]'
                    : 'border border-slate-200 bg-white/80 text-slate-700 dark:border-slate-700 dark:bg-[#101E35] dark:text-[#C7D2E0]'
                }`}
                style={active ? { backgroundColor: accentHex } : undefined}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contacts List */}
      {filtered.length === 0 ? (
        <div className="kothon-glass rounded-3xl p-8 text-center">
          <Users className="mx-auto h-9 w-9 text-slate-400" />
          <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
            {strings.contacts.emptyTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-[#C7D2E0]">
            {strings.contacts.emptyBody}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((contact) => (
            <div
              key={contact.id}
              className="kothon-glass flex items-center justify-between gap-3 rounded-2xl p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {isBn && contact.nameBn ? contact.nameBn : contact.name}
                  </p>
                  {contact.speedDialSlot && (
                    <span className="font-mono-code text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      #{contact.speedDialSlot}
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {contact.organization}
                </p>
                <p className="font-mono-code mt-1 truncate text-xs text-slate-700 dark:text-[#C7D2E0]">
                  {contact.sipUri || contact.phone}
                </p>
                {contact.phone && contact.sipUri && (
                  <p className="font-mono-code truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {contact.phone}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(contact.id)}
                  aria-label="Toggle favorite"
                  className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-slate-500/10"
                >
                  <Star
                    className={`h-4 w-4 ${
                      contact.isFavorite
                        ? 'fill-[#D6B46A] text-[#D6B46A]'
                        : 'text-slate-400'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onDialNumber(contact.sipUri || contact.phone)}
                  aria-label={`${strings.contacts.callSip} ${contact.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-[#081426]"
                  style={{ backgroundColor: accentHex }}
                >
                  <Phone className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteContact(contact.id)}
                  aria-label={`${strings.common.delete} ${contact.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {strings.common.nativeOnly}: {strings.contacts.nativeSyncNote}
      </p>

      {/* Add Local Test Contact Modal */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSubmit}
            className="kothon-glass-elevated w-full max-w-md space-y-3 rounded-3xl p-6 text-slate-900 dark:text-white"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold">
                {strings.contacts.addContact}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-500/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder={strings.contacts.nameLabel}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm outline-none dark:border-slate-700"
            />
            <input
              type="text"
              placeholder={strings.contacts.orgLabel}
              value={org}
              onChange={(e) => setOrg(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm outline-none dark:border-slate-700"
            />
            <input
              type="text"
              placeholder={strings.contacts.phoneLabel}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="font-mono-code w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm outline-none dark:border-slate-700"
            />
            <input
              type="text"
              placeholder={strings.contacts.sipUriLabel}
              value={sipUri}
              onChange={(e) => setSipUri(e.target.value)}
              className="font-mono-code w-full rounded-xl border border-slate-300 bg-transparent px-3.5 py-2.5 text-sm outline-none dark:border-slate-700"
            />

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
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
