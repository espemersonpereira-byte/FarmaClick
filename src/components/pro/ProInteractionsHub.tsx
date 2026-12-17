import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeftRight,
  ScanLine,
  Search,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import { Medication, InterventionLog, formatMedicationTitleCase } from '../../data/medications';
import { evaluateProfessionalInteraction } from '../../data/professionalModules';
import { InteractionsTab } from '../InteractionsTab';
import { SavedPrescription } from '../PrescriptionsTab';
import { PastelIconBox, InteractionsDuoIcon, OcrScannerIcon } from '../ColoredIcons';

interface ProInteractionsHubProps {
  medications: Medication[];
  onSaveIntervention: (log: InterventionLog) => void;
  onSavePrescription: (prescription: SavedPrescription) => void;
  onViewPrescriptions: () => void;
  userProfile?: {
    name: string;
    profession: string;
    workplace: string;
    registrationNumber: string;
  };
  initialPrescription?: SavedPrescription | null;
  onClearInitialPrescription?: () => void;
  initialView?: 'quick' | 'ocr';
  onClearInitialView?: () => void;
}

const PRO_QUICK_EXAMPLES = [
  { a: 'Losartana', b: 'Espironolactona' },
  { a: 'Varfarina', b: 'Sulfametoxazol + Trimetoprima' },
  { a: 'Omeprazol', b: 'Clopidogrel' },
  { a: 'Ciprofloxacino', b: 'Sulfato Ferroso' },
];

