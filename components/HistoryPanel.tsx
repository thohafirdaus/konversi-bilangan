import { useState } from 'react';
import { BASE_LABEL } from '../types';
import type { HistoryEntry } from '../types';
import { groupDigits } from '../utils/conversion';

interface HistoryPanelProps {
  entries: HistoryEntry[];
  onRestore: (entry: HistoryEntry) => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

type Tab = 'history' | 'favorites';

const formatTime = (timestamp: number): string =>
  new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));

const HistoryPanel = ({
  entries,
  onRestore,
  onToggleFavorite,
  onDelete,
  onClear,
}: HistoryPanelProps) => {
  const [tab, setTab] = useState<Tab>('history');

  const favorites = entries.filter((entry) => entry.favorite);
  const visible = tab === 'favorites' ? favorites : entries;

  return (
    <section className="w-full space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:shadow-2xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-sky-700 dark:text-sky-400">
            Riwayat &amp; Favorit
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Tersimpan otomatis di browser ini. Klik entri untuk memuatnya kembali.
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          Bersihkan riwayat
        </button>
      </div>

      <div className="flex gap-1" role="tablist" aria-label="Riwayat konversi">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'history'}
          onClick={() => setTab('history')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            tab === 'history'
              ? 'bg-sky-700 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
          }`}
        >
          Riwayat ({entries.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'favorites'}
          onClick={() => setTab('favorites')}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
            tab === 'favorites'
              ? 'bg-sky-700 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
          }`}
        >
          Favorit ({favorites.length})
        </button>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 px-3 py-6 text-center text-sm text-slate-500 dark:border-slate-600 dark:text-slate-400">
          {tab === 'favorites'
            ? 'Belum ada favorit. Tandai entri dengan bintang.'
            : 'Riwayat masih kosong. Hasil konversi akan tersimpan otomatis.'}
        </p>
      ) : (
        <ul className="space-y-2">
          {visible.map((entry) => {
            const groupedValue = groupDigits(entry.value, entry.base);
            return (
              <li
                key={entry.id}
                className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 pr-1 dark:border-slate-700 dark:bg-slate-700/60"
              >
                <button
                  type="button"
                  onClick={() => onRestore(entry)}
                  title={`Muat ${groupedValue} (${BASE_LABEL[entry.base]})`}
                  className="min-w-0 flex-1 rounded-l-lg px-3 py-2 text-left transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:hover:bg-slate-600/60"
                >
                  <span className="block truncate font-mono text-sm text-slate-900 dark:text-slate-100">
                    {groupedValue}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                    {BASE_LABEL[entry.base]} ({entry.base})
                    {entry.twoComplement ? ` · ${entry.bitWidth}-bit 2’s` : ''} ·{' '}
                    {formatTime(entry.createdAt)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(entry.id)}
                  aria-pressed={entry.favorite}
                  aria-label={entry.favorite ? 'Hapus dari favorit' : 'Tandai sebagai favorit'}
                  title={entry.favorite ? 'Hapus dari favorit' : 'Tandai sebagai favorit'}
                  className={`rounded p-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    entry.favorite
                      ? 'text-amber-600 hover:text-amber-700 dark:text-amber-400'
                      : 'text-slate-400 hover:text-amber-500 dark:text-slate-500'
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill={entry.favorite ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M11.48 3.5a.56.56 0 011.04 0l2.13 4.32 4.77.69a.56.56 0 01.31.96l-3.45 3.36.81 4.75a.56.56 0 01-.81.59L12 15.93l-4.27 2.24a.56.56 0 01-.81-.59l.81-4.75L4.28 9.47a.56.56 0 01.31-.96l4.77-.69 2.13-4.32z"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(entry.id)}
                  aria-label="Hapus entri riwayat"
                  title="Hapus entri"
                  className="rounded p-1.5 text-slate-400 transition-colors hover:text-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400 dark:text-slate-500"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default HistoryPanel;
