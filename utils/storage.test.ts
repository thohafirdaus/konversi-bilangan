import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../types';
import type { Base, HistoryEntry, Settings } from '../types';
import {
  addHistoryEntry,
  createHistoryEntry,
  loadHistory,
  saveHistory,
} from './storage';

const settings = (overrides: Partial<Settings> = {}): Settings => ({
  ...DEFAULT_SETTINGS,
  ...overrides,
});

const entry = (value: string, base: Base = 10, overrides: Partial<Settings> = {}) =>
  createHistoryEntry({ value, base, settings: settings(overrides) });

describe('createHistoryEntry', () => {
  it('membuat entri lengkap dengan status bukan favorit', () => {
    const item = entry('101', 2);

    expect(item.value).toBe('101');
    expect(item.base).toBe(2);
    expect(item.favorite).toBe(false);
    expect(item.twoComplement).toBe(false);
    expect(item.bitWidth).toBe(8);
    expect(item.id.length).toBeGreaterThan(0);
    expect(item.createdAt).toBeTypeOf('number');
  });
});

describe('addHistoryEntry', () => {
  it('menaruh entri terbaru di urutan pertama', () => {
    let entries = addHistoryEntry([], entry('10'));
    entries = addHistoryEntry(entries, entry('20'));

    expect(entries.map((item) => item.value)).toEqual(['20', '10']);
  });

  it('menggabungkan duplikat dan mempertahankan favorit', () => {
    const first = { ...entry('101', 2), favorite: true };
    const duplicate = entry('101', 2);

    const entries = addHistoryEntry([first], duplicate);

    expect(entries).toHaveLength(1);
    expect(entries[0].id).toBe(duplicate.id);
    expect(entries[0].favorite).toBe(true);
  });

  it('tidak menggabungkan entri dengan mode tampilan berbeda', () => {
    const standard = entry('101', 2);
    const twosComplement = entry('101', 2, { twoComplement: true });

    const entries = addHistoryEntry(
      addHistoryEntry([], standard),
      twosComplement,
    );

    expect(entries).toHaveLength(2);
  });

  it('membatasi jumlah riwayat menjadi 40 entri', () => {
    let entries: HistoryEntry[] = [];
    for (let index = 0; index < 45; index += 1) {
      entries = addHistoryEntry(entries, entry(String(index)));
    }

    expect(entries).toHaveLength(40);
    expect(entries[0].value).toBe('44');
    expect(entries.at(-1)?.value).toBe('5');
  });
});

describe('penyimpanan localStorage', () => {
  it('menyimpan dan memuat kembali riwayat', () => {
    const entries = [entry('FF', 16), { ...entry('42'), favorite: true }];

    saveHistory(entries);
    const loaded = loadHistory();

    expect(loaded).toHaveLength(2);
    expect(loaded[0].value).toBe('FF');
    expect(loaded[1].favorite).toBe(true);
  });

  it('mengembalikan array kosong untuk data rusak', () => {
    window.localStorage.setItem('konversi:history:v1', '{bukan json');
    expect(loadHistory()).toEqual([]);
  });

  it('menyaring entri dengan bentuk tidak valid', () => {
    const valid = entry('42');
    window.localStorage.setItem(
      'konversi:history:v1',
      JSON.stringify([valid, { value: 'x' }, null, 'string']),
    );

    const loaded = loadHistory();

    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe(valid.id);
  });
});
