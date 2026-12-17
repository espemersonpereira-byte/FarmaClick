import React from 'react';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import {
  PastelIconBox,
  SettingsGearColorIcon,
  CareHeartBottleIcon,
  ClockHistoryColorIcon,
  HospitalShieldIcon,
} from '../ColoredIcons';

interface PublicMoreTabProps {
  onOpenSettings: () => void;
}

export const PublicMoreTab: React.FC<PublicMoreTabProps> = ({
  onOpenSettings,
}) => {
  const safetyTips = [
    {
      tone: 'emerald' as const,
      icon: <CareHeartBottleIcon className="w-6 h-6" />,
      title: 'Guarde em local fresco e seco',
      text: 'Evite guardar remédios no banheiro, perto do fogão ou dentro do carro. Calor e umidade estragam o medicamento.',
    },
    {
      tone: 'sky' as const,
      icon: <ClockHistoryColorIcon className="w-6 h-6" />,
      title: 'Confira sempre a validade',
      text: 'Nunca use remédios vencidos ou com cor, cheiro ou aspecto diferente do normal. Descarte em postos de coleta nas farmácias.',
    },
    {
      tone: 'teal' as const,
      icon: <HospitalShieldIcon className="w-6 h-6" />,
      title: 'Não se automedique',
      text: 'Mesmo remédios vendidos sem receita podem interagir com outros tratamentos ou causar alergias. Tire dúvidas com o farmacêutico.',
    },
  ];

  return (
    <div className="space-y-6 pb-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
        Mais
      </h1>

      {/* Main Actions (No direct switch to Professional Mode here) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition min-h-[70px]"
        >
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <PastelIconBox tone="blue" size="sm">
              <SettingsGearColorIcon className="w-6 h-6" />
            </PastelIconBox>
            <div className="min-w-0">
              <p className="text-base font-semibold text-slate-900 dark:text-white break-words">
                Configurações
              </p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 break-words mt-0.5">
                Tema claro/escuro, tamanho da letra, notificações e ajuda
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
        </button>
      </div>

      {/* Safe Use Tips */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Cuidados importantes em casa
        </h2>
        <div className="space-y-3.5">
          {safetyTips.map((tip) => (
            <div
              key={tip.title}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs flex items-start gap-3.5"
            >
              <PastelIconBox tone={tip.tone} size="sm">
                {tip.icon}
              </PastelIconBox>
              <div className="space-y-1 min-w-0 flex-1">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white break-words">
                  {tip.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                  {tip.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Educational Footer Notice */}
      <div className="rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          O Modo Paciente do FarmaClick tem finalidade educativa e informativa. Em caso de sintomas graves ou dúvidas sobre seu tratamento, procure um médico, farmacêutico ou serviço de saúde.
        </p>
      </div>
    </div>
  );
};
