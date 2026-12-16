import React from 'react';
import {
  X,
  Heart,
  Plus,
  Check,
  Clock,
  Utensils,
  ShieldAlert,
  Wine,
  Pill,
  AlertTriangle,
  PhoneCall,
  BookOpen,
  CheckCircle2,
  Info,
} from 'lucide-react';
import { Medication } from '../../data/medications';
import { getPatientMedicationGuide } from '../../data/patientGuidance';
import { getRealisticTarjaBadge } from '../CapsuleLogo';
import { useSwipeBackInterceptor } from '../SwipeBackContainer';

function getPatientTarjaExplanation(tarja: Medication['tarja']): {
  title: string;
  description: string;
  cardClassName: string;
} {
  if (tarja === 'Preta') {
    return {
      title: 'Exige acompanhamento médico rigoroso',
      description:
        'Venda somente com prescrição especial retida na farmácia. Não use por conta própria nem interrompa o uso sem falar com seu médico.',
      cardClassName:
        'bg-zinc-50 dark:bg-zinc-900/80 border-zinc-300 dark:border-zinc-700',
    };
  }
  if (tarja === 'Vermelha (Retém Receita)') {
    return {
      title: 'Precisa de receita retida na farmácia',
      description:
        'Venda sob prescrição médica com retenção da receita na farmácia. Use somente conforme orientação do seu médico.',
      cardClassName:
        'bg-red-50/70 dark:bg-red-950/35 border-red-200 dark:border-red-900/80',
    };
  }
  if (tarja === 'Vermelha') {
    return {
      title: 'Precisa de prescrição médica',
      description:
        'Medicamento vendido sob prescrição médica. Utilize apenas com indicação e acompanhamento de um profissional de saúde.',
      cardClassName:
        'bg-red-50/60 dark:bg-red-950/30 border-red-200/90 dark:border-red-900/70',
    };
  }
  if (tarja === 'Livre') {
    return {
      title: 'Venda livre (sem receita)',
      description:
        'Pode ser adquirido na farmácia sem prescrição médica. Mesmo assim, confira os cuidados abaixo e tire dúvidas com o farmacêutico.',
      cardClassName:
        'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/70',
    };
  }
  return {
    title: 'Confirme na embalagem ou bula',
    description:
      'A tarja deste medicamento não está confirmada nesta ficha resumida. Verifique na caixa ou pergunte ao farmacêutico se exige receita.',
    cardClassName:
      'bg-slate-100/80 dark:bg-slate-900 border-slate-200 dark:border-slate-800',
  };
}

interface PublicMedicationDetailModalProps {
  medication: Medication | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (medName: string) => void;
  isInMyMeds: boolean;
  onAddToMyMeds: (med: Medication) => void;
}

