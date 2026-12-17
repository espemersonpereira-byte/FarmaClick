import React, { useState, useMemo, useEffect } from 'react';
import {
  Pill,
  Search,
  Filter,
  ShieldAlert,
  AlertCircle,
  Info,
  X,
  BookOpen,
  Stethoscope,
  Activity,
  Building2,
  FileBadge,
  Package,
  Clock,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Heart,
} from 'lucide-react';
import {
  Medication,
  getMedicationPosology,
  getMedicationFullBula,
  getPregnancySafetyInfo,
  formatMedicationTitleCase,
} from '../data/medications';
import { useSwipeBackInterceptor } from './SwipeBackContainer';
import { getRealisticTarjaBadge, recordRecentConsultedMedication } from './CapsuleLogo';
import { PastelIconBox, BicolorCapsuleIcon } from './ColoredIcons';

interface MedicationsTabProps {
  medications: Medication[];
  onAddMedication: (med: Medication) => void;
  isCatalogLoaded?: boolean;
  favorites?: string[];
  onToggleFavorite?: (medName: string) => void;
  onRecordRecent?: (medName: string) => void;
  initialSelectedMed?: Medication | null;
  onClearInitialSelectedMed?: () => void;
}

export const MedicationsTab: React.FC<MedicationsTabProps> = ({
  medications,
  onAddMedication,
  favorites = [],
  onToggleFavorite,
  onRecordRecent,
  initialSelectedMed,
  onClearInitialSelectedMed,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [selectedTarja, setSelectedTarja] = useState<string>('todas');
  const [selectedSymptom, setSelectedSymptom] = useState<string>('todos');
  const [selectedPregnancy, setSelectedPregnancy] = useState<string>('todos');
  const [selectedMed, setSelectedMed] = useState<Medication | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(48);

  useEffect(() => {
    if (initialSelectedMed) {
      setSelectedMed(initialSelectedMed);
      onClearInitialSelectedMed?.();
    }
  }, [initialSelectedMed, onClearInitialSelectedMed]);

  useSwipeBackInterceptor(showFilters && !selectedMed, () => setShowFilters(false));
  useSwipeBackInterceptor(Boolean(selectedMed), () => setSelectedMed(null));

  const hasActiveFilters =
    selectedCategory !== 'todos' ||
    selectedTarja !== 'todas' ||
    selectedSymptom !== 'todos' ||
    selectedPregnancy !== 'todos';

  const commonSymptoms = [
    { id: 'todos', label: 'Todas classes' },
    { id: 'pressão alta', label: 'Anti-hipertensivos' },
    { id: 'diabetes', label: 'Antidiabéticos' },
    { id: 'infecção', label: 'Antimicrobianos' },
    { id: 'dor muscular', label: 'Analgésicos / AINEs' },
    { id: 'azia', label: 'Gastrointestinais' },
    { id: 'ansiedade', label: 'SNC / Psicotrópicos' },
    { id: 'colesterol alto', label: 'Hipolipemiantes' },
    { id: 'alergia', label: 'Antialérgicos' },
    { id: 'febre', label: 'Antitérmicos' },
  ];

  const filteredMeds = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const symQuery = (selectedSymptom !== 'todos' ? selectedSymptom : '').toLowerCase();

    return medications.filter((med) => {
      const matchesSearch =
        !q ||
        med.name.toLowerCase().includes(q) ||
        (med.activePrinciple && med.activePrinciple.toLowerCase().includes(q)) ||
        (med.registrationNumber && med.registrationNumber.toLowerCase().includes(q)) ||
        (med.laboratory && med.laboratory.toLowerCase().includes(q)) ||
        med.therapeuticClass.toLowerCase().includes(q) ||
        med.brandNames.some((b) => b.toLowerCase().includes(q)) ||
        (med.presentations && med.presentations.some((p) => p.toLowerCase().includes(q))) ||
        med.indication.toLowerCase().includes(q);

      const matchesCategory = selectedCategory === 'todos' || med.category === selectedCategory;

      const tarjaInfo = getRealisticTarjaBadge(med);
      const matchesTarja =
        selectedTarja === 'todas' ||
        (selectedTarja === 'Preta' && tarjaInfo.label === 'Tarja Preta') ||
        (selectedTarja === 'Vermelha' && tarjaInfo.label === 'Tarja Vermelha') ||
        (selectedTarja === 'Retem' && tarjaInfo.label === 'Tarja Vermelha (Retém)') ||
        (selectedTarja === 'Livre' && tarjaInfo.label === 'Sem Tarja / MIP') ||
        (selectedTarja === 'Indefinida' && tarjaInfo.label === 'Confira a bula');

      const matchesSymptom =
        !symQuery ||
        (med.symptoms && med.symptoms.some((s) => s.toLowerCase().includes(symQuery))) ||
        med.indication.toLowerCase().includes(symQuery) ||
        med.therapeuticClass.toLowerCase().includes(symQuery);

      const pregInfo = getPregnancySafetyInfo(med);
      const matchesPregnancy =
        selectedPregnancy === 'todos' || pregInfo.level === selectedPregnancy;

      return matchesSearch && matchesCategory && matchesTarja && matchesSymptom && matchesPregnancy;
    });
  }, [medications, searchTerm, selectedCategory, selectedTarja, selectedSymptom, selectedPregnancy]);

  const displayedMeds = useMemo(() => {
    return filteredMeds.slice(0, visibleCount);
  }, [filteredMeds, visibleCount]);

  const handleSelectMedication = (med: Medication) => {
    recordRecentConsultedMedication(med);
    onRecordRecent?.(med.name);
    setSelectedMed(med);
  };

  const handleAnvisaLookup = async (queryName: string) => {
    if (!queryName.trim()) return;
    setLoadingLookup(true);
    setLookupError(null);
    try {
      const response = await fetch('/api/medication-lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ medicationName: queryName }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao consultar medicamento.');
      }

      const parsedPresentations: string[] =
        Array.isArray(data.presentations) && data.presentations.length > 0
          ? data.presentations
          : data.dosageForm
            ? String(data.dosageForm)
                .split(/[•;,]/)
                .map((s: string) => s.trim())
                .filter(Boolean)
            : ['Comprimido Revestido - Caixa com Blíster X 30'];

      const formattedName = formatMedicationTitleCase(data.name || queryName);
      const newMed: Medication = {
        id: 'anvisa-' + Date.now(),
        name: formattedName,
        activePrinciple: formattedName,
        registrationNumber: 'Ativo',
        registrationExpiry: 'Ativo',
        laboratory: 'Laboratório Farmacêutico',
        activePresentationsCount: parsedPresentations.length,
        presentations: parsedPresentations,
        brandNames: data.brandNames || [],
        category:
          data.category === 'Genérico' || data.category === 'Similar'
            ? data.category
            : 'Referência',
        tarja: data.tarja || 'Vermelha',
        therapeuticClass: data.therapeuticClass || 'Medicamento',
        indication: data.indication || 'Indicação clínica aprovada.',
        mechanism: data.mechanism || 'Mecanismo farmacológico padrão.',
        dosageForm: parsedPresentations.join(' • '),
        contraindications: data.contraindications || ['Hipersensibilidade aos componentes.'],
        sideEffects: data.sideEffects || ['Reações adversas descritas em bula.'],
        pregnancyCategory: data.pregnancyCategory || 'C',
        retentionRule: data.retentionRule || 'Venda sob prescrição médica',
        symptoms: data.symptoms || [queryName.toLowerCase()],
      };

      onAddMedication(newMed);
      handleSelectMedication(newMed);
    } catch (err: any) {
      console.error(err);
      setLookupError(err.message || 'Erro ao buscar medicamento.');
    } finally {
      setLoadingLookup(false);
    }
  };

  return (
    <div className="space-y-4 pb-20 max-w-5xl mx-auto">
      {/* Clinical Disclaimer */}
      <div className="rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 px-4 py-3 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm font-medium text-blue-950 dark:text-blue-100 leading-snug">
          Confira sempre a bula oficial, o protocolo institucional e a prescrição médica.
        </p>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <PastelIconBox tone="coral" size="sm">
            <BicolorCapsuleIcon className="w-6 h-6" />
          </PastelIconBox>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
            Fármacos ANVISA
          </h1>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
          {filteredMeds.length.toLocaleString('pt-BR')} itens
        </span>
      </div>

      {/* Large Rounded Search + Filter Button */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar fármaco ou ativo..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setVisibleCount(48);
              }}
              className="w-full rounded-2xl bg-white dark:bg-slate-900 py-3.5 pl-12 pr-10 text-sm sm:text-base leading-normal text-slate-900 dark:text-white border border-slate-200/90 dark:border-slate-800 placeholder:text-slate-400 shadow-xs focus:border-blue-600 focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`flex items-center gap-1.5 rounded-2xl px-4 py-3.5 text-sm font-semibold border transition min-h-[52px] shadow-xs ${
              showFilters || hasActiveFilters
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filtros</span>
          </button>
        </div>

        {/* Horizontal Pill Class Filters */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {commonSymptoms.map((sym) => (
            <button
              key={sym.id}
              type="button"
              onClick={() => {
                setSelectedSymptom(sym.id);
                setVisibleCount(48);
              }}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold border transition min-h-[38px] ${
                selectedSymptom === sym.id
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {sym.label}
            </button>
          ))}
        </div>

        {/* Collapsible Advanced Filters */}
        {showFilters && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Filtros Avançados
              </span>
              <div className="flex items-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSymptom('todos');
                      setSelectedCategory('todos');
                      setSelectedTarja('todas');
                      setSelectedPregnancy('todos');
                      setVisibleCount(48);
                    }}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Limpar tudo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Categoria */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Pill className="w-3.5 h-3.5 text-slate-500" /> Categoria Regulatória
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['todos', 'Referência', 'Genérico', 'Similar'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setVisibleCount(48);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? 'bg-slate-900 dark:bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat === 'todos' ? 'Todos' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Tarja */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <ShieldAlert className="w-3.5 h-3.5 text-slate-500" /> Controle / Tarja
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'todas', label: 'Todas' },
                  { id: 'Preta', label: 'Tarja Preta' },
                  { id: 'Retem', label: 'Tarja Vermelha (Retém)' },
                  { id: 'Vermelha', label: 'Tarja Vermelha' },
                  { id: 'Livre', label: 'Sem Tarja / MIP' },
                  { id: 'Indefinida', label: 'Confira a bula' },
                ].map((tarja) => (
                  <button
                    key={tarja.id}
                    type="button"
                    onClick={() => {
                      setSelectedTarja(tarja.id);
                      setVisibleCount(48);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      selectedTarja === tarja.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {tarja.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Uso na Gravidez */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <AlertTriangle className="w-3.5 h-3.5 text-slate-500" /> Uso na Gravidez
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'todos', label: 'Todos' },
                  { id: 'safe', label: 'Compatível (Pode)' },
                  { id: 'caution', label: 'Cautela (Cat. C)' },
                  { id: 'risk', label: 'Risco (Evitar)' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedPregnancy(opt.id);
                      setVisibleCount(48);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      selectedPregnancy === opt.id
                        ? opt.id === 'safe'
                          ? 'bg-emerald-600 text-white'
                          : opt.id === 'risk'
                            ? 'bg-red-600 text-white'
                            : opt.id === 'caution'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {lookupError && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/50 p-3.5 text-xs text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-900">
          {lookupError}
        </div>
      )}

      {/* Clean Clinical Medication List */}
      {displayedMeds.length > 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
          {displayedMeds.map((med) => {
            const tarjaBadge = getRealisticTarjaBadge(med);
            const isFav = favorites.some((f) => f.toLowerCase() === med.name.toLowerCase());
            return (
              <div
                key={med.id}
                className="flex items-start sm:items-center justify-between gap-2 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
              >
                <button
                  type="button"
                  onClick={() => handleSelectMedication(med)}
                  className="min-w-0 flex-1 text-left flex items-start sm:items-center gap-3"
                >
                  <PastelIconBox tone="coral" size="sm" className="mt-0.5 sm:mt-0">
                    <BicolorCapsuleIcon className="w-5 h-5" />
                  </PastelIconBox>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div>
                      <p className="text-slate-900 dark:text-white font-semibold text-sm sm:text-base break-words leading-snug">
                        {formatMedicationTitleCase(med.name)}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm break-words leading-snug mt-0.5">
                        {formatMedicationTitleCase(med.activePrinciple || med.therapeuticClass)}
                      </p>
                    </div>
                    <div className="sm:hidden pt-0.5">
                      <span className={`inline-block rounded-md px-2.5 py-0.5 text-[11px] ${tarjaBadge.className}`}>
                        {tarjaBadge.label}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <span className={`hidden sm:inline-block whitespace-nowrap rounded-md px-2.5 py-1 text-xs ${tarjaBadge.className}`}>
                    {tarjaBadge.label}
                  </span>
                  {onToggleFavorite && (
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(med.name)}
                      aria-label={isFav ? 'Remover dos favoritos' : 'Favoritar fármaco'}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isFav
                            ? 'fill-rose-500 text-rose-500'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 p-8 text-center text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-800 space-y-3 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Nenhum medicamento encontrado
          </h3>
          <p className="text-xs sm:text-sm max-w-md mx-auto">
            Consultar monografia de <strong>"{searchTerm || selectedSymptom}"</strong> na base regulatória ANVISA.
          </p>
          <button
            type="button"
            onClick={() => handleAnvisaLookup(searchTerm || selectedSymptom)}
            disabled={loadingLookup}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50 mx-auto"
          >
            <Search className="w-4 h-4" />
            <span>
              {loadingLookup
                ? 'Consultando ANVISA...'
                : `Consultar "${searchTerm || selectedSymptom}"`}
            </span>
          </button>
        </div>
      )}

      {filteredMeds.length > visibleCount && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 60)}
            className="rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-6 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Carregar mais medicamentos
          </button>
        </div>
      )}

      {/* Professional Medication Monograph Modal */}
      {selectedMed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-3 sm:p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setSelectedMed(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100 my-auto max-h-[90vh] overflow-y-auto shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200/80 dark:border-slate-700">
                    {selectedMed.category}
                  </span>
                  <span className={`rounded-md px-2 py-0.5 text-[11px] whitespace-nowrap ${getRealisticTarjaBadge(selectedMed).className}`}>
                    {getRealisticTarjaBadge(selectedMed).label}
                  </span>
                  {(() => {
                    const pregInfo = getPregnancySafetyInfo(selectedMed);
                    return (
                      <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] whitespace-nowrap ${pregInfo.badgeClassName}`}>
                        {pregInfo.level === 'safe' ? (
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                        )}
                        <span>Gravidez: {pregInfo.shortLabel}</span>
                      </span>
                    );
                  })()}
                </div>
                <h2 className="mt-2 text-lg sm:text-xl font-bold text-slate-900 dark:text-white break-words">
                  {selectedMed.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedMed.therapeuticClass}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onToggleFavorite && (
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(selectedMed.name)}
                    aria-label="Favoritar fármaco"
                    className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        favorites.some((f) => f.toLowerCase() === selectedMed.name.toLowerCase())
                          ? 'fill-rose-500 text-rose-500'
                          : ''
                      }`}
                    />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedMed(null)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-4 text-xs sm:text-sm">
              {/* ANVISA Registration & Manufacturer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 border border-slate-200/80 dark:border-slate-700">
                <div className="flex items-start gap-2.5">
                  <FileBadge className="w-4 h-4 text-slate-500 dark:text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase">
                      Princípio Ativo & Registro ANVISA
                    </p>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {selectedMed.activePrinciple || selectedMed.name}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Registro: <strong>{selectedMed.registrationNumber || 'Ativo'}</strong> • Validade:{' '}
                      <strong>{selectedMed.registrationExpiry || 'Vigente'}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-slate-500 dark:text-slate-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase">
                      Fabricante / Laboratório
                    </p>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {selectedMed.laboratory || 'Registrado na ANVISA'}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      Categoria: <strong>{selectedMed.category}</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Presentations */}
              <div className="rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200/80 dark:border-slate-800">
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center justify-between mb-2.5 text-xs uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Apresentações Comerciais
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 font-medium">
                    {selectedMed.presentations?.length || 1}
                  </span>
                </h3>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
                  {(selectedMed.presentations && selectedMed.presentations.length > 0
                    ? selectedMed.presentations
                    : [selectedMed.dosageForm]
                  ).map((ap, idx) => (
                    <li key={idx} className="py-2 text-xs text-slate-700 dark:text-slate-300">
                      {ap}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Indication */}
              <div className="rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200/80 dark:border-slate-800">
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 mb-1.5 text-xs uppercase tracking-wider">
                  <Stethoscope className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Indicações Clínicas
                </h3>
                <p className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed break-words">
                  {selectedMed.indication}
                </p>
              </div>

              {/* Posologia de Referência */}
              <div className="rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200/80 dark:border-slate-800">
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
                  <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Posologia de Referência e Administração
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-700 dark:text-slate-300 text-xs sm:text-sm leading-relaxed break-words">
                  {getMedicationPosology(selectedMed).map((pos, idx) => (
                    <li key={idx}>{pos}</li>
                  ))}
                </ul>
              </div>

              {/* Mechanism & Retention */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200/80 dark:border-slate-800">
                  <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 mb-1.5 text-xs uppercase tracking-wider">
                    <BookOpen className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Mecanismo de Ação
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed break-words">
                    {selectedMed.mechanism}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 border border-slate-200/80 dark:border-slate-700">
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-1.5 text-xs uppercase tracking-wider">
                    Dispensação / Retenção
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed break-words">
                    {selectedMed.retentionRule}
                  </p>
                </div>
              </div>

              {/* Contraindications */}
              <div className="rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200/80 dark:border-slate-800">
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Contraindicações
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300 text-xs leading-relaxed break-words">
                  {selectedMed.contraindications.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>

              {/* Side Effects */}
              <div className="rounded-xl bg-white dark:bg-slate-900 p-4 border border-slate-200/80 dark:border-slate-800">
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
                  <Info className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Reações Adversas e Riscos
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300 text-xs leading-relaxed break-words">
                  {selectedMed.sideEffects.map((se, idx) => (
                    <li key={idx}>{se}</li>
                  ))}
                </ul>
              </div>

              {/* Uso na Gravidez */}
              {(() => {
                const pregInfo = getPregnancySafetyInfo(selectedMed);
                return (
                  <div className={`rounded-xl p-4 border space-y-2 ${pregInfo.cardClassName}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Uso na Gravidez • Categoria {pregInfo.categoryCode}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs whitespace-nowrap ${pregInfo.badgeClassName}`}>
                        {pregInfo.level === 'safe' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{pregInfo.shortLabel}</span>
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed break-words opacity-95">
                      {pregInfo.summary}
                    </p>
                  </div>
                );
              })()}

              {/* Texto Completo da Bula */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 border border-slate-200/80 dark:border-slate-700 space-y-3">
                <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs uppercase tracking-wider border-b border-slate-200 dark:border-slate-700 pb-2">
                  <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Texto Completo da Bula (Padrão ANVISA)
                </h3>
                <div className="space-y-2.5">
                  {getMedicationFullBula(selectedMed).map((sec, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <h4 className="text-xs font-semibold text-slate-900 dark:text-white">
                        {sec.title}
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                        {sec.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedMed(null)}
                className="rounded-full bg-blue-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-700 transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
