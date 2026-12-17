import React, { useState, useMemo } from 'react';
import { Search, ChevronRight, X } from 'lucide-react';
import { Medication, formatMedicationTitleCase } from '../../data/medications';
import { PATIENT_PROBLEM_SHORTCUTS } from '../../data/patientGuidance';
import {
  PastelIconBox,
  BicolorCapsuleIcon,
  InteractionsDuoIcon,
  CareHeartBottleIcon,
  HospitalShieldIcon,
  HeartFavoriteColorIcon,
  ClockHistoryColorIcon,
  ProblemShortcutColorIcon,
} from '../ColoredIcons';

interface PublicHomeTabProps {
  medications: Medication[];
  favorites: string[];
  recents: string[];
  onSelectMedication: (med: Medication) => void;
  onSelectProblemShortcut: (problemId: string) => void;
  onNavigateTab: (tab: string) => void;
}

const PROBLEM_TONE_MAP: Record<
  string,
  'coral' | 'sky' | 'rose' | 'orange' | 'emerald' | 'purple' | 'teal'
> = {
  pressao: 'rose',
  diabetes: 'sky',
  coracao: 'coral',
  dor: 'orange',
  colesterol: 'emerald',
  ansiedade: 'purple',
  estomago: 'teal',
};

export const PublicHomeTab: React.FC<PublicHomeTabProps> = ({
  medications,
  favorites,
  recents,
  onSelectMedication,
  onSelectProblemShortcut,
  onNavigateTab,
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
          m.brandNames.some((b) => b.toLowerCase().includes(q)) ||
          m.indication.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [medications, searchQuery]);

  const favoriteMeds = useMemo(() => {
    const list: Medication[] = [];
    for (const name of favorites) {
      const found = medications.find((m) => m.name.toLowerCase() === name.toLowerCase());
      if (found) list.push(found);
      if (list.length >= 4) break;
    }
    return list;
  }, [medications, favorites]);

  const recentMeds = useMemo(() => {
    const list: Medication[] = [];
    for (const name of recents) {
      const found = medications.find((m) => m.name.toLowerCase() === name.toLowerCase());
      if (found) list.push(found);
      if (list.length >= 4) break;
    }
    if (list.length > 0) return list;
    const defaultNames = ['Dipirona', 'Losartana', 'Omeprazol', 'Metformina'];
    for (const dn of defaultNames) {
      const found = medications.find((m) =>
        m.name.toLowerCase().includes(dn.toLowerCase())
      );
      if (found && !list.some((x) => x.id === found.id)) list.push(found);
    }
    return list;
  }, [medications, recents]);

  const mainCards = [
    {
      id: 'remedios',
      title: 'Remédios',
      description: 'Para que serve e como tomar.',
      tone: 'coral' as const,
      icon: <BicolorCapsuleIcon className="w-7 h-7" />,
      onClick: () => onNavigateTab('remedios'),
    },
    {
      id: 'interacoes',
      title: 'Interações',
      description: 'Veja se pode misturar remédios.',
      tone: 'orange' as const,
      icon: <InteractionsDuoIcon className="w-7 h-7" />,
      onClick: () => onNavigateTab('interacoes'),
    },
    {
      id: 'meus-remedios',
      title: 'Meus Remédios',
      description: 'Sua lista diária e favoritos.',
      tone: 'emerald' as const,
      icon: <CareHeartBottleIcon className="w-7 h-7" />,
      onClick: () => onNavigateTab('meus-remedios'),
    },
    {
      id: 'cuidados',
      title: 'Cuidados em Casa',
      description: 'Armazenamento e uso seguro.',
      tone: 'teal' as const,
      icon: <HospitalShieldIcon className="w-7 h-7" />,
      onClick: () => onNavigateTab('mais'),
    },
  ];

  return (
    <div className="space-y-7 pb-10 max-w-5xl mx-auto">
      {/* Large Rounded Search Bar */}
      <section className="space-y-3.5">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
          Qual remédio você quer entender?
        </h1>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar remédio..."
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 py-3.5 pl-12 pr-11 text-sm sm:text-base leading-normal text-slate-900 dark:text-white placeholder:text-slate-400 shadow-xs focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-600/15 transition"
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

        {/* Live Search Results */}
        {searchQuery.trim().length > 0 && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {quickResults.length > 0 ? (
              quickResults.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => {
                    onSelectMedication(med);
                    setSearchQuery('');
                  }}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition min-h-[58px]"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <PastelIconBox tone="coral" size="sm">
                      <BicolorCapsuleIcon className="w-5 h-5" />
                    </PastelIconBox>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white break-words">
                        {formatMedicationTitleCase(med.name)}
                      </p>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                        {formatMedicationTitleCase(med.activePrinciple || med.therapeuticClass)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))
            ) : (
              <div className="p-5 text-center space-y-2">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Não encontramos "{searchQuery}" na busca rápida.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigateTab('remedios')}
                  className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
                >
                  Ver lista completa de remédios
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Primary Uniform Modular Cards Grid */}
      <section className="space-y-3.5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
          Acesso Rápido
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {mainCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={card.onClick}
              className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 text-left shadow-xs hover:shadow-sm hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col justify-between gap-4 min-h-[156px]"
            >
              <div className="space-y-3.5">
                <PastelIconBox tone={card.tone} size="md">
                  {card.icon}
                </PastelIconBox>
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug tracking-tight break-words">
                    {card.title}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug line-clamp-1">
                    {card.description}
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

      {/* Atalhos por problema — Uniform Modular Cards */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
            Atalhos por problema
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab('remedios')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Ver todos
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {PATIENT_PROBLEM_SHORTCUTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectProblemShortcut(item.id)}
              className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 text-left shadow-xs hover:shadow-sm hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col justify-between gap-3.5 min-h-[148px]"
            >
              <div className="space-y-3">
                <PastelIconBox tone={PROBLEM_TONE_MAP[item.id] || 'emerald'} size="sm">
                  <ProblemShortcutColorIcon id={item.id} className="w-6 h-6" />
                </PastelIconBox>
                <div className="space-y-1 min-w-0">
                  <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug break-words">
                    {item.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-1">
                    {item.description}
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

      {/* Favoritos & Recentes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Favoritos */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HeartFavoriteColorIcon className="w-5 h-5" />
              <span>Favoritos</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('meus-remedios')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Gerenciar
            </button>
          </div>

          {favoriteMeds.length > 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
              {favoriteMeds.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => onSelectMedication(med)}
                  className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition min-h-[60px]"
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
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 text-center shadow-xs">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Toque no coração de um remédio para salvá-lo aqui.
              </p>
            </div>
          )}
        </section>

        {/* Recentes */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ClockHistoryColorIcon className="w-5 h-5" />
              <span>{recents.length > 0 ? 'Vistos recentemente' : 'Mais consultados'}</span>
            </h2>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
            {recentMeds.map((med) => (
              <button
                key={med.id}
                type="button"
                onClick={() => onSelectMedication(med)}
                className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition min-h-[60px]"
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
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
