import React from 'react';
import { Home, Pill, Stethoscope, ClipboardList, FileText, User } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pendingInterventionsCount?: number;
  savedPrescriptionsCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  setActiveTab,
  pendingInterventionsCount = 0,
  savedPrescriptionsCount = 0
}) => {
  const tabs = [
    { id: 'inicio', label: 'Início', icon: Home },
    { id: 'medicamentos', label: 'Medicamentos', icon: Pill },
    { id: 'interacoes', label: 'Interações', icon: Stethoscope },
    { id: 'receitas', label: 'Receitas', icon: ClipboardList, badge: savedPrescriptionsCount },
    { id: 'intervencoes', label: 'Intervenções', icon: FileText, badge: pendingInterventionsCount },
    { id: 'perfil', label: 'Perfil', icon: User },
  ];

  return (
    <nav
      aria-label="Navegação Principal"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-xl items-center justify-around py-2 px-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-2 sm:px-3 rounded-lg transition-colors ${
                isActive
                  ? 'text-blue-600 font-semibold'
                  : 'text-slate-400 hover:text-slate-600 font-medium'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.25] text-blue-600' : 'stroke-[1.75] text-slate-400'}`} />
                {!!tab.badge && tab.badge > 0 && (
                  <span
                    className={`absolute -top-1 -right-2.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full text-[9px] font-semibold text-white ${
                      tab.id === 'receitas' ? 'bg-blue-600' : 'bg-rose-600'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] mt-1 tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
