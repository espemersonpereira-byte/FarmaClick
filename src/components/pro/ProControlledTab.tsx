import React, { useState, useMemo } from 'react';
import {
  Search,
  CheckSquare,
  Square,
  Calendar,
  FileCheck2,
  Package,
  MapPin,
  AlertCircle,
  X,
  RotateCcw,
} from 'lucide-react';
import {
  PORTARIA_344_SUBSTANCES,
  ControlledColorFilter,
  ControlledSubstanceEntry,
} from '../../data/professionalModules';
import { PastelIconBox, ControlledRxIcon } from '../ColoredIcons';

const COLOR_FILTERS: Array<{ id: ControlledColorFilter; label: string; dotClass: string }> = [
  { id: 'todas', label: 'Todas', dotClass: 'bg-slate-400' },
  { id: 'amarela', label: 'Amarela (A)', dotClass: 'bg-amber-400' },
  { id: 'azul', label: 'Azul (B1/B2)', dotClass: 'bg-sky-500' },
  { id: 'branca_2_vias', label: 'Branca 2 vias (C1/C5)', dotClass: 'bg-slate-200 border border-slate-400' },
  { id: 'especial', label: 'Especial (C2/C3)', dotClass: 'bg-rose-500' },
  { id: 'antimicrobiano', label: 'Antimicrobianos', dotClass: 'bg-emerald-500' },
];

const LIST_FILTERS = ['Todas', 'A1', 'A2', 'A3', 'B1', 'B2', 'C1', 'C2', 'C3', 'C5', 'Antimicrobiano'];

function getColorBadgeClass(colorKey: ControlledSubstanceEntry['colorKey']): string {
  switch (colorKey) {
    case 'amarela':
      return 'bg-amber-400 text-slate-950 font-bold';
    case 'azul':
      return 'bg-sky-600 text-white font-bold';
    case 'branca_2_vias':
      return 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-600 font-bold';
    case 'especial':
      return 'bg-rose-600 text-white font-bold';
    case 'antimicrobiano':
      return 'bg-emerald-600 text-white font-bold';
  }
}