export const ProInteractionsHub: React.FC<ProInteractionsHubProps> = ({
  medications,
  onSaveIntervention,
  onSavePrescription,
  onViewPrescriptions,
  userProfile,
  initialPrescription,
  onClearInitialPrescription,
  initialView,
  onClearInitialView,
}) => {
  const [view, setView] = useState<'quick' | 'ocr'>(
    initialPrescription ? 'ocr' : initialView || 'quick'
  );
  const [drugA, setDrugA] = useState('');
  const [drugB, setDrugB] = useState('');
  const [focusedField, setFocusedField] = useState<'a' | 'b' | null>(null);

  useEffect(() => {
    if (initialPrescription) {
      setView('ocr');
    } else if (initialView) {
      setView(initialView);
      onClearInitialView?.();
    }
  }, [initialPrescription, initialView, onClearInitialView]);

  const suggestions = useMemo(() => {
    const q = (focusedField === 'a' ? drugA : focusedField === 'b' ? drugB : '').trim().toLowerCase();
    if (!q || q.length < 2) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const m of medications) {
      if (
        m.name.toLowerCase().includes(q) ||
        (m.activePrinciple && m.activePrinciple.toLowerCase().includes(q))
      ) {
        const label = formatMedicationTitleCase(m.name);
        const key = label.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          out.push(label);
        }
      }
      if (out.length >= 6) break;
    }
    return out;
  }, [medications, drugA, drugB, focusedField]);

  const quickResult = useMemo(() => {
    if (!drugA.trim() || !drugB.trim()) return null;
    return evaluateProfessionalInteraction(drugA.trim(), drugB.trim());
  }, [drugA, drugB]);

  return (
    <div className="space-y-5 pb-20 max-w-5xl mx-auto">
      {/* Clinical Disclaimer */}
      <div className="rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 px-4 py-3 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm font-medium text-blue-950 dark:text-blue-100 leading-snug">
          Confira sempre a bula oficial, o protocolo institucional e a prescrição médica.
        </p>
      </div>

      {/* Mode Pill Switcher: Quick Pairwise Interaction vs Prescription/OCR Clinical Analysis */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <PastelIconBox tone={view === 'ocr' ? 'purple' : 'orange'} size="sm">
            {view === 'ocr' ? (
              <OcrScannerIcon className="w-6 h-6" />
            ) : (
              <InteractionsDuoIcon className="w-6 h-6" />
            )}
          </PastelIconBox>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Interações e Prescrição
          </h1>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setView('quick')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition ${
              view === 'quick'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Consulta Rápida</span>
          </button>
          <button
            type="button"
            onClick={() => setView('ocr')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition ${
              view === 'ocr'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ScanLine className="w-4 h-4" />
            <span>Prescrição / OCR</span>
          </button>
        </div>
      </div>

      {view === 'quick' ? (
        <div className="space-y-5 max-w-3xl">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Drug A */}
              <div className="relative space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Fármaco A
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={drugA}
                    onFocus={() => setFocusedField('a')}
                    onBlur={() => setTimeout(() => setFocusedField((c) => (c === 'a' ? null : c)), 160)}
                    onChange={(e) => setDrugA(e.target.value)}
                    placeholder="Ex: Losartana"
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-3 pl-10 pr-9 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                  />
                  {drugA && (
                    <button
                      type="button"
                      onClick={() => setDrugA('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {focusedField === 'a' && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 z-20 max-h-56 overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg divide-y divide-slate-100 dark:divide-slate-800">
                    {suggestions.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onMouseDown={() => {
                          setDrugA(name);
                          setFocusedField(null);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Drug B */}
              <div className="relative space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Fármaco B
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={drugB}
                    onFocus={() => setFocusedField('b')}
                    onBlur={() => setTimeout(() => setFocusedField((c) => (c === 'b' ? null : c)), 160)}
                    onChange={(e) => setDrugB(e.target.value)}
                    placeholder="Ex: Espironolactona"
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-3 pl-10 pr-9 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                  />
                  {drugB && (
                    <button
                      type="button"
                      onClick={() => setDrugB('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {focusedField === 'b' && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 z-20 max-h-56 overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg divide-y divide-slate-100 dark:divide-slate-800">
                    {suggestions.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onMouseDown={() => {
                          setDrugB(name);
                          setFocusedField(null);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {(drugA || drugB) && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setDrugA('');
                    setDrugB('');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Limpar
                </button>
              </div>
            )}
          </div>

          {quickResult ? (
            <div
              className={`rounded-2xl border p-5 shadow-xs space-y-4 ${
                quickResult.severity === 'Grave'
                  ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900'
                  : quickResult.severity === 'Moderada'
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900'
                    : quickResult.severity === 'Leve'
                      ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900'
                      : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {drugA} + {drugB}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                    quickResult.severity === 'Grave'
                      ? 'bg-red-600 text-white'
                      : quickResult.severity === 'Moderada'
                        ? 'bg-amber-500 text-slate-950'
                        : quickResult.severity === 'Leve'
                          ? 'bg-sky-600 text-white'
                          : 'bg-emerald-600 text-white'
                  }`}
                >
                  {quickResult.severity === 'Grave' && <ShieldAlert className="w-3.5 h-3.5" />}
                  {quickResult.severity === 'Moderada' && <AlertTriangle className="w-3.5 h-3.5" />}
                  {quickResult.severity === 'Sem interação relevante' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  <span>Gravidade: {quickResult.severity}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Risco Clínico
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{quickResult.risk}</p>
                </div>
                <div className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Efeito Esperado
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{quickResult.effect}</p>
                </div>
                <div className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Mecanismo Farmacológico
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{quickResult.mechanism}</p>
                </div>
                <div className="rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Conduta / Monitorização
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{quickResult.management}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
                Combinações clínicas frequentes
              </p>
              <div className="flex flex-wrap gap-2">
                {PRO_QUICK_EXAMPLES.map((pair, idx) => (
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

          {/* Callout to full Prescription OCR analysis */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3.5 min-w-0">
              <PastelIconBox tone="purple" size="sm">
                <OcrScannerIcon className="w-6 h-6" />
              </PastelIconBox>
              <div className="space-y-0.5 min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  Precisa analisar uma prescrição completa ou foto/PDF?
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Use o modo Prescrição / OCR para cruzar vários fármacos, alergias, ajuste renal e salvar intervenções.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setView('ocr')}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
            >
              <ScanLine className="w-4 h-4" />
              <span>Abrir Prescrição / OCR</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="fc-legacy-surface rounded-2xl">
          <InteractionsTab
            medications={medications}
            onSaveIntervention={onSaveIntervention}
            onSavePrescription={onSavePrescription}
            onViewPrescriptions={onViewPrescriptions}
            userProfile={userProfile}
            initialPrescription={initialPrescription}
            onClearInitialPrescription={onClearInitialPrescription}
          />
        </div>
      )}
    </div>
  );
};
