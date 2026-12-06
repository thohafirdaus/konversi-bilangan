import { useEffect, useMemo, useRef, useState } from 'react';
import { BASE_LABEL, DEFAULT_SETTINGS } from './types';
import type {
  Base,
  BitWidth,
  CopyState,
  HistoryEntry,
  Settings,
} from './types';
import NumberInput from './components/NumberInput';
import OutputDisplay from './components/OutputDisplay';
import ConversionSteps from './components/ConversionSteps';
import HistoryPanel from './components/HistoryPanel';
import ThemeToggle from './components/ThemeToggle';
import {
  convert,
  formatForBase,
  sanitizeForBase,
} from './utils/conversion';
import {
  addHistoryEntry,
  createHistoryEntry,
  loadHistory,
  saveHistory,
} from './utils/storage';
import { buildShareUrl, readShareState } from './utils/share';
import { copyToClipboard } from './utils/clipboard';

const App = () => {
  const [initial] = useState(readShareState);
  const [inputBase, setInputBase] = useState<Base>(initial.base ?? 2);
  const [inputValue, setInputValue] = useState<string>(() =>
    initial.value ? sanitizeForBase(initial.value, initial.base ?? 2) : '',
  );
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...initial.settings,
  }));
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);
  const [shareState, setShareState] = useState<CopyState>('idle');
  const shareTimeoutRef = useRef<number | null>(null);
  const historyTimerRef = useRef<number | null>(null);

  const outcome = useMemo(
    () => convert(inputValue, inputBase, settings),
    [inputValue, inputBase, settings],
  );

  const result = outcome.status === 'ok' ? outcome.result : null;
  const error = outcome.status === 'error' ? outcome.message : null;

  const handleInputChange = (value: string) => {
    setInputValue(sanitizeForBase(value, inputBase));
  };

  const handleBaseChange = (nextBase: Base) => {
    if (nextBase === inputBase) return;

    // Pertahankan nilai matematisnya, lalu tampilkan dalam basis baru.
    if (outcome.status === 'ok') {
      setInputValue(formatForBase(outcome.value, nextBase, settings));
    } else if (inputValue) {
      // Hindari karakter yang tidak valid ketika input sebelumnya sedang error.
      setInputValue(sanitizeForBase(inputValue, nextBase));
    }

    setInputBase(nextBase);
  };

  const handleUseValue = (base: Base, value: string) => {
    setInputBase(base);
    setInputValue(sanitizeForBase(value, base));
  };

  const handleRestore = (entry: HistoryEntry) => {
    setInputBase(entry.base);
    setInputValue(sanitizeForBase(entry.value, entry.base));
    setSettings((previous) => ({
      ...previous,
      twoComplement: entry.twoComplement,
      bitWidth: entry.bitWidth,
    }));
  };

  const handleToggleFavorite = (id: string) => {
    setHistory((previous) =>
      previous.map((entry) =>
        entry.id === id ? { ...entry, favorite: !entry.favorite } : entry,
      ),
    );
  };

  const handleDelete = (id: string) => {
    setHistory((previous) => previous.filter((entry) => entry.id !== id));
  };

  const handleClearHistory = () => {
    // Batalkan penyimpanan otomatis nilai yang sedang aktif agar tidak langsung muncul lagi.
    if (historyTimerRef.current !== null) {
      window.clearTimeout(historyTimerRef.current);
      historyTimerRef.current = null;
    }
    setHistory((previous) => previous.filter((entry) => entry.favorite));
  };

  const handleShare = async () => {
    try {
      await copyToClipboard(buildShareUrl({ value: inputValue, base: inputBase, settings }));
      setShareState('copied');
    } catch (copyError) {
      console.error('Gagal menyalin tautan:', copyError);
      setShareState('error');
    }

    if (shareTimeoutRef.current !== null) window.clearTimeout(shareTimeoutRef.current);
    shareTimeoutRef.current = window.setTimeout(() => setShareState('idle'), 2500);
  };

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    if (outcome.status !== 'ok') return;

    const timer = window.setTimeout(() => {
      setHistory((previous) =>
        addHistoryEntry(
          previous,
          createHistoryEntry({ value: inputValue, base: inputBase, settings }),
        ),
      );
      historyTimerRef.current = null;
    }, 900);
    historyTimerRef.current = timer;

    return () => {
      window.clearTimeout(timer);
      if (historyTimerRef.current === timer) historyTimerRef.current = null;
    };
  }, [outcome.status, inputValue, inputBase, settings]);

  useEffect(() => {
    const url = buildShareUrl({ value: inputValue, base: inputBase, settings });
    window.history.replaceState(null, '', url);
  }, [inputValue, inputBase, settings]);

  useEffect(() => {
    return () => {
      if (shareTimeoutRef.current !== null) window.clearTimeout(shareTimeoutRef.current);
    };
  }, []);

  return (
    <div className="container mx-auto max-w-5xl space-y-6 p-4 md:p-6">
      <header className="flex flex-col gap-4 text-center sm:flex-row sm:items-start sm:justify-between sm:text-left">
        <div>
          <h1 className="text-3xl font-bold text-sky-700 md:text-4xl lg:text-5xl dark:text-sky-400">
            Kalkulator Konversi Bilangan
          </h1>
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
            Konversi angka antar sistem Biner, Oktal, Desimal, dan Heksadesimal.
          </p>
        </div>
        <div className="self-center sm:self-start">
          <ThemeToggle />
        </div>
      </header>

      <main className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <div className="order-1">
            <NumberInput
              inputValue={inputValue}
              inputBase={inputBase}
              twoComplement={settings.twoComplement}
              bitWidth={settings.bitWidth}
              onInputChange={handleInputChange}
              onBaseChange={handleBaseChange}
              onTwoComplementChange={(enabled) =>
                setSettings((previous) => ({ ...previous, twoComplement: enabled }))
              }
              onBitWidthChange={(width: BitWidth) =>
                setSettings((previous) => ({ ...previous, bitWidth: width }))
              }
              error={error}
            />
          </div>

          <div className="order-4">
            <HistoryPanel
              entries={history}
              onRestore={handleRestore}
              onToggleFavorite={handleToggleFavorite}
              onDelete={handleDelete}
              onClear={handleClearHistory}
            />
          </div>
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-6">
          <div className="order-2">
            <OutputDisplay
              result={result}
              settings={settings}
              onUseValue={handleUseValue}
              onToggleGroupDigits={() =>
                setSettings((previous) => ({
                  ...previous,
                  groupDigits: !previous.groupDigits,
                }))
              }
              onShare={handleShare}
              shareState={shareState}
            />
          </div>

          <div className="order-3">
            <ConversionSteps outcome={outcome} inputBase={inputBase} settings={settings} />
          </div>
        </div>
      </main>

      <footer className="mt-8 pb-4 text-center text-sm text-slate-500 dark:text-slate-400">
        <p>
          &copy; {new Date().getFullYear()} Kalkulator Konversi Bilangan | Dibuat oleh{' '}
          <a
            href="https://thoha.my.id"
            target="_blank"
            rel="noreferrer"
            className="text-sky-700 underline underline-offset-2 hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-300"
          >
            Thoha Firdaus
          </a>
        </p>
        <p className="mt-1 text-xs">
          Basis aktif: {BASE_LABEL[inputBase]} ({inputBase}) · Riwayat tersimpan lokal di browser.
        </p>
      </footer>
    </div>
  );
};

export default App;
