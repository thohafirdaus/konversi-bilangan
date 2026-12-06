import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { BASES, BIT_WIDTHS, DEFAULT_SETTINGS } from '../types';
import type { Base, Settings } from '../types';
import {
  MAX_INPUT_LENGTH,
  MAX_STEP_ITEMS,
  buildDivisionSteps,
  buildPositionalSteps,
  convert,
  formatForBase,
  formatInBase,
  groupDigits,
  sanitizeForBase,
  twoComplementRange,
} from './conversion';

const settings = (overrides: Partial<Settings> = {}): Settings => ({
  ...DEFAULT_SETTINGS,
  ...overrides,
});

const patternSettings = (bitWidth: Settings['bitWidth']): Settings =>
  settings({ twoComplement: true, bitWidth });

describe('convert', () => {
  it('mengonversi biner ke seluruh basis', () => {
    const outcome = convert('101101', 2, settings());

    expect(outcome.status).toBe('ok');
    if (outcome.status !== 'ok') return;

    expect(outcome.value).toBe(45n);
    expect(outcome.result).toEqual({
      2: '101101',
      8: '55',
      10: '45',
      16: '2D',
    });
  });

  it('mendukung angka negatif dan huruf hex kecil', () => {
    const outcome = convert('-ff', 16, settings());

    expect(outcome.status).toBe('ok');
    if (outcome.status !== 'ok') return;

    expect(outcome.value).toBe(-255n);
    expect(outcome.result[2]).toBe('-11111111');
    expect(outcome.result[10]).toBe('-255');
  });

  it('mempertahankan presisi di atas Number.MAX_SAFE_INTEGER', () => {
    const outcome = convert('9007199254740993', 10, settings());

    expect(outcome.status).toBe('ok');
    if (outcome.status !== 'ok') return;

    expect(outcome.value).toBe(9007199254740993n);
    expect(outcome.result[16]).toBe('20000000000001');
  });

  it('memperlakukan input kosong sebagai state kosong', () => {
    expect(convert('', 2, settings())).toEqual({ status: 'empty' });
    expect(convert('-', 10, settings())).toEqual({ status: 'empty' });
  });

  it('menolak karakter yang tidak valid untuk basis', () => {
    const outcome = convert('102', 2, settings());

    expect(outcome.status).toBe('error');
    if (outcome.status === 'error') expect(outcome.message).toMatch(/tidak valid/);
  });

  it('menolak input yang melebihi batas panjang', () => {
    const outcome = convert('1'.repeat(MAX_INPUT_LENGTH + 1), 2, settings());

    expect(outcome.status).toBe('error');
    if (outcome.status === 'error') expect(outcome.message).toMatch(/terlalu panjang/);
  });
});

describe('two’s complement', () => {
  it('menampilkan pola 8-bit yang benar', () => {
    const outcome = convert('-5', 10, patternSettings(8));

    expect(outcome.status).toBe('ok');
    if (outcome.status !== 'ok') return;

    expect(outcome.value).toBe(-5n);
    expect(outcome.result).toEqual({
      2: '11111011',
      8: '373',
      10: '-5',
      16: 'FB',
    });
  });

  it('memvalidasi rentang nilai desimal', () => {
    expect(convert('128', 10, patternSettings(8)).status).toBe('error');
    expect(convert('-129', 10, patternSettings(8)).status).toBe('error');
    expect(convert('127', 10, patternSettings(8)).status).toBe('ok');
    expect(convert('-128', 10, patternSettings(8)).status).toBe('ok');
  });

  it('membaca input non-desimal sebagai pola bit', () => {
    const minusOne = convert('FF', 16, patternSettings(8));
    expect(minusOne.status).toBe('ok');
    if (minusOne.status === 'ok') expect(minusOne.value).toBe(-1n);

    const masked = convert('1FF', 16, patternSettings(8));
    expect(masked.status).toBe('ok');
    if (masked.status === 'ok') expect(masked.value).toBe(-1n);
  });

  it('menolak tanda minus pada mode pola bit', () => {
    const outcome = convert('-FF', 16, patternSettings(8));

    expect(outcome.status).toBe('error');
    if (outcome.status === 'error') expect(outcome.message).toMatch(/tanda minus/);
  });

  it('menghitung rentang untuk setiap lebar bit', () => {
    expect(twoComplementRange(8)).toEqual({ min: -128n, max: 127n });
    expect(twoComplementRange(64)).toEqual({
      min: -(2n ** 63n),
      max: 2n ** 63n - 1n,
    });
  });
});

