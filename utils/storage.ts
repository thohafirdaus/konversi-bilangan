import type { Base, BitWidth, HistoryEntry, Settings } from '../types';
import { BASES, BIT_WIDTHS } from '../types';

const HISTORY_KEY = 'konversi:history:v1';
const HISTORY_LIMIT = 40;

const isBase = (value: unknown): value is Base =>
  typeof value === 'number' && (BASES as readonly number[]).includes(value);

const isBitWidth = (value: unknown): value is BitWidth =>
  typeof value === 'number' && (BIT_WIDTHS as readonly number[]).includes(value);

const isValidEntry = (entry: unknown): entry is HistoryEntry => {
  if (typeof entry !== 'object' || entry === null) return false;
  const candidate = entry as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.value === 'string' &&
    candidate.value !== '' &&
    candidate.value !== '-' &&
    isBase(candidate.base) &&
    typeof candidate.twoComplement === 'boolean' &&
    isBitWidth(candidate.bitWidth) &&
    typeof candidate.createdAt === 'number' &&
    typeof candidate.favorite === 'boolean'
  );
};

export const loadHistory = (): HistoryEntry[] => {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidEntry).slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
};

export const saveHistory = (entries: HistoryEntry[]): void => {
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, HISTORY_LIMIT)));
  } catch {
    // Penyimpanan bisa gagal (mode privat / kuota penuh); riwayat tetap jalan di memori.
  }
};

const newId = (): string => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

export const createHistoryEntry = (params: {
  value: string;
  base: Base;
  settings: Settings;
}): HistoryEntry => ({
  id: newId(),
  value: params.value,
  base: params.base,
  twoComplement: params.settings.twoComplement,
  bitWidth: params.settings.bitWidth,
  createdAt: Date.now(),
  favorite: false,
});

/**
 * Tambahkan entri baru sambil membuang duplikat (nilai + basis + mode tampilan sama)
 * dan mempertahankan status favorit milik entri lama.
 */
export const addHistoryEntry = (
  entries: HistoryEntry[],
  entry: HistoryEntry,
): HistoryEntry[] => {
  const duplicates = entries.filter(
    (existing) =>
      existing.value === entry.value &&
      existing.base === entry.base &&
      existing.twoComplement === entry.twoComplement &&
      existing.bitWidth === entry.bitWidth,
  );

  const favorite = duplicates.some((existing) => existing.favorite);
  const remaining = entries.filter((existing) => !duplicates.includes(existing));

  return [{ ...entry, favorite }, ...remaining].slice(0, HISTORY_LIMIT);
};
