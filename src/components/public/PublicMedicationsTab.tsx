import React, { useState, useMemo, useEffect } from 'react';
import { Search, Heart, ChevronRight, X } from 'lucide-react';
import { Medication, formatMedicationTitleCase } from '../../data/medications';
import {
  PATIENT_CLASS_CATEGORIES,
  PATIENT_PROBLEM_SHORTCUTS,
  matchesPatientKeywords,
} from '../../data/patientGuidance';
import { PastelIconBox, BicolorCapsuleIcon } from '../ColoredIcons';

interface PublicMedicationsTabProps {
  medications: Medication[];
  favorites: string[];
  onToggleFavorite: (medName: string) => void;
  onSelectMedication: (med: Medication) => void;
  initialProblemId?: string | null;
  onClearInitialProblem?: () => void;
}

export const PublicMedicationsTab: React.FC<PublicMedicationsTabProps> = ({
  medications,
  favorites,
  onToggleFavorite,
  onSelectMedication,
  initialProblemId,
  onClearInitialProblem,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState<string>('todos');
  const [activeProblemId, setActiveProblemId] = useState<string | null>(initialProblemId || null);
  const [visibleCount, setVisibleCount] = useState(40);

  useEffect(() => {
    if (initialProblemId) {
      setActiveProblemId(initialProblemId);
      setSelectedClass('todos');
      setVisibleCount(40);
    }
  }, [initialProblemId]);

  const activeProblem = useMemo(
    () => PATIENT_PROBLEM_SHORTCUTS.find((p) => p.id === activeProblemId) || null,
    [activeProblemId]
  );

  const filteredMeds = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const classObj = PATIENT_CLASS_CATEGORIES.find((c) => c.id === selectedClass);

    return medications.filter((med) => {
      const matchesQuery =
        !q ||
        med.name.toLowerCase().includes(q) ||
        (med.activePrinciple && med.activePrinciple.toLowerCase().includes(q)) ||
        med.brandNames.some((b) => b.toLowerCase().includes(q)) ||
        med.therapeuticClass.toLowerCase().includes(q);

      const matchesClass =
        !classObj || classObj.id === 'todos'
          ? true
          : matchesPatientKeywords(med, classObj.keywords);

      const matchesProblem = activeProblem
        ? matchesPatientKeywords(med, activeProblem.keywords)
        : true;

      return matchesQuery && matchesClass && matchesProblem;
    });
  }, [medications, searchTerm, selectedClass, activeProblem]);

  const displayedMeds = useMemo(
    () => filteredMeds.slice(0, visibleCount),
    [filteredMeds, visibleCount]
  );

  const clearProblemFilter = () => {
    setActiveProblemId(null);
    onClearInitialProblem?.();
  };

  return (
    <div className="space-y-5 pb-8 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <PastelIconBox tone="coral" size="sm">
            <BicolorCapsuleIcon className="w-6 h-6" />
          </PastelIconBox>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Remédios
          </h1>
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {filteredMeds.length.toLocaleString('pt-BR')} encontrados
        </span>
      </div>

      {/* Large Rounded Search Input */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setVisibleCount(40);
          }}
          placeholder="Buscar remédio..."
          className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 py-3.5 pl-12 pr-11 text-sm sm:text-base leading-normal text-slate-900 dark:text-white placeholder:text-slate-400 shadow-xs focus:border-blue-600 dark:focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm('')}
            aria-label="Limpar busca"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Active Problem Filter Banner */}
      {activeProblem && (
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 px-4 py-3">
          <div className="text-sm text-blue-900 dark:text-blue-200">
            Mostrando remédios para <strong>{activeProblem.label}</strong>
          </div>
          <button
            type="button"
            onClick={clearProblemFilter}
            className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-slate-900 px-3 py-1 text-xs font-semibold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-3.5 h-3.5" />
            <span>Limpar</span>
          </button>
        </div>
      )}

      {/* Pill-shaped Class Filters */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {PATIENT_CLASS_CATEGORIES.map((cat) => {
          const isActive = selectedClass === cat.id && !activeProblem;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                clearProblemFilter();
                setSelectedClass(cat.id);
                setVisibleCount(40);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition min-h-[40px] ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200/90 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Simple Patient Cards */}
      {displayedMeds.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayedMeds.map((med) => {
            const fav = favorites.some((f) => f.toLowerCase() === med.name.toLowerCase());
            return (
              <div
                key={med.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:border-blue-400 dark:hover:border-blue-500 transition flex items-center justify-between gap-2 p-4"
              >
                <button
                  type="button"
                  onClick={() => onSelectMedication(med)}
                  className="min-w-0 flex-1 text-left flex items-center gap-3"
                >
                  <PastelIconBox tone="coral" size="sm">
                    <BicolorCapsuleIcon className="w-5 h-5" />
                  </PastelIconBox>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-base font-bold text-slate-900 dark:text-white leading-snug break-words">
                      {formatMedicationTitleCase(med.name)}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 break-words leading-snug">
                      {formatMedicationTitleCase(med.activePrinciple || med.therapeuticClass)}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(med.name)}
                    aria-label={fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        fav
                          ? 'fill-rose-500 text-rose-500'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectMedication(med)}
                    aria-label={`Abrir ${med.name}`}
                    className="min-h-[44px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 text-center space-y-2 shadow-xs">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            Nenhum remédio encontrado
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Tente outro nome ou limpe os filtros acima.
          </p>
        </div>
      )}

      {filteredMeds.length > visibleCount && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 40)}
            className="rounded-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition shadow-xs"
          >
            Mostrar mais remédios
          </button>
        </div>
      )}
    </div>
  );
};
