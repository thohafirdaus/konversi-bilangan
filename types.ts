export type Base = 2 | 8 | 10 | 16;
export type BitWidth = 8 | 16 | 32 | 64;

export const BASES: readonly Base[] = [2, 8, 10, 16];
export const BIT_WIDTHS: readonly BitWidth[] = [8, 16, 32, 64];

export const BASE_LABEL: Record<Base, string> = {
  2: 'Biner',
  8: 'Oktal',
  10: 'Desimal',
  16: 'Heksadesimal',
};

export const BASE_PLACEHOLDER: Record<Base, string> = {
  2: '101101',
  8: '173',
  10: '123',
  16: '7B',
};

export const BASE_ALLOWED_DIGITS: Record<Base, string> = {
  2: '0 dan 1',
  8: '0 sampai 7',
  10: '0 sampai 9',
  16: '0 sampai 9 dan A sampai F',
};

/** Hasil konversi untuk setiap basis yang didukung. */
export type ConversionResult = Record<Base, string>;

export interface Settings {
  twoComplement: boolean;
  bitWidth: BitWidth;
  groupDigits: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  twoComplement: false,
  bitWidth: 8,
  groupDigits: true,
};

export interface HistoryEntry {
  id: string;
  value: string;
  base: Base;
  twoComplement: boolean;
  bitWidth: BitWidth;
  createdAt: number;
  favorite: boolean;
}

export type CopyState = 'idle' | 'copied' | 'error';
