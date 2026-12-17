import React, { useState, useMemo } from 'react';
import { Search, ChevronRight, AlertCircle, X } from 'lucide-react';
import { Medication, formatMedicationTitleCase } from '../../data/medications';
import { getRealisticTarjaBadge } from '../CapsuleLogo';
import {
  PastelIconBox,
  BicolorCapsuleIcon,
  InteractionsDuoIcon,
  ControlledRxIcon,
  HospitalShieldIcon,
  OcrScannerIcon,
  SncrDigitalRxIcon,
  SavedRxFolderIcon,
  InterventionCheckIcon,
  ClinicalCasesIcon,
  QuizMedalIcon,
  HeartFavoriteColorIcon,
  ClockHistoryColorIcon,
} from '../ColoredIcons';

export type ProMoreSubView =
  | 'hub'
  | 'sncr'
  | 'hospital'
  | 'receitas'
  | 'intervencoes'
  | 'casos'
  | 'quiz'
  | 'favoritos'
  | 'conta';

interface ProHomeTabProps {
  medications: Medication[];
  favorites: string[];
  recents: string[];
  savedPrescriptionsCount: number;
  pendingInterventionsCount: number;
  onSelectMedication: (med: Medication) => void;
  onNavigateTab: (tab: string) => void;
  onOpenInteractionsOcr: () => void;
  onOpenMoreSubView: (subView: ProMoreSubView) => void;
}

interface HomeModuleCardItem {
  id: string;
  title: string;
  description: string;
  tone: 'coral' | 'orange' | 'blue' | 'teal' | 'purple' | 'emerald' | 'amber' | 'indigo';
  icon: React.ReactNode;
  onClick: () => void;
}

