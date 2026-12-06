import { useMemo, useState } from 'react';
import { BASE_LABEL } from '../types';
import type { Base, Settings } from '../types';
import {
  buildDivisionSteps,
  buildPositionalSteps,
  groupDigits,
} from '../utils/conversion';
import type { ConversionOutcome } from '../utils/conversion';

interface ConversionStepsProps {
  outcome: ConversionOutcome;
  inputBase: Base;
  settings: Settings;
}

const TARGET_BASES: readonly Base[] = [2, 8, 16];

const ConversionSteps = ({ outcome, inputBase, settings }: ConversionStepsProps) => {
  const [open, setOpen] = useState(false);
  const [targetBase, setTargetBase] = useState<Base>(2);

  const steps = useMemo(() => {
    if (!open || outcome.status !== 'ok') return null;

    return {
      positional:
        inputBase !== 10 ? buildPositionalSteps(outcome.value, inputBase) : null,
      division: buildDivisionSteps(outcome.value, targetBase),
    };
  }, [open, outcome, inputBase, targetBase]);

  return (
    <section className="w-full rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:shadow-2xl">
      <details
        open={open}
        onToggle={(event) => setOpen(event.currentTarget.open)}
        className="group"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">
          <div>
            <h2 className="text-xl font-semibold text-sky-700 dark:text-sky-400">
              Langkah Konversi
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Lihat proses perhitungan di balik hasil.
            </p>
          </div>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180 dark:text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </summary>

        <div className="space-y-5 border-t border-slate-200 p-4 sm:p-6 dark:border-slate-700">
          {outcome.status !== 'ok' || !steps ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Masukkan bilangan yang valid untuk melihat langkah-langkahnya.
            </p>
          ) : (
            <>
              {settings.twoComplement && (
                <div className="rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-800 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200">
                  <p>
                    Two&apos;s complement {settings.bitWidth}-bit aktif. Langkah di bawah memakai
                    nilai matematis; hasil di atas ditampilkan sebagai pola bit.
                  </p>
                  {outcome.value < 0n && (
                    <p className="mt-1 font-mono">
                      Pola {settings.groupDigits ? groupDigits(outcome.result[2], 2) : outcome.result[2]} ={' '}
                      {((1n << BigInt(settings.bitWidth)) + outcome.value).toString()} − 2
                      <sup>{settings.bitWidth}</sup> = {outcome.value.toString()}
                    </p>
                  )}
                </div>
              )}

              {steps.positional && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {settings.twoComplement
                      ? 'Nilai matematis ke desimal'
                      : `${BASE_LABEL[inputBase]} ke desimal`}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Setiap digit dikalikan pangkat basisnya, lalu dijumlahkan.
                  </p>
                  <div className="mt-2 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          <th className="py-1.5 pr-3 font-medium">Digit</th>
                          <th className="py-1.5 pr-3 font-medium">Posisi</th>
                          <th className="py-1.5 font-medium">Nilai</th>
                        </tr>
                      </thead>
                      <tbody className="font-mono text-slate-700 dark:text-slate-300">
                        {steps.positional.terms.map((term) => (
                          <tr
                            key={term.position}
                            className="border-t border-slate-100 dark:border-slate-700"
                          >
                            <td className="py-1.5 pr-3">{term.digit}</td>
                            <td className="py-1.5 pr-3">{term.position}</td>
                            <td className="py-1.5">
                              {term.digitValue} × {inputBase}
                              <sup>{term.position}</sup> = {term.termValue.toString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-slate-200 font-semibold text-slate-800 dark:border-slate-600 dark:text-slate-100">
                          <td className="py-1.5" colSpan={2}>
                            Total
                          </td>
                          <td className="py-1.5 font-mono">
                            {steps.positional.negative ? '-' : ''}
                            {steps.positional.decimal.toString()}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  {steps.positional.omitted > 0 && (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {steps.positional.omitted} digit lainnya tidak ditampilkan.
                    </p>
                  )}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Desimal ke basis lain
                  </h3>
                  <div className="flex gap-1" role="tablist" aria-label="Basis tujuan langkah">
                    {TARGET_BASES.map((base) => (
                      <button
                        key={base}
                        type="button"
                        role="tab"
                        aria-selected={targetBase === base}
                        onClick={() => setTargetBase(base)}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                          targetBase === base
                            ? 'bg-sky-700 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
                        }`}
                      >
                        {BASE_LABEL[base]} ({base})
                      </button>
                    ))}
                  </div>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Bagi berulang dengan {targetBase}, lalu baca sisa dari bawah ke atas.
                </p>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        <th className="py-1.5 pr-3 font-medium">Pembagian</th>
                        <th className="py-1.5 pr-3 font-medium">Hasil</th>
                        <th className="py-1.5 font-medium">Sisa</th>
                      </tr>
                    </thead>
                    <tbody className="font-mono text-slate-700 dark:text-slate-300">
                      {steps.division.rows.map((row, index) => (
                        <tr
                          key={`${row.dividend}-${index}`}
                          className="border-t border-slate-100 dark:border-slate-700"
                        >
                          <td className="py-1.5 pr-3">
                            {row.dividend.toString()} ÷ {targetBase}
                          </td>
                          <td className="py-1.5 pr-3">{row.quotient.toString()}</td>
                          <td className="py-1.5">
                            {row.remainder} ({row.digit})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                  {outcome.value < 0n ? 'Nilai absolut' : 'Hasil'}:{' '}
                  <span className="font-mono font-semibold">
                    {settings.groupDigits
                      ? groupDigits(steps.division.digits, targetBase)
                      : steps.division.digits}
                  </span>
                  {outcome.value < 0n && (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {' '}
                      (tanda minus diterapkan pada hasil akhir)
                    </span>
                  )}
                </p>
                {steps.division.omitted > 0 && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Menampilkan {steps.division.rows.length} langkah pertama dari{' '}
                    {steps.division.digits.length}; hasil akhir di atas tetap lengkap.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </details>
    </section>
  );
};

export default ConversionSteps;