export const PublicMedicationDetailModal: React.FC<PublicMedicationDetailModalProps> = ({
  medication,
  onClose,
  isFavorite,
  onToggleFavorite,
  isInMyMeds,
  onAddToMyMeds,
}) => {
  useSwipeBackInterceptor(Boolean(medication), onClose);

  if (!medication) return null;

  const guide = getPatientMedicationGuide(medication);
  const tarjaBadge = getRealisticTarjaBadge(medication);
  const tarjaInfo = getPatientTarjaExplanation(medication.tarja);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-t-3xl sm:rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Mobile Handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center bg-white dark:bg-slate-900">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Sticky Modal Header */}
        <div className="bg-white dark:bg-slate-900 px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug break-words">
              {medication.name}
            </h2>
            {medication.activePrinciple &&
              medication.activePrinciple.toLowerCase() !== medication.name.toLowerCase() && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                  Princípio ativo: {medication.activePrinciple}
                </p>
              )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Plain-Language Body (ZERO doses) */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {/* Tarja & Tipo de Venda (Linguagem Simples) */}
          <section className={`rounded-2xl border p-4 space-y-2 ${tarjaInfo.cardClassName}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs leading-tight whitespace-nowrap ${tarjaBadge.className}`}
              >
                {tarjaBadge.label}
              </span>
              <span className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {tarjaInfo.title}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {tarjaInfo.description}
            </p>
          </section>

          {/* Quick Actions: Favorite + Add to My Meds */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onToggleFavorite(medication.name)}
              className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold border transition min-h-[48px] ${
                isFavorite
                  ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-600 text-rose-600 dark:fill-rose-400 dark:text-rose-400' : ''}`} />
              <span>{isFavorite ? 'Salvo nos favoritos' : 'Salvar nos favoritos'}</span>
            </button>

            <button
              type="button"
              onClick={() => onAddToMyMeds(medication)}
              disabled={isInMyMeds}
              className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition min-h-[48px] ${
                isInMyMeds
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isInMyMeds ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{isInMyMeds ? 'Em Meus remédios' : 'Adicionar a Meus remédios'}</span>
            </button>
          </div>

          {/* 1. Para que serve */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-2">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Para que serve</span>
            </h3>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {guide.paraQueServe}
            </p>
          </section>

          {/* 2. Como tomar do jeito certo (sem dose) */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3.5">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Como tomar do jeito certo</span>
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {guide.comoTomar.resumo}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-3.5 space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                  <Utensils className="w-3.5 h-3.5" /> Com comida ou jejum
                </span>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {guide.comoTomar.alimento}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-3.5 space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                  <Clock className="w-3.5 h-3.5" /> Melhor horário
                </span>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {guide.comoTomar.horario}
                </p>
              </div>
            </div>
            <ul className="space-y-2 pt-1">
              {guide.comoTomar.dicas.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 3. O que evitar misturar */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>O que evitar misturar</span>
            </h3>
            <div className="space-y-2.5">
              <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300 flex items-center gap-1.5 mb-1">
                  <Pill className="w-3.5 h-3.5" /> Outros remédios
                </p>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {guide.oQueEvitar.medicamentos}
                </p>
              </div>
              <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wide text-rose-800 dark:text-rose-300 flex items-center gap-1.5 mb-1">
                  <Wine className="w-3.5 h-3.5" /> Bebidas alcoólicas
                </p>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  {guide.oQueEvitar.alcool}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-3.5">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1">
                  <Utensils className="w-3.5 h-3.5" /> Alimentos e bebidas
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {guide.oQueEvitar.alimentos}
                </p>
              </div>
            </div>
          </section>

          {/* 4. Quem deve ter cuidado */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Quem deve ter cuidado</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {guide.quemDeveTerCuidado.map((item) => {
                const badgeStyle =
                  item.status === 'risco'
                    ? 'bg-red-600 text-white'
                    : item.status === 'cuidado'
                      ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200'
                      : 'bg-emerald-600 text-white';
                const badgeText =
                  item.status === 'risco'
                    ? 'Atenção / Risco'
                    : item.status === 'cuidado'
                      ? 'Cuidado'
                      : 'Compatível';
                return (
                  <div
                    key={item.group}
                    className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 p-3.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.group}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold shrink-0 ${badgeStyle}`}>
                        {badgeText}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. Efeitos comuns */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-2.5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Efeitos comuns
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {guide.efeitosComuns.map((ef, idx) => (
                <li key={idx}>{ef}</li>
              ))}
            </ul>
          </section>

          {/* 6. Quando procurar ajuda */}
          <section className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-4 sm:p-5 space-y-2.5">
            <h3 className="flex items-center gap-2 text-base font-bold text-red-900 dark:text-red-200">
              <PhoneCall className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              <span>Quando procurar ajuda médica</span>
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-sm text-red-900/90 dark:text-red-200/90 leading-relaxed">
              {guide.quandoProcurarAjuda.map((sign, idx) => (
                <li key={idx}>{sign}</li>
              ))}
            </ul>
          </section>

          {/* 7. Aviso educativo e fonte/bula */}
          <div className="rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Aviso educativo • Fonte ANVISA
              </p>
              <p>{guide.fonteBula}</p>
              <p>
                Por segurança, este modo não exibe doses. Siga sempre a receita médica e tire dúvidas com seu farmacêutico.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
