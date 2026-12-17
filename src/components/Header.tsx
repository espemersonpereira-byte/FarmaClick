import React from 'react';
import { User, Sun, Moon } from 'lucide-react';
import { CapsuleLogo } from './CapsuleLogo';
import { SettingsGearColorIcon } from './ColoredIcons';
import { AppMode, ThemeMode } from '../utils/appPreferences';

interface UserProfile {
  name: string;
  profession: string;
  workplace: string;
  registrationNumber: string;
  avatarUrl: string;
}

interface HeaderProps {
  mode: AppMode;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onGoHome: () => void;
  userProfile?: UserProfile | null;
  onOpenAccount?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  theme,
  onToggleTheme,
  onOpenSettings,
  onGoHome,
  userProfile,
  onOpenAccount,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[58px] max-w-6xl items-center justify-between gap-2 px-4 py-1.5">
        {/* Brand Identity */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left min-h-[44px] min-w-0 shrink"
        >
          <CapsuleLogo size="md" />
          <span className="text-base sm:text-[17px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            FarmaClick
          </span>
        </button>

        {/* Right Actions: Quick Theme + Professional Account + Always-Visible Settings Gear */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={theme === 'dark' ? 'Tema Claro' : 'Tema Escuro'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          </button>

          {mode === 'professional' && onOpenAccount && (
            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="Conta Profissional"
              className="min-h-[44px] flex items-center gap-2 rounded-xl px-1.5 sm:px-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
            >
              <div className="h-8 w-8 overflow-hidden rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                {userProfile?.avatarUrl ? (
                  <img
                    src={userProfile.avatarUrl}
                    alt={userProfile.name}
                    className="h-full w-full object-cover"
                  />
                ) : userProfile?.name ? (
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {userProfile.name.charAt(0).toUpperCase()}
                  </span>
                ) : (
                  <User className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                )}
              </div>
              {userProfile?.name && (
                <span className="hidden md:inline text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[110px] truncate">
                  {userProfile.name.split(' ')[0]}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Abrir configurações"
            title="Configurações"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center gap-1.5 rounded-xl bg-slate-100/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition shrink-0"
          >
            <SettingsGearColorIcon className="w-5 h-5 shrink-0" />
            <span className="hidden sm:inline text-xs font-semibold">Configurações</span>
          </button>
        </div>
      </div>
    </header>
  );
};
