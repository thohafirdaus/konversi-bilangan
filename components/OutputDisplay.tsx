import { useEffect, useRef, useState } from 'react';
import { BASE_LABEL, BASES } from '../types';
import type { Base, ConversionResult, CopyState, Settings } from '../types';
import { copyToClipboard } from '../utils/clipboard';
import { groupDigits } from '../utils/conversion';

interface OutputDisplayProps {
  result: ConversionResult | null;
  settings: Settings;
  onUseValue: (base: Base, value: string) => void;
  onToggleGroupDigits: () => void;
  onShare: () => void;
  shareState: CopyState;
}

const CopyIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
    />
  </svg>
);

const UseAsInputIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 14L4 9l5-5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 9h10a6 6 0 010 12h-3" />
  </svg>
);

interface OutputFieldProps {
  base: Base;
  value: string;
  group: boolean;
  onUse: (base: Base, value: string) => void;
}

const OutputField = ({ base, value, group, onUse }: OutputFieldProps) => {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (!value) return;

    try {
      await copyToClipboard(value);
      setCopyState('copied');
    } catch (error) {
      console.error('Gagal menyalin teks:', error);
      setCopyState('error');
    }

    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setCopyState('idle'), 2000);
  };

  const label = BASE_LABEL[base];
  const displayValue = value ? (group ? groupDigits(value, base) : value) : '---';

  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-700/60">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="block text-sm font-medium text-sky-700 dark:text-sky-400">
          {label} <span className="text-xs text-slate-500 dark:text-slate-400">({base})</span>
        </span>
        {value && (
          <div className="flex items-center gap-1">
            <span aria-live="polite" className="min-h-4 text-xs text-emerald-600 dark:text-emerald-400">
              {copyState === 'copied'
                ? 'Tersalin!'
                : copyState === 'error'
                  ? 'Gagal menyalin'
                  : ''}
            </span>
            <button
              type="button"
              onClick={() => onUse(base, value)}
              title="Jadikan input"
              aria-label={`Jadikan hasil ${label} (basis ${base}) sebagai input`}
              className="rounded p-1 text-slate-500 transition-colors hover:text-sky-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:text-slate-400 dark:hover:text-sky-400"
            >
              <UseAsInputIcon />
            </button>
            <button
              type="button"
              onClick={handleCopy}
              title="Salin"
              aria-label={`Salin hasil ${label} (basis ${base})`}
              className="rounded p-1 text-slate-500 transition-colors hover:text-sky-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:text-slate-400 dark:hover:text-sky-400"
            >
              {copyState === 'copied' ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <CopyIcon />
              )}
            </button>
          </div>
        )}
      </div>
      <div
        aria-live="polite"
        className="min-h-[40px] w-full select-all break-all rounded-md border border-slate-200 bg-white px-3 py-2 font-mono text-lg text-slate-900 dark:border-slate-500 dark:bg-slate-600 dark:text-slate-100"
        title={value || '---'}
      >
        {displayValue}
      </div>
    </div>
  );
};

const OutputDisplay = ({
  result,
  settings,
  onUseValue,
  onToggleGroupDigits,
  onShare,
  shareState,
}: OutputDisplayProps) => {
  return (
    <section className="w-full space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:shadow-2xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-sky-700 dark:text-sky-400">Hasil Konversi:</h2>
          {settings.twoComplement && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Two&apos;s complement {settings.bitWidth}-bit
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleGroupDigits}
            aria-pressed={settings.groupDigits}
            className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {settings.groupDigits ? 'Pisahkan digit ✓' : 'Pisahkan digit'}
          </button>
          <button
            type="button"
            onClick={onShare}
            className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {shareState === 'copied'
              ? 'Tautan tersalin ✓'
              : shareState === 'error'
                ? 'Gagal menyalin tautan'
                : 'Bagikan tautan'}
          </button>
        </div>
      </div>

      <span aria-live="polite" className="sr-only">
        {shareState === 'copied' ? 'Tautan konversi tersalin ke clipboard.' : ''}
      </span>

      {BASES.map((base) => (
        <OutputField
          key={base}
          base={base}
          value={result?.[base] ?? ''}
          group={settings.groupDigits}
          onUse={onUseValue}
        />
      ))}
    </section>
  );
};

export default OutputDisplay;
