import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  History,
  Phone,
  PhoneMissed,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { BilingualStrings } from '../../i18n/translations';
import { CallDirection, RecentCallRecord } from '../../types/kothon';

interface RecentsScreenProps {
  strings: BilingualStrings;
  accentHex: string;
  recents: RecentCallRecord[];
  onDialNumber: (uri: string) => void;
  onDeleteRecent: (id: string) => void;
  onClearRecents: () => void;
  onRestoreSamples: () => void;
}

type RecentFilter = 'all' | CallDirection;

export const RecentsScreen: React.FC<RecentsScreenProps> = ({
  strings,
  accentHex,
  recents,
  onDialNumber,
  onDeleteRecent,
  onClearRecents,
  onRestoreSamples,
}) => {
  const [filter, setFilter] = useState<RecentFilter>('all');

  const filtered =
    filter === 'all' ? recents : recents.filter((r) => r.direction === filter);

  const filterTabs: Array<{ id: RecentFilter; label: string }> = [
    { id: 'all', label: strings.recents.filterAll },
    { id: 'incoming', label: strings.recents.filterIncoming },
    { id: 'outgoing', label: strings.recents.filterOutgoing },
    { id: 'missed', label: strings.recents.filterMissed },
    { id: 'rejected', label: strings.recents.filterRejected },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            {strings.recents.title}
          </h1>
          <p className="text-xs text-slate-600 dark:text-[#C7D2E0]">
            {strings.recents.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRestoreSamples}
            className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-[#101E35] dark:text-[#C7D2E0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">{strings.recents.restoreSamples}</span>
          </button>
          {recents.length > 0 && (
            <button
              type="button"
              onClick={onClearRecents}
              className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-500 hover:bg-rose-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">{strings.recents.clearHistory}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'text-[#081426]'
                  : 'border border-slate-200 bg-white/80 text-slate-700 hover:bg-white dark:border-slate-700/70 dark:bg-[#101E35] dark:text-[#C7D2E0]'
              }`}
              style={active ? { backgroundColor: accentHex } : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Call List */}
      {filtered.length === 0 ? (
        <div className="kothon-glass rounded-3xl p-8 text-center">
          <History className="mx-auto h-9 w-9 text-slate-400" />
          <h2 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
            {strings.recents.emptyTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-[#C7D2E0]">
            {strings.recents.emptyBody}
          </p>
        </div>
      ) : (
        <div className="kothon-glass divide-y divide-slate-200/80 rounded-3xl dark:divide-slate-700/50">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-[#081426]/80">
                  {item.direction === 'incoming' && (
                    <ArrowDownLeft className="h-4 w-4 text-emerald-500" />
                  )}
                  {item.direction === 'outgoing' && (
                    <ArrowUpRight className="h-4 w-4 text-sky-400" />
                  )}
                  {(item.direction === 'missed' || item.direction === 'rejected') && (
                    <PhoneMissed className="h-4 w-4 text-rose-500" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {item.displayName}
                  </p>
                  <p className="font-mono-code truncate text-xs text-slate-600 dark:text-[#C7D2E0]">
                    {item.sipUri}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{new Date(item.timestampIso).toLocaleString()}</span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>
                      {item.durationSeconds > 0
                        ? `${Math.floor(item.durationSeconds / 60)}m ${item.durationSeconds % 60}s`
                        : item.direction}
                    </span>
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{item.codecLabel}</span>
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onDialNumber(item.sipUri)}
                  aria-label={`${strings.recents.redial} ${item.displayName}`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-[#081426]"
                  style={{ backgroundColor: accentHex }}
                >
                  <Phone className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteRecent(item.id)}
                  aria-label={`${strings.common.delete} ${item.displayName}`}
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-rose-500/10 hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
