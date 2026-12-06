import { BASES } from '../types';
import type { Base, BitWidth, ConversionResult, Settings } from '../types';

/** Batas praktis agar input hasil paste yang sangat besar tidak membekukan UI. */
export const MAX_INPUT_LENGTH = 10_000;

/** Jumlah baris maksimum pada tampilan langkah-langkah konversi. */
export const MAX_STEP_ITEMS = 12;

const HEX_DIGITS = '0123456789ABCDEF';

const VALID_PATTERN: Record<Base, RegExp> = {
  2: /^[01]+$/,
  8: /^[0-7]+$/,
  10: /^[0-9]+$/,
  16: /^[0-9a-f]+$/i,
};

/**
 * Cek apakah `value` adalah bilangan valid untuk `base`.
 * Tanda minus di awal diizinkan. String kosong / hanya "-" bukan bilangan valid.
 */
export const isValidNumberForBase = (value: string, base: Base): boolean => {
  const digits = value.startsWith('-') ? value.slice(1) : value;
  if (digits === '') return false;
  return VALID_PATTERN[base].test(digits);
};

/**
 * Bersihkan input pengguna: buang karakter yang tidak valid untuk basis aktif,
 * pertahankan tanda minus di awal, dan normalisasi heksadesimal ke huruf besar.
 * Spasi, titik, dan garis bawah (pemisah digit) otomatis dibuang.
 */
export const sanitizeForBase = (value: string, base: Base): string => {
  const isNegative = value.trimStart().startsWith('-');
  const allowedDigits = HEX_DIGITS.slice(0, base);

  const digits = Array.from(value.toUpperCase())
    .filter((char) => allowedDigits.includes(char))
    .join('');

  // Pertahankan "-" saja agar pengguna masih bisa mengetik bilangan negatif.
  if (isNegative && digits === '') return '-';
  return isNegative ? `-${digits}` : digits;
};

/** Format BigInt ke string pada basis tujuan (huruf besar untuk heksadesimal). */
export const formatInBase = (value: bigint, base: Base): string => {
  return value.toString(base).toUpperCase();
};

/** Rentang nilai yang bisa diwakili two's complement pada lebar bit tertentu. */
export const twoComplementRange = (width: BitWidth): { min: bigint; max: bigint } => {
  const half = 1n << BigInt(width - 1);
  return { min: -half, max: half - 1n };
};

/**
 * Tampilkan nilai sebagai pola bit W-bit two's complement.
 * Contoh: -5 pada 8-bit menghasilkan "11111011".
 */
export const formatPattern = (value: bigint, base: Base, width: BitWidth): string => {
  const modulus = 1n << BigInt(width);
  const unsigned = value < 0n ? modulus + value : value;
  const digits = unsigned.toString(base).toUpperCase();

  const targetLength = base === 2 ? width : base === 16 ? width / 4 : Math.ceil(width / 3);
  return digits.padStart(targetLength, '0');
};

/** Format nilai sesuai mode tampilan yang aktif. */
export const formatForBase = (value: bigint, base: Base, settings: Settings): string => {
  // Desimal selalu ditampilkan sebagai nilai bertanda agar mudah dibaca manusia.
  if (base === 10) return value.toString(10);
  if (settings.twoComplement) return formatPattern(value, base, settings.bitWidth);
  return formatInBase(value, base);
};

/** Kelompokkan digit agar mudah dibaca: biner/hex per 4, oktal per 3, desimal per 3. */
export const groupDigits = (value: string, base: Base): string => {
  const isNegative = value.startsWith('-');
  const body = isNegative ? value.slice(1) : value;
  const groupSize = base === 2 ? 4 : base === 16 ? 4 : 3;
  const separator = base === 10 ? '.' : ' ';

  const groups: string[] = [];
  for (let end = body.length; end > 0; end -= groupSize) {
    groups.unshift(body.slice(Math.max(0, end - groupSize), end));
  }

  return `${isNegative ? '-' : ''}${groups.join(separator)}`;
};

export type ConversionOutcome =
  | { status: 'empty' }
  | { status: 'error'; message: string }
  | { status: 'ok'; value: bigint; result: ConversionResult };

