import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../types';
import type { Settings } from '../types';
import { MAX_INPUT_LENGTH } from './conversion';
import { buildShareUrl, readShareState } from './share';

const settings = (overrides: Partial<Settings> = {}): Settings => ({
  ...DEFAULT_SETTINGS,
  ...overrides,
});

beforeEach(() => {
  window.history.replaceState(null, '', '/');
});

describe('readShareState', () => {
  it('mengembalikan default ketika tidak ada query', () => {
    const state = readShareState();

    expect(state.value).toBeUndefined();
    expect(state.base).toBeUndefined();
    expect(state.settings).toEqual(DEFAULT_SETTINGS);
  });

  it('membaca seluruh parameter yang valid', () => {
    window.history.replaceState(null, '', '/?v=FB&b=16&w=32&tc=1&g=0');

    const state = readShareState();

    expect(state.value).toBe('FB');
    expect(state.base).toBe(16);
    expect(state.settings).toEqual({
      twoComplement: true,
      bitWidth: 32,
      groupDigits: false,
    });
  });

  it('mengabaikan basis dan lebar bit yang tidak dikenal', () => {
    window.history.replaceState(null, '', '/?b=7&w=24&tc=0&g=1');

    const state = readShareState();

    expect(state.base).toBeUndefined();
    expect(state.settings.bitWidth).toBe(DEFAULT_SETTINGS.bitWidth);
  });

  it('mengabaikan nilai yang melebihi batas panjang', () => {
    window.history.replaceState(
      null,
      '',
      `/?v=${'1'.repeat(MAX_INPUT_LENGTH + 1)}`,
    );

    expect(readShareState().value).toBeUndefined();
  });
});

describe('buildShareUrl', () => {
  it('menuliskan seluruh state ke query string', () => {
    const url = buildShareUrl({
      value: '1010',
      base: 2,
      settings: settings({ twoComplement: true, bitWidth: 16, groupDigits: false }),
    });
    const params = new URL(url).searchParams;

    expect(params.get('v')).toBe('1010');
    expect(params.get('b')).toBe('2');
    expect(params.get('w')).toBe('16');
    expect(params.get('tc')).toBe('1');
    expect(params.get('g')).toBe('0');
  });

  it('round-trip dengan readShareState', () => {
    const state = {
      value: '-42',
      base: 10 as const,
      settings: settings({ twoComplement: true, bitWidth: 64 }),
    };

    window.history.replaceState(null, '', buildShareUrl(state));
    const parsed = readShareState();

    expect(parsed.value).toBe('-42');
    expect(parsed.base).toBe(10);
    expect(parsed.settings).toEqual(state.settings);
  });

  it('menghilangkan nilai kosong dari URL', () => {
    const url = buildShareUrl({ value: '', base: 10, settings: settings() });

    expect(new URL(url).searchParams.has('v')).toBe(false);
  });
});
