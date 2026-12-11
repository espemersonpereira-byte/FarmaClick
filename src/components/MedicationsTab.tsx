import React, { useState, useMemo } from 'react';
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
  CheckCircle2
} from 'lucide-react';
import {
  Medication,
  getMedicationPosology,
  getMedicationFullBula,
  getPregnancySafetyInfo
} from '../data/medications';
import { useSwipeBackInterceptor } from './SwipeBackContainer';
import { getRealisticTarjaBadge, recordRecentConsultedMedication } from './CapsuleLogo';

interface MedicationsTabProps {
  medications: Medication[];
  onAddMedication: (med: Medication) => void;
  isCatalogLoaded?: boolean;
}

export const MedicationsTab: React.FC<MedicationsTabProps> = ({
  medications,
  onAddMedication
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

  useSwipeBackInterceptor(showFilters && !selectedMed, () => setShowFilters(false));
  useSwipeBackInterceptor(Boolean(selectedMed), () => setSelectedMed(null));

  const hasActiveFilters =
    selectedCategory !== 'todos' ||
    selectedTarja !== 'todas' ||
    selectedSymptom !== 'todos' ||
    selectedPregnancy !== 'todos';

  const commonSymptoms = [
    { id: 'todos', label: 'Todos' },
    { id: 'febre', label: 'Febre' },
    { id: 'dor de cabeça', label: 'Dor de Cabeça / Enxaqueca' },
    { id: 'azia', label: 'Azia / Refluxo / Gastrite' },
    { id: 'alergia', label: 'Alergia / Rinite / Coceira' },
    { id: 'ansiedade', label: 'Ansiedade / Insônia' },
    { id: 'infecção', label: 'Infecções / Garganta / Tosse' },
    { id: 'pressão alta', label: 'Pressão Alta / Hipertensão' },
    { id: 'náusea', label: 'Náusea / Vômito / Enjoo' },
    { id: 'dor muscular', label: 'Dor Muscular / Inflamação' },
    { id: 'diabetes', label: 'Diabetes / Glicemia' },
    { id: 'colesterol alto', label: 'Colesterol / Triglicérides' }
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
        med.brandNames.some(b => b.toLowerCase().includes(q)) ||
        (med.presentations && med.presentations.some(p => p.toLowerCase().includes(q))) ||
        med.indication.toLowerCase().includes(q);

      const matchesCategory = selectedCategory === 'todos' || med.category === selectedCategory;

      const tarjaInfo = getRealisticTarjaBadge(med);
      const matchesTarja =
        selectedTarja === 'todas' ||
        (selectedTarja === 'Preta' && tarjaInfo.label === 'Tarja Preta') ||
        (selectedTarja === 'Vermelha' && tarjaInfo.label === 'Tarja Vermelha') ||
        (selectedTarja === 'Amarela' && tarjaInfo.label === 'Tarja Amarela') ||
        (selectedTarja === 'Livre' && tarjaInfo.label === 'Sem Tarja / MIP');

      const matchesSymptom =
        !symQuery ||
        (med.symptoms && med.symptoms.some(s => s.toLowerCase().includes(symQuery))) ||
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
        body: JSON.stringify({ medicationName: queryName })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao consultar medicamento.');
      }

      const parsedPresentations: string[] = Array.isArray(data.presentations) && data.presentations.length > 0
        ? data.presentations
        : data.dosageForm
        ? String(data.dosageForm).split(/[•;,]/).map((s: string) => s.trim()).filter(Boolean)
        : ['Comprimido Revestido - Caixa com Blíster X 30'];

      const newMed: Medication = {
        id: 'anvisa-' + Date.now(),
        name: data.name || queryName,
        activePrinciple: data.name || queryName,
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
        symptoms: data.symptoms || [queryName.toLowerCase()]
      };

      onAddMedication(newMed);
      setSelectedMed(newMed);
    } catch (err: any) {
      console.error(err);
      setLookupError(err.message || 'Erro ao buscar medicamento.');
    } finally {
      setLoadingLookup(false);
    }
  };

  return (
    <div className="space-y-4 pb-20 max-w-4xl mx-auto">
      {/* Direct Title Only */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Catálogo de Medicamentos
        </h1>
      </div>

      {/* Search & Filter Button */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar medicamento ou princípio ativo..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setVisibleCount(48);
              }}
              className="w-full rounded-lg bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 border border-slate-200/80 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-2.5 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2.5 text-sm font-medium border transition ${
              showFilters || hasActiveFilters
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>Filtro</span>
          </button>
        </div>

        {/* Collapsible Filter Panel */}
        {showFilters && (
          <div className="rounded-xl bg-white p-4 border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Filtros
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
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    Limpar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Sintomas */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <Activity className="w-3.5 h-3.5 text-slate-500" /> Indicação Clínica
              </div>
              <div className="flex flex-wrap gap-1.5">
                {commonSymptoms.map((sym) => (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => {
                      setSelectedSymptom(sym.id);
                      setVisibleCount(48);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      selectedSymptom === sym.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {sym.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Categoria */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <Pill className="w-3.5 h-3.5 text-slate-500" /> Categoria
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
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      selectedCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat === 'todos' ? 'Todos' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Tarja */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <ShieldAlert className="w-3.5 h-3.5 text-slate-500" /> Controle / Tarja
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['todas', 'Preta', 'Vermelha', 'Amarela', 'Livre'].map((tarja) => (
                  <button
                    key={tarja}
                    type="button"
                    onClick={() => {
                      setSelectedTarja(tarja);
                      setVisibleCount(48);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      selectedTarja === tarja
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tarja === 'todas'
                      ? 'Todas'
                      : tarja === 'Livre'
                        ? 'Sem Tarja / MIP'
                        : `Tarja ${tarja}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Uso na Gravidez */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <AlertTriangle className="w-3.5 h-3.5 text-slate-500" /> Uso na Gravidez
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'todos', label: 'Todos' },
                  { id: 'safe', label: 'Compatível (Pode)' },
                  { id: 'caution', label: 'Cautela (Cat. C)' },
                  { id: 'risk', label: 'Risco (Evitar)' }
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setSelectedPregnancy(opt.id);
                      setVisibleCount(48);
                    }}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      selectedPregnancy === opt.id
                        ? opt.id === 'safe'
                          ? 'bg-emerald-600 text-white'
                          : opt.id === 'risk'
                            ? 'bg-red-600 text-white'
                            : opt.id === 'caution'
                              ? 'bg-amber-500 text-white'
                              : 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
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
        <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200">
          {lookupError}
        </div>
      )}

      {/* Clean Clinical Medication List: Drug Name + Active Principle + Realistic Packaging Tarja + Pregnancy Badge */}
      {displayedMeds.length > 0 ? (
        <div className="rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
          {displayedMeds.map((med) => {
            const tarjaBadge = getRealisticTarjaBadge(med);
            const pregInfo = getPregnancySafetyInfo(med);
            return (
              <button
                key={med.id}
                type="button"
                onClick={() => handleSelectMedication(med)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition"
              >
                <div className="min-w-0 flex-1 pr-2">
                  <p className="text-slate-900 font-semibold text-sm sm:text-base break-words leading-snug">
                    {med.name}
                  </p>
                  <p className="text-slate-500 text-xs sm:text-sm break-words leading-snug mt-0.5">
                    {med.activePrinciple || med.therapeuticClass}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={`whitespace-nowrap rounded-md px-2.5 py-0.5 text-[11px] ${tarjaBadge.className}`}>
                    {tarjaBadge.label}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] ${pregInfo.badgeClassName}`}
                    title={pregInfo.detailLabel}
                  >
                    {pregInfo.level === 'safe' ? (
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                    )}
                    <span>{pregInfo.shortLabel}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl bg-white p-8 text-center text-slate-500 border border-slate-200/80 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Nenhum medicamento encontrado
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Consultar monografia de <strong>"{searchTerm || selectedSymptom}"</strong> na base regulatória ANVISA.
          </p>
          <button
            onClick={() => handleAnvisaLookup(searchTerm || selectedSymptom)}
            disabled={loadingLookup}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50 mx-auto"
          >
            <Search className="w-3.5 h-3.5" />
            <span>
              {loadingLookup
                ? 'Consultando ANVISA...'
                : `Consultar "${searchTerm || selectedSymptom}"`}
            </span>
          </button>
        </div>
      )}

      {/* Load More Pagination Button */}
      {filteredMeds.length > visibleCount && (
        <div className="flex justify-center pt-2">
          <button
            onClick={() => setVisibleCount(prev => prev + 60)}
            className="rounded-lg bg-white border border-slate-300 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Carregar mais medicamentos
          </button>
        </div>
      )}

      {/* Medication Detail / Bula Modal (contains ANVISA Registration, Manufacturer/Laboratory, Presentations, and Monograph) */}
      {selectedMed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 border border-slate-200/80 text-slate-900 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/80">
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
                <h2 className="mt-2 text-lg font-bold text-slate-900">{selectedMed.name}</h2>
                <p className="text-xs text-slate-500">{selectedMed.therapeuticClass}</p>
              </div>
              <button
                onClick={() => setSelectedMed(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs sm:text-sm">
              {/* ANVISA Registration & Manufacturer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 border border-slate-200/80">
                <div className="flex items-start gap-2.5">
                  <FileBadge className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase">Princípio Ativo & Registro ANVISA</p>
                    <p className="font-semibold text-slate-900">{selectedMed.activePrinciple || selectedMed.name}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Registro: <strong>{selectedMed.registrationNumber || 'Ativo'}</strong> • Validade:{' '}
                      <strong>{selectedMed.registrationExpiry || 'Vigente'}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase">Fabricante / Laboratório</p>
                    <p className="font-semibold text-slate-900">{selectedMed.laboratory || 'Registrado na ANVISA'}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Categoria: <strong>{selectedMed.category}</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Presentations */}
              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center justify-between mb-2.5 text-xs uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-slate-500" /> Apresentações Comerciais
                  </span>
                  <span className="text-slate-500 font-medium">
                    {selectedMed.presentations?.length || 1}
                  </span>
                </h3>
                <ul className="divide-y divide-slate-100 border-t border-slate-100">
                  {(selectedMed.presentations && selectedMed.presentations.length > 0
                    ? selectedMed.presentations
                    : [selectedMed.dosageForm]
                  ).map((ap, idx) => (
                    <li
                      key={idx}
                      className="py-2 text-xs text-slate-700"
                    >
                      {ap}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Indication */}
              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5 text-xs uppercase tracking-wider">
                  <Stethoscope className="w-4 h-4 text-slate-500" /> Indicações Clínicas
                </h3>
                <p className="text-slate-700 text-xs sm:text-sm leading-relaxed break-words">{selectedMed.indication}</p>
              </div>

              {/* Posologia e Modo de Usar */}
              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
                  <Clock className="w-4 h-4 text-blue-600" /> Posologia e Administração
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-700 text-xs sm:text-sm leading-relaxed break-words">
                  {getMedicationPosology(selectedMed).map((pos, idx) => (
                    <li key={idx}>{pos}</li>
                  ))}
                </ul>
              </div>

              {/* Mechanism & Retention (full width / non-truncated) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                  <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5 text-xs uppercase tracking-wider">
                    <BookOpen className="w-4 h-4 text-slate-500" /> Mecanismo de Ação
                  </h3>
                  <p className="text-slate-700 text-xs leading-relaxed break-words">{selectedMed.mechanism}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80">
                  <h4 className="font-semibold text-slate-900 mb-1.5 text-xs uppercase tracking-wider">Dispensação / Retenção</h4>
                  <p className="text-slate-700 text-xs leading-relaxed break-words">{selectedMed.retentionRule}</p>
                </div>
              </div>

              {/* Contraindications */}
              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4 text-slate-500" /> Contraindicações
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs leading-relaxed break-words">
                  {selectedMed.contraindications.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>

              {/* Side Effects */}
              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
                  <Info className="w-4 h-4 text-slate-500" /> Reações Adversas
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs leading-relaxed break-words">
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

              {/* Texto Completo da Bula (Monografia ANVISA) */}
              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80 space-y-3">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 text-xs uppercase tracking-wider border-b border-slate-200 pb-2">
                  <FileText className="w-4 h-4 text-blue-600" /> Texto Completo da Bula (Padrão ANVISA)
                </h3>
                <div className="space-y-2.5">
                  {getMedicationFullBula(selectedMed).map((sec, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <h4 className="text-xs font-semibold text-slate-900">{sec.title}</h4>
                      <p className="text-xs text-slate-700 leading-relaxed break-words">{sec.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedMed(null)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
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
