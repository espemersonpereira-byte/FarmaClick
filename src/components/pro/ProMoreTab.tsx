import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Search,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Activity,
  RotateCcw,
  LogIn,
} from 'lucide-react';
import { Medication, InterventionLog, formatMedicationTitleCase } from '../../data/medications';
import {
  SNCR_GUIDE_SECTIONS,
  SNCR_DISPENSING_FLOW,
  HOSPITAL_MEDICATIONS,
  HospitalSector,
  CLINICAL_CASES,
  CLINICAL_QUIZ_QUESTIONS,
} from '../../data/professionalModules';
import { PrescriptionsTab, SavedPrescription } from '../PrescriptionsTab';
import { InterventionsTab } from '../InterventionsTab';
import { ProfileTab } from '../ProfileTab';
import { ProMoreSubView } from './ProHomeTab';
import { useSwipeBackInterceptor } from '../SwipeBackContainer';
import { getRealisticTarjaBadge } from '../CapsuleLogo';
import {
  PastelIconBox,
  SncrDigitalRxIcon,
  HospitalShieldIcon,
  SavedRxFolderIcon,
  InterventionCheckIcon,
  ClinicalCasesIcon,
  QuizMedalIcon,
  HeartFavoriteColorIcon,
  ClockHistoryColorIcon,
  ProStethoscopeColorIcon,
  SettingsGearColorIcon,
  PatientAvatarColorIcon,
  BicolorCapsuleIcon,
} from '../ColoredIcons';

interface UserProfile {
  id?: string;
  name: string;
  email?: string;
  password?: string;
  profession: string;
  workplace: string;
  registrationNumber: string;
  avatarUrl: string;
}

interface ProMoreTabProps {
  subView: ProMoreSubView;
  setSubView: (v: ProMoreSubView) => void;
  medications: Medication[];
  favorites: string[];
  recents: string[];
  onSelectMedication: (med: Medication) => void;
  prescriptions: SavedPrescription[];
  onDeletePrescription: (id: string) => void;
  onOpenPrescriptionInInteractions: (p: SavedPrescription) => void;
  onGoToNewPrescription: () => void;
  interventions: InterventionLog[];
  onAddIntervention: (log: InterventionLog) => void;
  onDeleteIntervention: (id: string) => void;
  onUpdateInterventionStatus: (id: string, status: 'Aceita' | 'Pendente' | 'Rejeitada') => void;
  userProfile: UserProfile | null;
  onUpdateProfile: (profile: UserProfile) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  onOpenLoginScreen: () => void;
  onOpenSettings: () => void;
  onSwitchToPublic: () => void;
}

