import {
  BASE_ALLOWED_DIGITS,
  BASE_LABEL,
  BASE_PLACEHOLDER,
  BASES,
  BIT_WIDTHS,
} from '../types';
import type { Base, BitWidth } from '../types';
import { twoComplementRange } from '../utils/conversion';

interface NumberInputProps {
  inputValue: string;
  inputBase: Base;
  twoComplement: boolean;
  bitWidth: BitWidth;
  onInputChange: (value: string) => void;
  onBaseChange: (base: Base) => void;
  onTwoComplementChange: (enabled: boolean) => void;
  onBitWidthChange: (width: BitWidth) => void;
  error: string | null;
}

const NumberInput = ({
  inputValue,
  inputBase,
  twoComplement,
  bitWidth,
  onInputChange,
  onBaseChange,
  onTwoComplementChange,
  onBitWidthChange,
  error,
}: NumberInputProps) => {
  const range = twoComplementRange(bitWidth);

  return (
    <section className="w-full space-y-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:shadow-2xl">
      <div>
        <label
          htmlFor="numberInput"
          className="mb-1 block text-sm font-medium text-sky-700 dark:text-sky-400"
        >
          Masukkan Bilangan{' '}
          <span className="font-normal text-slate-500 dark:text-slate-400">
            ({BASE_LABEL[inputBase]})
          </span>
        </label>
        <input
          type="text"
          id="numberInput"
          value={inputValue}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder={`Contoh: ${BASE_PLACEHOLDER[inputBase]}`}
          inputMode={inputBase === 16 ? 'text' : 'numeric'}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'input-help input-error' : 'input-help'}
          className={`w-full rounded-lg border px-4 py-3 text-lg text-slate-900 outline-none transition-shadow duration-150 ease-in-out placeholder-slate-400 focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:text-slate-100 dark:placeholder-slate-500 dark:focus:ring-offset-slate-800 ${
            error
              ? 'border-red-500 bg-red-50 focus:ring-red-500 dark:border-red-500 dark:bg-slate-700'
              : 'border-slate-300 bg-slate-50 focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-700'
          }`}
        />
        <p id="input-help" className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Digit yang diizinkan: {BASE_ALLOWED_DIGITS[inputBase]}. Gunakan tanda minus (-) untuk
          bilangan negatif; spasi atau titik sebagai pemisah akan diabaikan.
        </p>
        {error && (
          <p id="input-error" role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>

      <fieldset>
        <legend className="mb-2 block text-sm font-medium text-sky-700 dark:text-sky-400">
          Basis Bilangan Input:
        </legend>
        <div className="grid grid-cols-2 gap-3">
          {BASES.map((base) => {
            const isActive = inputBase === base;
            return (
              <button
                key={base}
                type="button"
                onClick={() => onBaseChange(base)}
                aria-pressed={isActive}
                className={`whitespace-nowrap rounded-lg px-2 py-3 text-sm font-medium transition-all duration-150 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-800 ${
                  isActive
                    ? 'bg-sky-700 text-white shadow-md hover:bg-sky-800 focus-visible:ring-sky-500'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 focus-visible:ring-sky-400 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                }`}
              >
                {BASE_LABEL[base]} ({base})
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-700">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Two&apos;s complement
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tampilkan bilangan sebagai pola bit bertanda pada lebar tertentu.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={twoComplement}
            aria-label="Aktifkan two's complement"
            onClick={() => onTwoComplementChange(!twoComplement)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-800 ${
              twoComplement ? 'bg-sky-500' : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                twoComplement ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {twoComplement && (
          <div className="space-y-3">
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                Lebar bit
              </p>
              <div className="grid grid-cols-4 gap-2">
                {BIT_WIDTHS.map((width) => (
                  <button
                    key={width}
                    type="button"
                    onClick={() => onBitWidthChange(width)}
                    aria-pressed={bitWidth === width}
                    className={`rounded-md px-2 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      bitWidth === width
                        ? 'bg-sky-700 text-white hover:bg-sky-800'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                    }`}
                  >
                    {width}-bit
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Rentang desimal: <span className="font-mono">{range.min.toString()}</span> sampai{' '}
              <span className="font-mono">{range.max.toString()}</span>. Input non-desimal dibaca
              sebagai pola bit {bitWidth}-bit.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default NumberInput;