describe('sanitizeForBase', () => {
  it('membuang pemisah dan karakter yang tidak valid', () => {
    expect(sanitizeForBase('10 1010', 2)).toBe('101010');
    expect(sanitizeForBase('1.000', 10)).toBe('1000');
    expect(sanitizeForBase('ff-2A', 16)).toBe('FF2A');
    expect(sanitizeForBase('2099', 2)).toBe('0');
  });

  it('mempertahankan tanda minus dan input minus saja', () => {
    expect(sanitizeForBase('-101', 2)).toBe('-101');
    expect(sanitizeForBase('-', 10)).toBe('-');
    expect(sanitizeForBase('- 101', 2)).toBe('-101');
  });

  it('menormalkan heksadesimal ke huruf besar', () => {
    expect(sanitizeForBase('deadbeef', 16)).toBe('DEADBEEF');
  });
});

describe('groupDigits', () => {
  it('mengelompokkan sesuai basis', () => {
    expect(groupDigits('11111111', 2)).toBe('1111 1111');
    expect(groupDigits('000377', 8)).toBe('000 377');
    expect(groupDigits('FFD6', 16)).toBe('FFD6');
    expect(groupDigits('65535', 10)).toBe('65.535');
    expect(groupDigits('-101010', 2)).toBe('-10 1010');
  });
});

describe('langkah konversi', () => {
  it('membangun ekspansi posisional', () => {
    const steps = buildPositionalSteps(45n, 2);

    expect(steps.decimal).toBe(45n);
    expect(steps.omitted).toBe(0);
    expect(steps.terms[0]).toEqual({
      digit: '1',
      digitValue: 1,
      position: 5,
      termValue: 32n,
    });
    expect(steps.terms.at(-1)?.termValue).toBe(1n);
  });

  it('membangun pembagian berulang', () => {
    const steps = buildDivisionSteps(45n, 2);

    expect(steps.digits).toBe('101101');
    expect(steps.omitted).toBe(0);
    expect(steps.rows[0]).toEqual({
      dividend: 45n,
      quotient: 22n,
      remainder: 1,
      digit: '1',
    });
  });

  it('menangani nol dan bilangan negatif', () => {
    expect(buildDivisionSteps(0n, 2).digits).toBe('0');
    expect(buildDivisionSteps(-45n, 2).digits).toBe('101101');
    expect(buildPositionalSteps(-45n, 10).decimal).toBe(45n);
  });

  it('membatasi jumlah baris untuk angka besar', () => {
    const large = 2n ** 100n - 1n;
    const positional = buildPositionalSteps(large, 2);
    const division = buildDivisionSteps(large, 2);

    expect(positional.terms).toHaveLength(MAX_STEP_ITEMS);
    expect(positional.omitted).toBe(88);
    expect(division.rows).toHaveLength(MAX_STEP_ITEMS);
    expect(division.omitted).toBe(88);
  });
});

describe('properti konversi', () => {
  it('round-trip semua basis untuk bilangan bulat acak', () => {
    fc.assert(
      fc.property(fc.bigInt({ min: -(2n ** 200n), max: 2n ** 200n }), (value) => {
        for (const base of BASES) {
          const formatted = formatInBase(value, base);
          const outcome = convert(formatted, base, settings());

          expect(outcome.status).toBe('ok');
          if (outcome.status === 'ok') expect(outcome.value).toBe(value);
        }
      }),
      { numRuns: 150 },
    );
  });

  it('round-trip pola two’s complement untuk setiap lebar bit dan basis', () => {
    for (const width of BIT_WIDTHS) {
      const { min, max } = twoComplementRange(width);
      const pattern = patternSettings(width);

      fc.assert(
        fc.property(fc.bigInt({ min, max }), (value) => {
          for (const base of [2, 8, 16] as const satisfies readonly Base[]) {
            const formatted = formatForBase(value, base, pattern);
            const outcome = convert(formatted, base, pattern);

            expect(outcome.status).toBe('ok');
            if (outcome.status === 'ok') expect(outcome.value).toBe(value);
          }
        }),
        { numRuns: 80 },
      );
    }
  });

  it('pemisah digit tidak mengubah nilai', () => {
    fc.assert(
      fc.property(fc.bigInt({ min: -(2n ** 120n), max: 2n ** 120n }), (value) => {
        for (const base of BASES) {
          const formatted = formatForBase(value, base, settings());
          const grouped = groupDigits(formatted, base);
          const sanitized = sanitizeForBase(grouped, base);
          const outcome = convert(sanitized, base, settings());

          expect(outcome.status).toBe('ok');
          if (outcome.status === 'ok') expect(outcome.value).toBe(value);
        }
      }),
      { numRuns: 120 },
    );
  });
});