export const ProControlledTab: React.FC = () => {
  const [search, setSearch] = useState('');
  const [colorFilter, setColorFilter] = useState<ControlledColorFilter>('todas');
  const [listFilter, setListFilter] = useState<string>('Todas');
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PORTARIA_344_SUBSTANCES.filter((entry) => {
      const matchesColor = colorFilter === 'todas' || entry.colorKey === colorFilter;
      const matchesList = listFilter === 'Todas' || entry.listCode === listFilter;
      const matchesSearch =
        !q ||
        entry.substance.toLowerCase().includes(q) ||
        entry.listCode.toLowerCase().includes(q) ||
        entry.prescriptionColorLabel.toLowerCase().includes(q) ||
        entry.examples.some((ex) => ex.toLowerCase().includes(q));
      return matchesColor && matchesList && matchesSearch;
    });
  }, [search, colorFilter, listFilter]);

  const toggleCheck = (entryId: string, idx: number) => {
    const key = `${entryId}_${idx}`;
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetEntryChecklist = (entryId: string, count: number) => {
    setCheckedMap((prev) => {
      const next = { ...prev };
      for (let i = 0; i < count; i++) {
        delete next[`${entryId}_${i}`];
      }
      return next;
    });
  };

  return (
    <div className="space-y-5 pb-20 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3.5">
        <PastelIconBox tone="blue" size="md">
          <ControlledRxIcon className="w-7 h-7" />
        </PastelIconBox>
        <div className="space-y-0.5 min-w-0">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Controlados • Portaria 344/98
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Listas, cor da receita, validade, retenção e checklist de dispensação.
          </p>
        </div>
      </div>

      {/* Clinical Disclaimer */}
      <div className="rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 px-4 py-3 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="text-xs text-blue-950 dark:text-blue-100 leading-relaxed">
          Confira sempre a bula oficial, atualizações de listas da ANVISA/SNCR, o protocolo institucional e a prescrição médica.
        </p>
      </div>

      {/* Large Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar substância ou lista..."
          className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 py-3.5 pl-12 pr-11 text-sm sm:text-base leading-normal text-slate-900 dark:text-white placeholder:text-slate-400 shadow-xs focus:border-blue-600 focus:outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Limpar busca"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Pill Filter 1: Cor da Receita */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
          Filtrar por cor da receita
        </p>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {COLOR_FILTERS.map((cf) => (
            <button
              key={cf.id}
              type="button"
              onClick={() => setColorFilter(cf.id)}
              className={`shrink-0 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold border transition min-h-[40px] ${
                colorFilter === cf.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${cf.dotClass}`} />
              <span>{cf.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Pill Filter 2: Lista */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
          Filtrar por lista
        </p>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {LIST_FILTERS.map((lf) => (
            <button
              key={lf}
              type="button"
              onClick={() => setListFilter(lf)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold border transition min-h-[36px] ${
                listFilter === lf
                  ? 'bg-slate-900 dark:bg-blue-600 text-white border-slate-900 dark:border-blue-600'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {lf === 'Todas' ? 'Todas as listas' : lf === 'Antimicrobiano' ? 'Antimicrobianos' : `Lista ${lf}`}
            </button>
          ))}
        </div>
      </div>

      {/* Controlled Substance Cards */}
      <div className="space-y-4">
        {filtered.length > 0 ? (
          filtered.map((entry) => {
            const doneCount = entry.checklist.filter(
              (_, i) => checkedMap[`${entry.id}_${i}`]
            ).length;

            return (
              <article
                key={entry.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4"
              >
                {/* Top Title & Color/List Seals */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${getColorBadgeClass(entry.colorKey)}`}
                      >
                        Receita {entry.prescriptionColorLabel}
                      </span>
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs font-bold text-slate-800 dark:text-slate-200">
                        {entry.listCode === 'Antimicrobiano'
                          ? 'RDC 471/2021'
                          : `Lista ${entry.listCode}`}
                      </span>
                    </div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white pt-1 leading-snug">
                      {entry.substance}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      Exemplos: {entry.examples.join(', ')}
                    </p>
                  </div>
                </div>

                {/* Key Regulatory Parameters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-4 space-y-1.5">
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs uppercase tracking-wide">
                      <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Validade</span>
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                      {entry.validityDays}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-4 space-y-1.5">
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs uppercase tracking-wide">
                      <FileCheck2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Tipo e Retenção</span>
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                      <strong className="text-slate-900 dark:text-white">{entry.prescriptionType}. </strong>
                      {entry.retentionRule}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-4 space-y-1.5">
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs uppercase tracking-wide">
                      <Package className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Limite de Quantidade</span>
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                      {entry.maxQuantity}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-4 space-y-1.5">
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs uppercase tracking-wide">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>Abrangência / Observação</span>
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                      {entry.scope}
                    </p>
                  </div>
                </div>

                {/* Interactive Dispensing Checklist */}
                <div className="rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Checklist de Dispensação ({doneCount}/{entry.checklist.length})
                    </span>
                    {doneCount > 0 && (
                      <button
                        type="button"
                        onClick={() => resetEntryChecklist(entry.id, entry.checklist.length)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Limpar</span>
                      </button>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {entry.checklist.map((step, idx) => {
                      const isDone = Boolean(checkedMap[`${entry.id}_${idx}`]);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleCheck(entry.id, idx)}
                          className={`w-full flex items-start gap-3 rounded-xl border p-3 text-left transition ${
                            isDone
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/90 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200'
                              : 'bg-white/80 dark:bg-slate-900/70 border-slate-200/70 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {isDone ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <span
                            className={`text-xs sm:text-sm leading-relaxed break-words flex-1 ${
                              isDone ? 'line-through opacity-80' : ''
                            }`}
                          >
                            {step}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center shadow-xs">
            <p className="text-base font-bold text-slate-900 dark:text-white">
              Nenhuma substância encontrada
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Ajuste a busca ou limpe os filtros de cor e lista.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