/** Konversi input dari basis apa pun ke seluruh basis yang didukung. */
export const convert = (input: string, base: Base, settings: Settings): ConversionOutcome => {
  if (input === '' || input === '-') return { status: 'empty' };

  if (input.length > MAX_INPUT_LENGTH) {
    return {
      status: 'error',
      message: `Input terlalu panjang. Maksimal ${MAX_INPUT_LENGTH.toLocaleString('id-ID')} digit.`,
    };
  }

  if (!isValidNumberForBase(input, base)) {
    return {
      status: 'error',
      message: `Input '${input}' tidak valid untuk basis ${base}.`,
    };
  }

  const isNegative = input.startsWith('-');
  const digits = isNegative ? input.slice(1) : input;

  let value: bigint;
  try {
    value = base === 10 ? BigInt(digits) : BigInt(`0${base === 2 ? 'b' : base === 8 ? 'o' : 'x'}${digits}`);
  } catch {
    return { status: 'error', message: 'Input tidak dapat dikonversi.' };
  }

  if (isNegative) value = -value;

  if (settings.twoComplement) {
    const width = settings.bitWidth;

    if (base === 10) {
      const { min, max } = twoComplementRange(width);
      if (value < min || value > max) {
        return {
          status: 'error',
          message: `Nilai harus dalam rentang ${min} sampai ${max} untuk two's complement ${width}-bit.`,
        };
      }
    } else {
      if (isNegative) {
        return {
          status: 'error',
          message: 'Pola bit tidak memakai tanda minus. Hapus tanda "-" atau gunakan basis Desimal.',
        };
      }

      // Input non-desimal diperlakukan sebagai pola bit W-bit.
      const modulus = 1n << BigInt(width);
      const half = modulus >> 1n;
      let masked = value % modulus;
      if (masked < 0n) masked += modulus;
      value = masked >= half ? masked - modulus : masked;
    }
  }

  const result = {} as ConversionResult;
  for (const targetBase of BASES) {
    result[targetBase] = formatForBase(value, targetBase, settings);
  }

  return { status: 'ok', value, result };
};

export interface PositionalTerm {
  digit: string;
  digitValue: number;
  position: number;
  termValue: bigint;
}

export interface PositionalSteps {
  terms: PositionalTerm[];
  omitted: number;
  decimal: bigint;
  negative: boolean;
}

/** Langkah ekspansi posisional (mis. 101101₂ = 1×2⁵ + 0×2⁴ + ...). */
export const buildPositionalSteps = (value: bigint, base: Base): PositionalSteps => {
  const negative = value < 0n;
  const digits = (negative ? -value : value).toString(base).toUpperCase();
  const baseBig = BigInt(base);

  const terms = digits
    .split('')
    .slice(0, MAX_STEP_ITEMS)
    .map((digit, index) => {
      const position = digits.length - 1 - index;
      const digitValue = parseInt(digit, 16);
      return {
        digit,
        digitValue,
        position,
        termValue: BigInt(digitValue) * baseBig ** BigInt(position),
      };
    });

  return {
    terms,
    omitted: Math.max(0, digits.length - terms.length),
    decimal: negative ? -value : value,
    negative,
  };
};

export interface DivisionRow {
  dividend: bigint;
  quotient: bigint;
  remainder: number;
  digit: string;
}

export interface DivisionSteps {
  rows: DivisionRow[];
  digits: string;
  omitted: number;
}

/** Langkah pembagian berulang dari nilai absolut menuju basis target. */
export const buildDivisionSteps = (value: bigint, targetBase: Base): DivisionSteps => {
  let current = value < 0n ? -value : value;
  const divisor = BigInt(targetBase);
  const rows: DivisionRow[] = [];

  if (current === 0n) {
    rows.push({ dividend: 0n, quotient: 0n, remainder: 0, digit: '0' });
  }

  while (current > 0n && rows.length < MAX_STEP_ITEMS) {
    const remainder = Number(current % divisor);
    const quotient = current / divisor;
    rows.push({
      dividend: current,
      quotient,
      remainder,
      digit: HEX_DIGITS[remainder],
    });
    current = quotient;
  }

  const digits = (value < 0n ? -value : value).toString(targetBase).toUpperCase();

  return {
    rows,
    digits,
    omitted: Math.max(0, digits.length - rows.length),
  };
};
