import React from 'react';
import { AppMode } from '../utils/appPreferences';
import {
  HomeColorIcon,
  BicolorCapsuleIcon,
  InteractionsDuoIcon,
  HeartFavoriteColorIcon,
  ControlledRxIcon,
  MoreGridColorIcon,
} from './ColoredIcons';

interface BottomNavProps {
  mode: AppMode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  badgeCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  mode,
  activeTab,
  setActiveTab,
  badgeCount = 0,
}) => {
  const publicTabs = [
    { id: 'inicio', label: 'Início', icon: HomeColorIcon },
    { id: 'remedios', label: 'Remédios', icon: BicolorCapsuleIcon },
    { id: 'interacoes', label: 'Interações', icon: InteractionsDuoIcon },
    { id: 'meus-remedios', label: 'Meus remédios', icon: HeartFavoriteColorIcon },
    { id: 'mais', label: 'Mais', icon: MoreGridColorIcon },
  ];

  const proTabs = [
    { id: 'inicio', label: 'Início', icon: HomeColorIcon },
    { id: 'farmacos', label: 'Fármacos', icon: BicolorCapsuleIcon },
    { id: 'interacoes', label: 'Interações', icon: InteractionsDuoIcon },
    { id: 'controlados', label: 'Controlados', icon: ControlledRxIcon },
    { id: 'mais', label: 'Mais', icon: MoreGridColorIcon },
  ];

  const tabs = mode === 'public' ? publicTabs : proTabs;

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/90 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md pb-safe"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-5 items-stretch">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const showBadge = tab.id === 'mais' && badgeCount > 0 && mode === 'professional';

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`group relative flex flex-col items-center justify-center py-2 px-1 min-h-[64px] transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-blue-600 dark:bg-blue-400" />
              )}
              <div
                className={`relative flex items-center justify-center shrink-0 transition-all duration-150 ${
                  isActive
                    ? 'scale-105 opacity-100'
                    : 'opacity-75 saturate-[0.8] group-hover:opacity-100 group-hover:saturate-100'
                }`}
              >
                <Icon className="w-[22px] h-[22px]" />
                {showBadge && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
                    {badgeCount > 9 ? '9+' : badgeCount}
                  </span>
                )}
              </div>
              <span
                className={`mt-1 text-[10px] sm:text-[11px] leading-[1.15] text-center whitespace-normal break-words max-w-full ${
                  isActive ? 'font-semibold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
