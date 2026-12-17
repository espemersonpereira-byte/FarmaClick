import React, { useState, useMemo } from 'react';
import {
  Heart,
  Plus,
  Trash2,
  Search,
  ChevronRight,
  Clock,
  X,
} from 'lucide-react';
import { Medication, formatMedicationTitleCase } from '../../data/medications';
import { PersonalMedicationItem } from '../../utils/appPreferences';
import {
  PastelIconBox,
  CareHeartBottleIcon,
  BicolorCapsuleIcon,
  HeartFavoriteColorIcon,
} from '../ColoredIcons';

interface PublicMyMedsTabProps {
  medications: Medication[];
  favorites: string[];
  personalMeds: PersonalMedicationItem[];
  onToggleFavorite: (medName: string) => void;
  onAddPersonalMed: (item: PersonalMedicationItem) => void;
  onRemovePersonalMed: (id: string) => void;
  onSelectMedication: (med: Medication) => void;
}

const TIME_PERIODS: PersonalMedicationItem['timePeriod'][] = [
  'Manhã',
  'Tarde',
  'Noite',
  'Se necessário',
];

export const PublicMyMedsTab: React.FC<PublicMyMedsTabProps> = ({
  medications,
  favorites,
  personalMeds,
  onToggleFavorite,
  onAddPersonalMed,
  onRemovePersonalMed,
  onSelectMedication,
}) => {
  const [section, setSection] = useState<'lista' | 'favoritos'>('lista');
  const [showAddForm, setShowAddForm] = useState(false);
  const [medSearch, setMedSearch] = useState('');
  const [timePeriod, setTimePeriod] = useState<PersonalMedicationItem['timePeriod']>('Manhã');
  const [note, setNote] = useState('');

  const suggestions = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    return medications
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          (m.activePrinciple && m.activePrinciple.toLowerCase().includes(q))
      )
      .slice(0, 5);
  }, [medications, medSearch]);

  const favoriteMedObjects = useMemo(() => {
    return favorites
      .map((name) => medications.find((m) => m.name.toLowerCase() === name.toLowerCase()))
      .filter((m): m is Medication => Boolean(m));
  }, [medications, favorites]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = medSearch.trim();
    if (!cleanName) return;
    const match = medications.find((m) => m.name.toLowerCase() === cleanName.toLowerCase());
    onAddPersonalMed({
      id: `pm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      medId: match?.id,
      medName: match ? match.name : cleanName,
      activePrinciple: match?.activePrinciple,
      timePeriod,
      note: note.trim(),
      addedAt: new Date().toISOString(),
    });
    setMedSearch('');
    setNote('');
    setTimePeriod('Manhã');
    setShowAddForm(false);
  };

  const openMedByName = (name: string) => {
    const found = medications.find(
      (m) =>
        m.name.toLowerCase() === name.toLowerCase() ||
        m.name.toLowerCase().includes(name.toLowerCase())
    );
    if (found) onSelectMedication(found);
  };

  return (
    <div className="space-y-5 pb-20 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <PastelIconBox tone="emerald" size="sm">
            <CareHeartBottleIcon className="w-6 h-6" />
          </PastelIconBox>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
            Meus remédios
          </h1>
        </div>
        {section === 'lista' && (
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-700 transition shadow-xs min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Adicionar</span>
          </button>
        )}
      </div>

      {/* Pill Switcher */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSection('lista')}
          className={`rounded-full px-4 py-2.5 text-sm font-semibold border transition min-h-[44px] ${
            section === 'lista'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Minha lista ({personalMeds.length})
        </button>
        <button
          type="button"
          onClick={() => setSection('favoritos')}
          className={`rounded-full px-4 py-2.5 text-sm font-semibold border transition min-h-[44px] ${
            section === 'favoritos'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          Favoritos ({favoriteMedObjects.length})
        </button>
      </div>

      {/* Simple Add Personal Medication Form (NO patient registration, NO doses) */}
      {section === 'lista' && showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Adicionar à minha lista
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="relative space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Nome do remédio
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                required
                value={medSearch}
                onChange={(e) => setMedSearch(e.target.value)}
                placeholder="Buscar remédio..."
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-3 pl-10 pr-4 text-sm leading-normal text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
              />
            </div>
            {suggestions.length > 0 && (
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-sm">
                {suggestions.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMedSearch(m.name)}
                    className="w-full px-3.5 py-2.5 text-left text-sm text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Período em que costuma tomar
            </label>
            <div className="flex flex-wrap gap-2">
              {TIME_PERIODS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setTimePeriod(p)}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold border transition ${
                    timePeriod === p
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Lembrete pessoal (opcional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ex: Tomar antes do café da manhã"
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-3 px-3.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition"
          >
            Salvar na minha lista
          </button>
        </form>
      )}

      {/* Personal Meds List */}
      {section === 'lista' && (
        personalMeds.length > 0 ? (
          <div className="space-y-3">
            {personalMeds.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => openMedByName(item.medName)}
                  className="min-w-0 flex-1 text-left flex items-start gap-3"
                >
                  <PastelIconBox tone="coral" size="sm" className="mt-0.5">
                    <BicolorCapsuleIcon className="w-5 h-5" />
                  </PastelIconBox>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-slate-900 dark:text-white break-words">
                        {formatMedicationTitleCase(item.medName)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-900 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                        <Clock className="w-3 h-3" />
                        {item.timePeriod}
                      </span>
                    </div>
                    {item.note && (
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                        {item.note}
                      </p>
                    )}
                    <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                      Toque para ler como tomar e cuidados
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onRemovePersonalMed(item.id)}
                  aria-label={`Remover ${item.medName}`}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 dark:hover:text-rose-400 transition shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 text-center shadow-xs space-y-3">
            <div className="flex justify-center">
              <PastelIconBox tone="emerald" size="md">
                <CareHeartBottleIcon className="w-7 h-7" />
              </PastelIconBox>
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Sua lista pessoal está vazia
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
              Guarde aqui os remédios que você usa no dia a dia para consultar cuidados rapidamente, sem precisar preencher cadastro.
            </p>
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar primeiro remédio</span>
            </button>
          </div>
        )
      )}

      {/* Favorites List */}
      {section === 'favoritos' && (
        favoriteMedObjects.length > 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
            {favoriteMedObjects.map((med) => (
              <div
                key={med.id}
                className="p-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => onSelectMedication(med)}
                  className="min-w-0 flex-1 text-left flex items-center gap-3"
                >
                  <PastelIconBox tone="coral" size="sm">
                    <BicolorCapsuleIcon className="w-5 h-5" />
                  </PastelIconBox>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold text-slate-900 dark:text-white break-words">
                      {formatMedicationTitleCase(med.name)}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {formatMedicationTitleCase(med.activePrinciple || med.therapeuticClass)}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(med.name)}
                    aria-label="Remover dos favoritos"
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Heart className="w-5 h-5 fill-rose-500 text-rose-500" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectMedication(med)}
                    aria-label={`Abrir ${med.name}`}
                    className="min-h-[44px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-400"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-8 text-center shadow-xs space-y-2.5">
            <div className="flex justify-center">
              <PastelIconBox tone="rose" size="md">
                <HeartFavoriteColorIcon className="w-7 h-7" />
              </PastelIconBox>
            </div>
            <p className="text-base font-bold text-slate-900 dark:text-white">
              Nenhum favorito salvo ainda
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Toque no coração em qualquer remédio para encontrá-lo aqui depois.
            </p>
          </div>
        )
      )}
    </div>
  );
};
