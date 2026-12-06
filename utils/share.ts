import { BASES, BIT_WIDTHS, DEFAULT_SETTINGS } from '../types';
import type { Base, BitWidth, Settings } from '../types';
import { MAX_INPUT_LENGTH } from './conversion';

export interface ShareState {
  value: string;
  base: Base;
  settings: Settings;
}

export interface InitialShareState {
  value?: string;
  base?: Base;
  settings: Settings;
}

const parseBase = (raw: string | null): Base | undefined => {
  const parsed = Number(raw);
  return (BASES as readonly number[]).includes(parsed) ? (parsed as Base) : undefined;
};

const parseBitWidth = (raw: string | null): BitWidth => {
  const parsed = Number(raw);
  return (BIT_WIDTHS as readonly number[]).includes(parsed) ? (parsed as BitWidth) : DEFAULT_SETTINGS.bitWidth;
};

/** Baca state awal dari query string agar tautan bisa dibagikan. */
export const readShareState = (): InitialShareState => {
  try {
    const params = new URLSearchParams(window.location.search);
    const value = params.get('v');

    return {
      value: value && value.length <= MAX_INPUT_LENGTH ? value : undefined,
      base: parseBase(params.get('b')),
      settings: {
        twoComplement: params.get('tc') === '1',
        bitWidth: parseBitWidth(params.get('w')),
        groupDigits: params.get('g') !== '0',
      },
    };
  } catch {
    return { settings: DEFAULT_SETTINGS };
  }
};

/** Bangun URL absolut yang memuat seluruh state konversi. */
export const buildShareUrl = (state: ShareState): string => {
  const url = new URL(window.location.href);
  url.hash = '';

  const params = new URLSearchParams();
  if (state.value) params.set('v', state.value);
  params.set('b', String(state.base));
  params.set('w', String(state.settings.bitWidth));
  params.set('tc', state.settings.twoComplement ? '1' : '0');
  params.set('g', state.settings.groupDigits ? '1' : '0');
  url.search = params.toString();

  return url.toString();
};