export const ProMoreTab: React.FC<ProMoreTabProps> = ({
  subView,
  setSubView,
  medications,
  favorites,
  recents,
  onSelectMedication,
  prescriptions,
  onDeletePrescription,
  onOpenPrescriptionInInteractions,
  onGoToNewPrescription,
  interventions,
  onAddIntervention,
  onDeleteIntervention,
  onUpdateInterventionStatus,
  userProfile,
  onUpdateProfile,
  onLogout,
  onDeleteAccount,
  onOpenLoginScreen,
  onOpenSettings,
  onSwitchToPublic,
}) => {
  // SNCR state
  const [sncrSearch, setSncrSearch] = useState('');
  // Hospital state
  const [hospitalSector, setHospitalSector] = useState<'Todos' | HospitalSector>('Todos');
  const [hospitalSearch, setHospitalSearch] = useState('');
  // Clinical cases state
  const [revealedCaseIds, setRevealedCaseIds] = useState<Record<string, boolean>>({});
  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  useSwipeBackInterceptor(subView !== 'hub', () => setSubView('hub'));

  const filteredSncr = useMemo(() => {
    const q = sncrSearch.trim().toLowerCase();
    if (!q) return SNCR_GUIDE_SECTIONS;
    return SNCR_GUIDE_SECTIONS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.bullets.some((b) => b.toLowerCase().includes(q))
    );
  }, [sncrSearch]);

  const filteredHospital = useMemo(() => {
    const q = hospitalSearch.trim().toLowerCase();
    return HOSPITAL_MEDICATIONS.filter((item) => {
      const matchesSector =
        hospitalSector === 'Todos' || item.sectors.includes(hospitalSector);
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.therapeuticClass.toLowerCase().includes(q) ||
        item.dilutionAndInfusion.toLowerCase().includes(q);
      return matchesSector && matchesSearch;
    });
  }, [hospitalSector, hospitalSearch]);

  const favoriteMeds = useMemo(
    () =>
      favorites
        .map((n) => medications.find((m) => m.name.toLowerCase() === n.toLowerCase()))
        .filter((m): m is Medication => Boolean(m)),
    [medications, favorites]
  );

  const recentMeds = useMemo(
    () =>
      recents
        .map((n) => medications.find((m) => m.name.toLowerCase() === n.toLowerCase()))
        .filter((m): m is Medication => Boolean(m)),
    [medications, recents]
  );

  const quizScore = useMemo(() => {
    let correct = 0;
    let answered = 0;
    for (const q of CLINICAL_QUIZ_QUESTIONS) {
      if (quizAnswers[q.id] !== undefined) {
        answered++;
        if (quizAnswers[q.id] === q.correctIndex) correct++;
      }
    }
    return { correct, answered, total: CLINICAL_QUIZ_QUESTIONS.length };
  }, [quizAnswers]);

  const BackHeader = ({ title }: { title: string }) => (
    <div className="flex flex-wrap items-center gap-2.5 mb-4">
      <button
        type="button"
        onClick={() => setSubView('hub')}
        className="inline-flex items-center gap-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[40px] shrink-0"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Mais</span>
      </button>
      <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug break-words min-w-0 flex-1">
        {title}
      </h1>
    </div>
  );

  // SUBVIEW: SNCR & RECEITAS ELETRÔNICAS
  if (subView === 'sncr') {
    return (
      <div className="space-y-5 pb-20 max-w-4xl mx-auto">
        <BackHeader title="SNCR e Receitas Eletrônicas" />

        <div className="rounded-2xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900 px-4 py-3 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-950 dark:text-blue-100">
            Confira sempre a bula oficial, o protocolo institucional, as notas técnicas vigentes da ANVISA/VISA e a prescrição médica.
          </p>
        </div>

        {/* Search in SNCR Guide */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={sncrSearch}
            onChange={(e) => setSncrSearch(e.target.value)}
            placeholder="Buscar no guia SNCR..."
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 py-3.5 pl-12 pr-4 text-sm sm:text-base leading-normal text-slate-900 dark:text-white placeholder:text-slate-400 shadow-xs focus:border-blue-600 focus:outline-none"
          />
        </div>

        {/* Step-by-Step Dispensing Flow */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Fluxo Prático de Dispensação Eletrônica
          </h2>
          <ol className="space-y-3.5">
            {SNCR_DISPENSING_FLOW.map((item) => (
              <li key={item.step} className="flex items-start gap-3.5">
                <span className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {item.step}
                </span>
                <div className="space-y-1 min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white leading-snug break-words">
                    {item.title}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                    {item.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Practical Guide Sections */}
        <div className="space-y-4">
          {filteredSncr.map((sec) => (
            <article
              key={sec.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-900 px-3 py-0.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  {sec.category}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug break-words">
                {sec.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                {sec.summary}
              </p>
              <ul className="list-disc pl-5 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed break-words">
                {sec.bullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // SUBVIEW: HOSPITAL (UTI, EMERGÊNCIA, CENTRO CIRÚRGICO)
  if (subView === 'hospital') {
    const sectors: Array<'Todos' | HospitalSector> = [
      'Todos',
      'UTI',
      'Emergência',
      'Centro Cirúrgico',
    ];
    return (
      <div className="space-y-5 pb-20 max-w-5xl mx-auto">
        <BackHeader title="Hospital • UTI, Emergência e CC" />

        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 px-4 py-3 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-950 dark:text-amber-100 leading-snug">
            Doses e diluições de referência para conferência rápida. Confira sempre a bula oficial, o protocolo institucional e a prescrição médica.
          </p>
        </div>

        {/* Search + Sector Pill Filters */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            value={hospitalSearch}
            onChange={(e) => setHospitalSearch(e.target.value)}
            placeholder="Buscar fármaco hospitalar..."
            className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 py-3.5 pl-11 pr-4 text-sm sm:text-base leading-normal text-slate-900 dark:text-white placeholder:text-slate-400 shadow-xs focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {sectors.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setHospitalSector(sec)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition min-h-[40px] ${
                hospitalSector === sec
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filteredHospital.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {item.isHighAlert && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      <ShieldAlert className="w-3 h-3" />
                      Alta Vigilância (MPP)
                    </span>
                  )}
                  {item.sectors.map((s) => (
                    <span
                      key={s}
                      className="rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {item.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.therapeuticClass}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-3.5 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    Dose de Referência
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                    {item.referenceDose}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-3.5 space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                    Diluição e Infusão
                  </p>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                    {item.dilutionAndInfusion}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/35 border border-rose-200/80 dark:border-rose-900 p-3.5 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                    Riscos Principais
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-800 dark:text-slate-200 leading-relaxed">
                    {item.risks.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-900 p-3.5 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    O que Monitorar
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-800 dark:text-slate-200 leading-relaxed">
                    {item.monitoring.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // SUBVIEW: CASOS CLÍNICOS
  if (subView === 'casos') {
    return (
      <div className="space-y-5 pb-20 max-w-4xl mx-auto">
        <BackHeader title="Casos Clínicos" />
        <div className="space-y-4">
          {CLINICAL_CASES.map((c) => {
            const revealed = Boolean(revealedCaseIds[c.id]);
            return (
              <article
                key={c.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 px-3 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                    {c.area}
                  </span>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {c.difficulty}
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {c.title}
                </h2>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {c.patientSummary}
                </p>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-3.5 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Prescrição / Cenário
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-800 dark:text-slate-200">
                    {c.prescriptionSnippet.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Questões para raciocínio
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                    {c.questions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setRevealedCaseIds((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                  }
                  className="rounded-full bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-700 transition"
                >
                  {revealed ? 'Ocultar resolução clínica' : 'Ver resolução farmacêutica'}
                </button>

                {revealed && (
                  <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900 p-4 space-y-2.5 text-sm">
                    <p className="text-emerald-950 dark:text-emerald-200">
                      <strong>Problema identificado: </strong>
                      {c.resolution.mainProblem}
                    </p>
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                      <strong>Raciocínio clínico: </strong>
                      {c.resolution.clinicalRationale}
                    </p>
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                      <strong>Intervenção sugerida: </strong>
                      {c.resolution.suggestedIntervention}
                    </p>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      <strong>Monitorização: </strong>
                      {c.resolution.monitoringPlan}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // SUBVIEW: QUIZ / QUESTÕES
  if (subView === 'quiz') {
    return (
      <div className="space-y-5 pb-20 max-w-4xl mx-auto">
        <BackHeader title="Questões • Farmacologia e 344" />

        {/* Score Header */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Desempenho atual
            </p>
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              {quizScore.correct} acertos de {quizScore.answered} respondidas ({quizScore.total} questões)
            </p>
          </div>
          {quizScore.answered > 0 && (
            <button
              type="button"
              onClick={() => setQuizAnswers({})}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar quiz
            </button>
          )}
        </div>

        <div className="space-y-4">
          {CLINICAL_QUIZ_QUESTIONS.map((q, qIdx) => {
            const picked = quizAnswers[q.id];
            const isAnswered = picked !== undefined;
            return (
              <article
                key={q.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 px-3 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                    {q.topic}
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    Questão {qIdx + 1}/{CLINICAL_QUIZ_QUESTIONS.length}
                  </span>
                </div>

                <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {q.question}
                </h2>

                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = picked === oIdx;
                    const isCorrectOption = oIdx === q.correctIndex;
                    let styleClass =
                      'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-blue-500';
                    if (isAnswered) {
                      if (isCorrectOption) {
                        styleClass =
                          'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (isSelected && !isCorrectOption) {
                        styleClass =
                          'bg-red-50 dark:bg-red-950/50 border-red-500 text-red-900 dark:text-red-200';
                      }
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                        className={`w-full rounded-xl border p-3.5 text-left text-sm flex items-center justify-between gap-2 transition ${styleClass}`}
                      >
                        <span>{opt}</span>
                        {isAnswered && isCorrectOption && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                        {isAnswered && isSelected && !isCorrectOption && (
                          <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong className="text-slate-900 dark:text-white">Comentário: </strong>
                    {q.explanation}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // SUBVIEW: RECEITAS SALVAS (PRESERVED)
  if (subView === 'receitas') {
    return (
      <div className="max-w-5xl mx-auto">
        <BackHeader title="Receitas Salvas" />
        <div className="fc-legacy-surface">
          <PrescriptionsTab
            prescriptions={prescriptions}
            onDeletePrescription={onDeletePrescription}
            onOpenInInteractions={onOpenPrescriptionInInteractions}
            onGoToNewPrescription={onGoToNewPrescription}
          />
        </div>
      </div>
    );
  }

  // SUBVIEW: INTERVENÇÕES FARMACÊUTICAS (PRESERVED)
  if (subView === 'intervencoes') {
    return (
      <div className="max-w-5xl mx-auto">
        <BackHeader title="Intervenções Farmacêuticas" />
        <div className="fc-legacy-surface">
          <InterventionsTab
            interventions={interventions}
            onAddIntervention={onAddIntervention}
            onDeleteIntervention={onDeleteIntervention}
            onUpdateStatus={onUpdateInterventionStatus}
            userProfile={userProfile || undefined}
          />
        </div>
      </div>
    );
  }

  // SUBVIEW: FAVORITOS E HISTÓRICO
  if (subView === 'favoritos') {
    return (
      <div className="space-y-6 pb-20 max-w-4xl mx-auto">
        <BackHeader title="Favoritos e Histórico" />
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HeartFavoriteColorIcon className="w-5 h-5" />
            <span>Favoritos ({favoriteMeds.length})</span>
          </h2>
          {favoriteMeds.length > 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
              {favoriteMeds.map((med) => {
                const tarja = getRealisticTarjaBadge(med);
                return (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => onSelectMedication(med)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <PastelIconBox tone="coral" size="sm">
                        <BicolorCapsuleIcon className="w-5 h-5" />
                      </PastelIconBox>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-900 dark:text-white break-words">
                          {formatMedicationTitleCase(med.name)}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {formatMedicationTitleCase(med.activePrinciple || med.therapeuticClass)}
                        </p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] ${tarja.className}`}>
                      {tarja.label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Nenhum fármaco favoritado ainda.
            </div>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ClockHistoryColorIcon className="w-5 h-5" />
            <span>Histórico Recente ({recentMeds.length})</span>
          </h2>
          {recentMeds.length > 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
              {recentMeds.map((med) => (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => onSelectMedication(med)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <PastelIconBox tone="coral" size="sm">
                      <BicolorCapsuleIcon className="w-5 h-5" />
                    </PastelIconBox>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 dark:text-white break-words">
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
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Os fármacos consultados aparecerão aqui.
            </div>
          )}
        </section>
      </div>
    );
  }

  // SUBVIEW: CONTA / PERFIL PROFISSIONAL
  if (subView === 'conta') {
    return (
      <div className="max-w-3xl mx-auto">
        <BackHeader title="Conta Profissional" />
        {userProfile ? (
          <div className="fc-legacy-surface">
            <ProfileTab
              userProfile={userProfile}
              onUpdateProfile={onUpdateProfile}
              onLogout={onLogout}
              onDeleteAccount={onDeleteAccount}
            />
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center shadow-xs space-y-4">
            <div className="flex justify-center">
              <PastelIconBox tone="teal" size="lg">
                <ProStethoscopeColorIcon className="w-8 h-8" />
              </PastelIconBox>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Entrar na sua Conta Profissional
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              Faça login ou crie sua conta com CRF/CRM para assinar relatórios de análise de prescrição em PDF e manter receitas e intervenções separadas no seu perfil.
            </p>
            <button
              type="button"
              onClick={onOpenLoginScreen}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Entrar ou Criar Conta</span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // DEFAULT HUB VIEW ("Mais")
  const menuGroups = [
    {
      title: 'Clínica e Regulatório',
      items: [
        {
          id: 'sncr' as ProMoreSubView,
          title: 'SNCR e Receitas Eletrônicas',
          subtitle: 'Guia prático, busca, validação ITI e fluxo de dispensação',
          tone: 'teal' as const,
          icon: <SncrDigitalRxIcon className="w-6 h-6" />,
        },
        {
          id: 'hospital' as ProMoreSubView,
          title: 'Hospital (UTI, Emergência e CC)',
          subtitle: 'Doses de referência, diluição, riscos MPP e monitorização',
          tone: 'teal' as const,
          icon: <HospitalShieldIcon className="w-6 h-6" />,
        },
        {
          id: 'receitas' as ProMoreSubView,
          title: 'Receitas Salvas',
          subtitle: `${prescriptions.length} receita(s) analisada(s) e arquivada(s)`,
          tone: 'emerald' as const,
          icon: <SavedRxFolderIcon className="w-6 h-6" />,
        },
        {
          id: 'intervencoes' as ProMoreSubView,
          title: 'Intervenções Farmacêuticas',
          subtitle: `${interventions.length} registro(s) de acompanhamento`,
          tone: 'sky' as const,
          icon: <InterventionCheckIcon className="w-6 h-6" />,
        },
      ],
    },
    {
      title: 'Estudo e Consulta',
      items: [
        {
          id: 'casos' as ProMoreSubView,
          title: 'Casos Clínicos',
          subtitle: 'Cenários reais comentados de farmácia clínica e balcão',
          tone: 'indigo' as const,
          icon: <ClinicalCasesIcon className="w-6 h-6" />,
        },
        {
          id: 'quiz' as ProMoreSubView,
          title: 'Questões / Quiz',
          subtitle: 'Teste seus conhecimentos em farmacologia, 344 e SNCR',
          tone: 'amber' as const,
          icon: <QuizMedalIcon className="w-6 h-6" />,
        },
        {
          id: 'favoritos' as ProMoreSubView,
          title: 'Favoritos e Histórico',
          subtitle: `${favorites.length} favorito(s) • ${recents.length} recente(s)`,
          tone: 'rose' as const,
          icon: <HeartFavoriteColorIcon className="w-6 h-6" />,
        },
      ],
    },
  ];

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
        Mais • Área Profissional
      </h1>

      {menuGroups.map((group) => (
        <section key={group.title} className="space-y-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
            {group.title}
          </h2>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
            {group.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubView(item.id)}
                className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition min-h-[70px]"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <PastelIconBox tone={item.tone} size="sm">
                    {item.icon}
                  </PastelIconBox>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug break-words">
                      {item.title}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug break-words mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </section>
      ))}

      {/* Account & Preferences */}
      <section className="space-y-2.5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
          Conta e Preferências
        </h2>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setSubView('conta')}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition min-h-[70px]"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <PastelIconBox tone="teal" size="sm">
                <ProStethoscopeColorIcon className="w-6 h-6" />
              </PastelIconBox>
              <div className="min-w-0 flex-1">
                <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug break-words">
                  {userProfile ? userProfile.name : 'Entrar / Conta Profissional'}
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug break-words mt-0.5">
                  {userProfile
                    ? `${userProfile.profession} • ${userProfile.registrationNumber || userProfile.workplace}`
                    : 'Vincular CRF/CRM para salvar receitas e assinar PDFs'}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition min-h-[68px]"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <PastelIconBox tone="blue" size="sm">
                <SettingsGearColorIcon className="w-6 h-6" />
              </PastelIconBox>
              <div className="min-w-0 flex-1">
                <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug break-words">
                  Configurações
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug break-words mt-0.5">
                  Tema claro/escuro, tamanho da letra e notificações
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onSwitchToPublic}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition min-h-[68px]"
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <PastelIconBox tone="sky" size="sm">
                <PatientAvatarColorIcon className="w-6 h-6" />
              </PastelIconBox>
              <div className="min-w-0 flex-1">
                <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug break-words">
                  Trocar para Modo Público Comum
                </p>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug break-words mt-0.5">
                  Interface simplificada para pacientes
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </button>
        </div>
      </section>
    </div>
  );
};