export const ProHomeTab: React.FC<ProHomeTabProps> = ({
  medications,
  favorites,
  recents,
  savedPrescriptionsCount,
  pendingInterventionsCount,
  onSelectMedication,
  onNavigateTab,
  onOpenInteractionsOcr,
  onOpenMoreSubView,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return medications
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.activePrinciple && m.activePrinciple.toLowerCase().includes(q)) ||
          m.therapeuticClass.toLowerCase().includes(q) ||
          m.brandNames.some((b) => b.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [medications, searchQuery]);

  const favoriteMeds = useMemo(() => {
    const out: Medication[] = [];
    for (const name of favorites) {
      const m = medications.find((x) => x.name.toLowerCase() === name.toLowerCase());
      if (m) out.push(m);
      if (out.length >= 4) break;
    }
    return out;
  }, [medications, favorites]);

  const recentMeds = useMemo(() => {
    const out: Medication[] = [];
    for (const name of recents) {
      const m = medications.find((x) => x.name.toLowerCase() === name.toLowerCase());
      if (m) out.push(m);
      if (out.length >= 4) break;
    }
    if (out.length > 0) return out;
    const defaults = ['Dipirona Monoidratada', 'Amoxicilina + Clavulanato', 'Clonazepam', 'Losartana'];
    for (const dn of defaults) {
      const m = medications.find((x) => x.name.toLowerCase().includes(dn.toLowerCase()));
      if (m && !out.some((o) => o.id === m.id)) out.push(m);
    }
    return out.slice(0, 4);
  }, [medications, recents]);

  const coreModules: HomeModuleCardItem[] = [
    {
      id: 'farmacos',
      title: 'Fármacos ANVISA',
      description: 'Bulas, posologia e gravidez.',
      tone: 'coral',
      icon: <BicolorCapsuleIcon className="w-7 h-7" />,
      onClick: () => onNavigateTab('farmacos'),
    },
    {
      id: 'interacoes',
      title: 'Interações',
      description: 'Gravidade, efeito e mecanismo.',
      tone: 'orange',
      icon: <InteractionsDuoIcon className="w-7 h-7" />,
      onClick: () => onNavigateTab('interacoes'),
    },
    {
      id: 'ocr',
      title: 'Scanner OCR',
      description: 'Leitura de receita e alergias.',
      tone: 'purple',
      icon: <OcrScannerIcon className="w-7 h-7" />,
      onClick: onOpenInteractionsOcr,
    },
    {
      id: 'controlados',
      title: 'Controlados 344',
      description: 'Listas, cor da receita e regras.',
      tone: 'blue',
      icon: <ControlledRxIcon className="w-7 h-7" />,
      onClick: () => onNavigateTab('controlados'),
    },
    {
      id: 'sncr',
      title: 'SNCR Digital',
      description: 'Validação ITI e fluxo prático.',
      tone: 'teal',
      icon: <SncrDigitalRxIcon className="w-7 h-7" />,
      onClick: () => onOpenMoreSubView('sncr'),
    },
    {
      id: 'hospital',
      title: 'Uso Hospitalar',
      description: 'UTI, emergência e diluições.',
      tone: 'teal',
      icon: <HospitalShieldIcon className="w-7 h-7" />,
      onClick: () => onOpenMoreSubView('hospital'),
    },
  ];

  const practiceModules: HomeModuleCardItem[] = [
    {
      id: 'receitas',
      title: 'Receitas Salvas',
      description:
        savedPrescriptionsCount > 0
          ? `${savedPrescriptionsCount} analisada(s) no histórico.`
          : 'Arquivo de análises clínicas.',
      tone: 'emerald',
      icon: <SavedRxFolderIcon className="w-6 h-6" />,
      onClick: () => onOpenMoreSubView('receitas'),
    },
    {
      id: 'intervencoes',
      title: 'Intervenções',
      description:
        pendingInterventionsCount > 0
          ? `${pendingInterventionsCount} pendente(s) de retorno.`
          : 'Registro de condutas clínicas.',
      tone: 'teal',
      icon: <InterventionCheckIcon className="w-6 h-6" />,
      onClick: () => onOpenMoreSubView('intervencoes'),
    },
    {
      id: 'casos',
      title: 'Casos Clínicos',
      description: 'Prática comentada de balcão.',
      tone: 'indigo',
      icon: <ClinicalCasesIcon className="w-6 h-6" />,
      onClick: () => onOpenMoreSubView('casos'),
    },
    {
      id: 'quiz',
      title: 'Questões / Quiz',
      description: 'Treino de farmacologia e 344.',
      tone: 'amber',
      icon: <QuizMedalIcon className="w-6 h-6" />,
      onClick: () => onOpenMoreSubView('quiz'),
    },
  ];

  return (
    <div className="space-y-7 pb-10 max-w-6xl mx-auto">
      {/* Clinical Disclaimer Notice */}
      <div className="rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 px-4 py-3 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm font-medium text-blue-950 dark:text-blue-100 leading-snug">
          Confira sempre a bula oficial, o protocolo institucional e a prescrição médica.
        </p>
      </div>

      {/* Fast Clinical Search */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Início Clínico
          </h1>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {medications.length.toLocaleString('pt-BR')} fármacos ANVISA
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar fármaco ou ativo..."
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 py-3.5 pl-12 pr-11 text-sm sm:text-base leading-normal text-slate-900 dark:text-white placeholder:text-slate-400 shadow-xs focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {searchQuery.trim().length > 0 && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {quickResults.length > 0 ? (
              quickResults.map((med) => {
                const tarja = getRealisticTarjaBadge(med);
                return (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => {
                      onSelectMedication(med);
                      setSearchQuery('');
                    }}
                    className="w-full px-4 py-3.5 text-left flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <PastelIconBox tone="coral" size="sm">
                        <BicolorCapsuleIcon className="w-5 h-5" />
                      </PastelIconBox>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white break-words">
                          {formatMedicationTitleCase(med.name)}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 break-words mt-0.5">
                          {formatMedicationTitleCase(med.activePrinciple || med.therapeuticClass)}
                        </p>
                      </div>
                    </div>
                    <span className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] ${tarja.className}`}>
                      {tarja.label}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="p-5 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Nenhum fármaco encontrado para "{searchQuery}".
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Primary Uniform Modular Cards Grid */}
      <section className="space-y-3.5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
          Módulos Clínicos
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {coreModules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={mod.onClick}
              className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 text-left shadow-xs hover:shadow-sm hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col justify-between gap-4 min-h-[156px]"
            >
              <div className="space-y-3.5">
                <PastelIconBox tone={mod.tone} size="md">
                  {mod.icon}
                </PastelIconBox>
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug tracking-tight break-words">
                    {mod.title}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug line-clamp-1">
                    {mod.description}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                Acessar →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Secondary Uniform Modular Cards Grid: Practice & Study */}
      <section className="space-y-3.5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
          Prática e Estudo
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {practiceModules.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={mod.onClick}
              className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 text-left shadow-xs hover:shadow-sm hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col justify-between gap-3.5 min-h-[148px]"
            >
              <div className="space-y-3">
                <PastelIconBox tone={mod.tone} size="sm">
                  {mod.icon}
                </PastelIconBox>
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug tracking-tight break-words">
                    {mod.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-1">
                    {mod.description}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                Acessar →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Favorites & History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Favorites */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HeartFavoriteColorIcon className="w-5 h-5" />
              <span>Fármacos Favoritos</span>
            </h2>
            <button
              type="button"
              onClick={() => onOpenMoreSubView('favoritos')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Ver todos
            </button>
          </div>

          {favoriteMeds.length > 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
              {favoriteMeds.map((med) => {
                const tarja = getRealisticTarjaBadge(med);
                return (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => onSelectMedication(med)}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <PastelIconBox tone="coral" size="sm">
                        <BicolorCapsuleIcon className="w-5 h-5" />
                      </PastelIconBox>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                          {formatMedicationTitleCase(med.name)}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {formatMedicationTitleCase(med.activePrinciple || med.therapeuticClass)}
                        </p>
                      </div>
                    </div>
                    <span className={`shrink-0 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] ${tarja.className}`}>
                      {tarja.label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 text-center shadow-xs">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Favorite fármacos na aba Fármacos para acesso rápido durante o plantão.
              </p>
            </div>
          )}
        </section>

        {/* History */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ClockHistoryColorIcon className="w-5 h-5" />
              <span>Histórico de Consultas</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('farmacos')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Catálogo completo
            </button>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
            {recentMeds.map((med) => {
              const tarja = getRealisticTarjaBadge(med);
              return (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => onSelectMedication(med)}
                  className="w-full px-4 py-3.5 text-left flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <PastelIconBox tone="coral" size="sm">
                      <BicolorCapsuleIcon className="w-5 h-5" />
                    </PastelIconBox>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                        {formatMedicationTitleCase(med.name)}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 break-words mt-0.5">
                        {formatMedicationTitleCase(med.activePrinciple || med.therapeuticClass)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] ${tarja.className}`}>
                      {tarja.label}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
