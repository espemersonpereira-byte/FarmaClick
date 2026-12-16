import React, { useState } from 'react';
import {
  X,
  UserRound,
  Stethoscope,
  Sun,
  Moon,
  Type,
  Bell,
  Info,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Check,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import {
  AppSettings,
  FontSizeMode,
  ThemeMode,
} from '../utils/appPreferences';
import { useSwipeBackInterceptor } from './SwipeBackContainer';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSwitchToPublic: () => void;
  onRequestProfessionalMode: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onChangeFontSize: (fontSize: FontSizeMode) => void;
  onToggleNotifications: (enabled: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSwitchToPublic,
  onRequestProfessionalMode,
  onChangeTheme,
  onChangeFontSize,
  onToggleNotifications,
}) => {
  const [openSection, setOpenSection] = useState<'none' | 'about' | 'help'>('none');

  useSwipeBackInterceptor(isOpen, onClose);

  if (!isOpen) return null;

  const fontOptions: Array<{ id: FontSizeMode; label: string; sample: string }> = [
    { id: 'normal', label: 'Normal', sample: 'Aa' },
    { id: 'large', label: 'Grande', sample: 'Aa' },
    { id: 'xlarge', label: 'Extra', sample: 'Aa' },
  ];

  const isPublic = settings.mode === 'public';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Drag Handle (Mobile) */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center bg-white dark:bg-slate-900">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            Configurações
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 space-y-5 overflow-y-auto overscroll-contain">
          {/* 1. Modo de Uso */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
              Modo de Uso
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onSwitchToPublic}
                className={`flex items-start gap-3 rounded-2xl p-3.5 text-left border transition min-h-[76px] ${
                  settings.mode === 'public'
                    ? 'bg-blue-50/90 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 ring-1 ring-blue-600/20'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    settings.mode === 'public'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <UserRound className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Paciente
                    </span>
                    {settings.mode === 'public' && (
                      <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    Linguagem simples e segura
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (settings.mode !== 'professional') {
                    onRequestProfessionalMode();
                  }
                }}
                className={`flex items-start gap-3 rounded-2xl p-3.5 text-left border transition min-h-[76px] ${
                  settings.mode === 'professional'
                    ? 'bg-blue-50/90 dark:bg-blue-950/60 border-blue-600 dark:border-blue-500 ring-1 ring-blue-600/20'
                    : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:bg-slate-100/60 dark:hover:bg-slate-800/60'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    settings.mode === 'professional'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Stethoscope className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Profissional
                    </span>
                    {settings.mode === 'professional' ? (
                      <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {settings.mode === 'professional'
                      ? 'Área técnica ativa'
                      : 'Requer confirmação e registro'}
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* 2. Aparência e Leitura */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
              Aparência e Leitura
            </h3>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
              {/* Theme Row */}
              <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                    {settings.theme === 'dark' ? (
                      <Moon className="w-4 h-4" />
                    ) : (
                      <Sun className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Tema</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Claro ou escuro com alto contraste
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => onChangeTheme('light')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      settings.theme === 'light'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Claro</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTheme('dark')}
                    className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      settings.theme === 'dark'
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Escuro</span>
                  </button>
                </div>
              </div>

              {/* Font Size Row */}
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                    <Type className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Tamanho da letra
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Ajuste o tamanho do texto em todas as telas
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {fontOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeFontSize(opt.id)}
                      className={`rounded-xl border px-3 py-2.5 text-center transition ${
                        settings.fontSize === opt.id
                          ? 'bg-blue-600 text-white border-blue-600 font-semibold'
                          : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`block leading-none mb-1 ${
                          opt.id === 'normal'
                            ? 'text-sm'
                            : opt.id === 'large'
                              ? 'text-base'
                              : 'text-lg'
                        }`}
                      >
                        {opt.sample}
                      </span>
                      <span className="text-xs">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Notifications Row */}
              <div className="p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Notificações
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Lembretes de revisão e avisos do aplicativo
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.notificationsEnabled}
                  onClick={() => onToggleNotifications(!settings.notificationsEnabled)}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                    settings.notificationsEnabled
                      ? 'bg-blue-600'
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                      settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          {/* 3. Sobre e Ajuda */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
              Informações e Suporte
            </h3>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-xs">
              {/* Sobre */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === 'about' ? 'none' : 'about')}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                >
                  <div className="flex items-center gap-3">
                    <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Sobre o FarmaClick
                    </span>
                  </div>
                  {openSection === 'about' ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>
                {openSection === 'about' && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
                    <p>
                      O <strong>FarmaClick</strong> oferece consulta de medicamentos com base no catálogo regulatório da ANVISA, adaptando a experiência para pacientes e para profissionais de saúde.
                    </p>
                    <p className="inline-flex items-start gap-1.5 text-slate-500 dark:text-slate-400">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>
                        As informações têm caráter educativo e de apoio à consulta. Nunca substituem avaliação médica, farmacêutica ou a bula oficial vigente.
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* Ajuda */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenSection(openSection === 'help' ? 'none' : 'help')}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition"
                >
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      Ajuda e Dúvidas Frequentes
                    </span>
                  </div>
                  {openSection === 'help' ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>
                {openSection === 'help' && (
                  <div className="px-4 pb-4 pt-1 text-xs text-slate-600 dark:text-slate-300 space-y-2.5 leading-relaxed">
                    {isPublic ? (
                      <>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Como usar o FarmaClick no dia a dia?
                          </p>
                          <p>
                            Busque o nome do remédio na tela inicial ou escolha um problema de saúde para entender para que serve, como tomar com comida ou jejum e o que evitar misturar.
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Posso salvar os remédios que eu tomo?
                          </p>
                          <p>
                            Sim. Use a aba Meus remédios ou toque no coração dentro do medicamento para guardar seus favoritos neste aparelho.
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Como voltar para o modo Paciente?
                          </p>
                          <p>
                            Basta tocar em "Paciente" no topo desta tela de Configurações. Para retornar à área técnica, será solicitada confirmação profissional.
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Onde ficam SNCR, Hospital, Casos e Quiz?
                          </p>
                          <p>
                            Estão disponíveis tanto nos atalhos da tela Início quanto na aba Mais da barra inferior.
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Footer Button */}
        <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
};
