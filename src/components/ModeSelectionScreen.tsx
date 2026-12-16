import React from 'react';
import { UserRound, Stethoscope, ChevronRight, Settings, ShieldCheck } from 'lucide-react';
import { CapsuleLogo } from './CapsuleLogo';

interface ModeSelectionScreenProps {
  onSelectPublic: () => void;
  onRequestProfessional: () => void;
  onOpenSettings: () => void;
}

export const ModeSelectionScreen: React.FC<ModeSelectionScreenProps> = ({
  onSelectPublic,
  onRequestProfessional,
  onOpenSettings,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between px-4 py-6 sm:py-10">
      {/* Top Bar with Settings Gear */}
      <div className="mx-auto w-full max-w-2xl flex items-center justify-end">
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Abrir configurações"
          className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[44px]"
        >
          <Settings className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <span>Configurações</span>
        </button>
      </div>

      {/* Main Centered Content */}
      <div className="mx-auto w-full max-w-2xl flex-1 flex flex-col justify-center py-6">
        <div className="text-center space-y-3 mb-8">
          <div className="flex justify-center">
            <CapsuleLogo size="xl" animated />
          </div>
          <p className="text-sm font-bold tracking-tight text-blue-600 dark:text-blue-400">
            FarmaClick
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
            Como você vai usar o FarmaClick?
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Paciente */}
          <button
            type="button"
            onClick={onSelectPublic}
            className="group text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-md transition-all flex flex-col justify-between min-h-[210px]"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <UserRound className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition leading-snug">
                  Sou paciente — entender meu remédio
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                  Linguagem simples, como tomar no dia a dia, o que evitar misturar e sua lista pessoal.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-blue-600 dark:text-blue-400">
              <span>Continuar como paciente</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </div>
          </button>

          {/* Card 2: Profissional de Saúde (opens confirmation gate) */}
          <button
            type="button"
            onClick={onRequestProfessional}
            className="group text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs hover:border-slate-900 dark:hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between min-h-[210px]"
          >
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-800 dark:text-slate-200">
                <Stethoscope className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition leading-snug">
                  Sou profissional de saúde — área técnica
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                  Fármacos ANVISA, interações, receita/OCR, controlados 344, SNCR e hospitalar. Requer confirmação de registro.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
              <span>Confirmar acesso profissional</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </div>
          </button>
        </div>
      </div>

      {/* Footer Note */}
      <div className="mx-auto w-full max-w-2xl text-center pt-4">
        <p className="inline-flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
          <span>Sua escolha fica salva para abrir direto nas próximas vezes.</span>
        </p>
      </div>
    </div>
  );
};
