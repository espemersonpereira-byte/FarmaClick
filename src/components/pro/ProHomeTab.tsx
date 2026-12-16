import React, { useState, useMemo } from 'react';
import {
  Search,
  Pill,
  ArrowLeftRight,
  ShieldCheck,
  QrCode,
  Building2,
  ClipboardCheck,
  FileText,
  BookOpenCheck,
  GraduationCap,
  Heart,
  Clock,
  ChevronRight,
  AlertCircle,
  ScanLine,
  X,
} from 'lucide-react';
import { Medication } from '../../data/medications';
import { getRealisticTarjaBadge } from '../CapsuleLogo';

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
    const defaults = ['Dipirona Monoidratada', 'Amoxicilina + Clavulanato', 'Rivotril', 'Losartana'];
    for (const dn of defaults) {
      const m = medications.find((x) => x.name.toLowerCase().includes(dn.toLowerCase()));
      if (m && !out.some((o) => o.id === m.id)) out.push(m);
    }
    return out.slice(0, 4);
  }, [medications, recents]);

  const quickModules = [
    {
      id: 'farmacos',
      title: 'Fármacos ANVISA',
      subtitle: 'Bulas, posologia e gravidez',
      icon: Pill,
      accent: 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400',
      onClick: () => onNavigateTab('farmacos'),
    },
    {
      id: 'ocr',
      title: 'Escanear Prescrição (OCR)',
      subtitle: 'Análise clínica e alergias',
      icon: ScanLine,
      accent: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400',
      onClick: onOpenInteractionsOcr,
    },
    {
      id: 'interacoes',
      title: 'Interações Clínicas',
      subtitle: 'Gravidade, efeito e mecanismo',
      icon: ArrowLeftRight,
      accent: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400',
      onClick: () => onNavigateTab('interacoes'),
    },
    {
      id: 'controlados',
      title: 'Controlados 344/98',
      subtitle: 'Cor da receita e checklist',
      icon: ShieldCheck,
      accent: 'bg-zinc-100 dark:bg-slate-800 text-zinc-900 dark:text-slate-200',
      onClick: () => onNavigateTab('controlados'),
    },
    {
      id: 'sncr',
      title: 'SNCR e Receita Digital',
      subtitle: 'Validação ITI e fluxo prático',
      icon: QrCode,
      accent: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400',
      onClick: () => onOpenMoreSubView('sncr'),
    },
    {
      id: 'hospital',
      title: 'Hospital (UTI / ER / CC)',
      subtitle: 'Diluição, MPP e monitorização',
      icon: Building2,
      accent: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400',
      onClick: () => onOpenMoreSubView('hospital'),
    },
    {
      id: 'receitas',
      title: 'Receitas Salvas',
      subtitle: `${savedPrescriptionsCount} analisada(s)`,
      icon: FileText,
      accent: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400',
      onClick: () => onOpenMoreSubView('receitas'),
    },
    {
      id: 'intervencoes',
      title: 'Intervenções',
      subtitle:
        pendingInterventionsCount > 0
          ? `${pendingInterventionsCount} pendente(s)`
          : 'Registro farmacêutico',
      icon: ClipboardCheck,
      accent: 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400',
      onClick: () => onOpenMoreSubView('intervencoes'),
    },
    {
      id: 'casos',
      title: 'Casos Clínicos',
      subtitle: 'Prática e conduta comentada',
      icon: BookOpenCheck,
      accent: 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400',
      onClick: () => onOpenMoreSubView('casos'),
    },
    {
      id: 'quiz',
      title: 'Questões / Quiz',
      subtitle: 'Treino de farmacologia e 344',
      icon: GraduationCap,
      accent: 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400',
      onClick: () => onOpenMoreSubView('quiz'),
    },
  ];

  return (
    <div className="space-y-6 pb-8 max-w-6xl mx-auto">
      {/* Clinical Disclaimer Notice */}
      <div className="rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 px-4 py-3 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm font-medium text-blue-950 dark:text-blue-100 leading-snug">
          Confira sempre a bula oficial, o protocolo institucional e a prescrição médica.
        </p>
      </div>

      {/* Fast Clinical Search */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Início Clínico
          </h1>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {medications.length.toLocaleString('pt-BR')} fármacos ANVISA
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar fármaco, princípio ativo ou classe..."
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 py-3.5 pl-11 pr-11 text-sm sm:text-base leading-normal text-slate-900 dark:text-white placeholder:text-slate-400 shadow-xs focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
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
                    className="w-full px-4 py-3.5 text-left flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white break-words">
                        {med.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 break-words mt-0.5">
                        {med.activePrinciple || med.therapeuticClass}
                      </p>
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

      {/* Quick Access Modules Grid */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Módulos Clínicos
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={mod.onClick}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 text-left shadow-xs hover:border-blue-500 dark:hover:border-blue-500 transition flex flex-col justify-between gap-3 min-h-[118px]"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${mod.accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 leading-snug transition">
                    {mod.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-snug">
                    {mod.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Favorites & History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Favorites */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-500" />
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
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                        {med.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {med.activePrinciple || med.therapeuticClass}
                      </p>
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
              <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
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
                  className="w-full px-4 py-3.5 text-left flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white break-words">
                      {med.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 break-words mt-0.5">
                      {med.activePrinciple || med.therapeuticClass}
                    </p>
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
