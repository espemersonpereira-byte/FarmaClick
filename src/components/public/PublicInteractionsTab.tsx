import React, { useState, useMemo } from 'react';
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  OctagonAlert,
  ArrowLeftRight,
  RotateCcw,
  X,
  Info,
} from 'lucide-react';
import { Medication, formatMedicationTitleCase } from '../../data/medications';
import { evaluateSimplePatientInteraction } from '../../data/patientGuidance';
import { PastelIconBox, InteractionsDuoIcon } from '../ColoredIcons';

interface PublicInteractionsTabProps {
  medications: Medication[];
}

const QUICK_PAIRS = [
  { a: 'Ibuprofeno', b: 'Losartana' },
  { a: 'Omeprazol', b: 'Clopidogrel' },
  { a: 'Dipirona', b: 'Losartana' },
  { a: 'Clonazepam', b: 'Tramadol' },
];

export const PublicInteractionsTab: React.FC<PublicInteractionsTabProps> = ({
  medications,
}) => {
  const [drugA, setDrugA] = useState('');
  const [drugB, setDrugB] = useState('');
  const [focusedField, setFocusedField] = useState<'a' | 'b' | null>(null);

  const suggestions = useMemo(() => {
    const query = (focusedField === 'a' ? drugA : focusedField === 'b' ? drugB : '').trim().toLowerCase();
    if (!query || query.length < 2) return [];
    const seen = new Set<string>();
    const results: string[] = [];
    for (const m of medications) {
      if (
        m.name.toLowerCase().includes(query) ||
        (m.activePrinciple && m.activePrinciple.toLowerCase().includes(query))
      ) {
        const label = formatMedicationTitleCase(m.name);
        const key = label.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          results.push(label);
        }
      }
      if (results.length >= 6) break;
    }
    return results;
  }, [medications, drugA, drugB, focusedField]);

  const result = useMemo(() => {
    if (!drugA.trim() || !drugB.trim()) return null;
    return evaluateSimplePatientInteraction(drugA.trim(), drugB.trim());
  }, [drugA, drugB]);

  return (
    <div className="space-y-5 pb-20 max-w-3xl mx-auto">
      <div className="flex items-center gap-3.5">
        <PastelIconBox tone="orange" size="md">
          <InteractionsDuoIcon className="w-7 h-7" />
        </PastelIconBox>
        <div className="space-y-0.5 min-w-0">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Interações
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Escolha dois remédios para ver se podem ser tomados juntos.
          </p>
        </div>
      </div>

      {/* Two-Medication Input Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
        {/* Field 1 */}
        <div className="relative space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            1º Remédio
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={drugA}
              onFocus={() => setFocusedField('a')}
              onBlur={() => setTimeout(() => setFocusedField((curr) => (curr === 'a' ? null : curr)), 160)}
              onChange={(e) => setDrugA(e.target.value)}
              placeholder="Ex: Losartana"
              className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 py-3.5 pl-10 pr-10 text-sm sm:text-base leading-normal text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            />
            {drugA && (
              <button
                type="button"
                onClick={() => setDrugA('')}
                aria-label="Limpar primeiro remédio"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {focusedField === 'a' && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-20 max-h-56 overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg divide-y divide-slate-100 dark:divide-slate-800">
              {suggestions.map((name) => (
                <button
                  key={name}
                  type="button"
                  onMouseDown={() => {
                    setDrugA(name);
                    setFocusedField(null);
                  }}
                  className="w-full px-4 py-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Visual Connector */}
        <div className="flex items-center justify-center">
          <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400">
            <ArrowLeftRight className="w-4 h-4" />
          </div>
        </div>

        {/* Field 2 */}
        <div className="relative space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            2º Remédio
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={drugB}
              onFocus={() => setFocusedField('b')}
              onBlur={() => setTimeout(() => setFocusedField((curr) => (curr === 'b' ? null : curr)), 160)}
              onChange={(e) => setDrugB(e.target.value)}
              placeholder="Ex: Ibuprofeno"
              className="w-full rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 py-3.5 pl-10 pr-10 text-sm sm:text-base leading-normal text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            />
            {drugB && (
              <button
                type="button"
                onClick={() => setDrugB('')}
                aria-label="Limpar segundo remédio"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          {focusedField === 'b' && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 z-20 max-h-56 overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg divide-y divide-slate-100 dark:divide-slate-800">
              {suggestions.map((name) => (
                <button
                  key={name}
                  type="button"
                  onMouseDown={() => {
                    setDrugB(name);
                    setFocusedField(null);
                  }}
                  className="w-full px-4 py-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>

        {(drugA || drugB) && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                setDrugA('');
                setDrugB('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar campos</span>
            </button>
          </div>
        )}
      </div>

      {/* Semaphore Result */}
      {result ? (
        <div
          className={`rounded-2xl border p-5 sm:p-6 shadow-xs space-y-4 ${
            result.level === 'pode'
              ? 'bg-emerald-50 dark:bg-emerald-950/45 border-emerald-200 dark:border-emerald-900'
              : result.level === 'cuidado'
                ? 'bg-amber-50 dark:bg-amber-950/45 border-amber-200 dark:border-amber-900'
                : 'bg-red-50 dark:bg-red-950/45 border-red-200 dark:border-red-900'
          }`}
        >
          {/* Semaphore Lights + Label */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {result.level === 'pode' && (
                <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              {result.level === 'cuidado' && (
                <AlertTriangle className="w-7 h-7 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
              {result.level === 'evite' && (
                <OctagonAlert className="w-7 h-7 text-red-600 dark:text-red-400 shrink-0" />
              )}
              <span
                className={`inline-flex items-center rounded-full px-3.5 py-1 text-sm font-bold ${
                  result.level === 'pode'
                    ? 'bg-emerald-600 text-white'
                    : result.level === 'cuidado'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-red-600 text-white'
                }`}
              >
                {result.badgeLabel}
              </span>
            </div>

            {/* Visual 3-Dot Traffic Light Indicator */}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 px-3 py-1.5 border border-slate-200/80 dark:border-slate-700">
              <span
                className={`w-3 h-3 rounded-full ${
                  result.level === 'pode' ? 'bg-emerald-500 ring-2 ring-emerald-300' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
              <span
                className={`w-3 h-3 rounded-full ${
                  result.level === 'cuidado' ? 'bg-amber-400 ring-2 ring-amber-200' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
              <span
                className={`w-3 h-3 rounded-full ${
                  result.level === 'evite' ? 'bg-red-600 ring-2 ring-red-300' : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {result.headline}
            </h2>
            <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
              {result.explanation}
            </p>
          </div>

          <div className="rounded-xl bg-white/85 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800 p-3.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white">Orientação: </strong>
            {result.practicalTip}
          </div>
        </div>
      ) : (
        /* Quick Examples */
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            Exemplos rápidos para testar
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PAIRS.map((pair, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setDrugA(pair.a);
                  setDrugB(pair.b);
                }}
                className="rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition shadow-xs"
              >
                {pair.a} + {pair.b}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Educational Disclaimer */}
      <div className="rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Esta consulta é educativa e ajuda a identificar combinações comuns que exigem cuidado. Nunca suspenda nem comece um remédio sem falar com seu médico ou farmacêutico.
        </p>
      </div>
    </div>
  );
};
