import React from 'react';
import {
  Pill,
  Stethoscope,
  FileText,
  User,
  ArrowRight,
  Search,
  Download,
  ClipboardList,
  ChevronRight
} from 'lucide-react';
import { Medication, InterventionLog } from '../data/medications';
import { usePWAInstall } from '../skills/pwa/usePWAInstall';

interface HomeTabProps {
  setActiveTab: (tab: string) => void;
  medications: Medication[];
  interventions: InterventionLog[];
  savedPrescriptionsCount?: number;
  userProfile: { name: string; profession: string; workplace: string };
}

export const HomeTab: React.FC<HomeTabProps> = ({
  setActiveTab,
  medications,
  interventions,
  savedPrescriptionsCount = 0,
  userProfile
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const { isInstallable, install } = usePWAInstall() as any;

  const firstName = userProfile.name ? userProfile.name.trim().split(' ')[0] : 'Emerson';

  const filteredMeds = React.useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    const results: Medication[] = [];
    for (let i = 0; i < medications.length; i++) {
      const m = medications[i];
      if (
        m.name.toLowerCase().includes(q) ||
        (m.activePrinciple && m.activePrinciple.toLowerCase().includes(q)) ||
        m.therapeuticClass.toLowerCase().includes(q)
      ) {
        results.push(m);
        if (results.length >= 15) break;
      }
    }
    return results;
  }, [searchTerm, medications]);

  const getDiscreetControlLabel = (med: Medication) => {
    if (med.isPsychotropic) return 'Portaria 344/98';
    if (med.tarja === 'Preta') return 'Tarja Preta';
    if (med.tarja === 'Livre') return 'MIP';
    return 'Tarja Vermelha';
  };

  return (
    <div className="space-y-5 pb-20 max-w-3xl mx-auto">
      {/* Clean Header + Search Input */}
      <div className="space-y-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Olá, {firstName}
        </h1>

        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar medicamento ou princípio ativo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg bg-white border border-slate-200/80 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {searchTerm.trim() && (
            <div className="absolute left-0 right-0 mt-1.5 max-h-64 overflow-y-auto rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100 z-30 text-slate-900">
              {filteredMeds.length > 0 ? (
                filteredMeds.map((med) => (
                  <button
                    key={med.id}
                    onClick={() => {
                      setActiveTab('medicamentos');
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-semibold text-slate-900 truncate">{med.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {med.activePrinciple || med.therapeuticClass}
                      </p>
                    </div>
                    <span className="rounded-md bg-slate-100 border border-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 shrink-0">
                      {getDiscreetControlLabel(med)}
                    </span>
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-slate-500">
                  Nenhum medicamento encontrado.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Shortcuts: Clean 2-Column Grid with Discreet Monochromatic Icons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setActiveTab('medicamentos')}
          className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Pill className="h-5 w-5 text-slate-700 shrink-0" />
            <span className="text-sm font-semibold text-slate-900 truncate">Medicamentos</span>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
        </button>

        <button
          onClick={() => setActiveTab('interacoes')}
          className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <Stethoscope className="h-5 w-5 text-slate-700 shrink-0" />
            <span className="text-sm font-semibold text-slate-900 truncate">Interações</span>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
        </button>

        <button
          onClick={() => setActiveTab('receitas')}
          className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <ClipboardList className="h-5 w-5 text-slate-700 shrink-0" />
            <div className="min-w-0">
              <span className="block text-sm font-semibold text-slate-900 truncate">Receitas</span>
              {savedPrescriptionsCount > 0 && (
                <span className="block text-xs text-slate-500">{savedPrescriptionsCount}</span>
              )}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
        </button>

        <button
          onClick={() => setActiveTab('intervencoes')}
          className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="h-5 w-5 text-slate-700 shrink-0" />
            <div className="min-w-0">
              <span className="block text-sm font-semibold text-slate-900 truncate">Intervenções</span>
              {interventions.length > 0 && (
                <span className="block text-xs text-slate-500">{interventions.length}</span>
              )}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
        </button>

        <button
          onClick={() => setActiveTab('perfil')}
          className="col-span-2 flex items-center justify-between p-4 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition text-left"
        >
          <div className="flex items-center gap-3 min-w-0">
            <User className="h-5 w-5 text-slate-700 shrink-0" />
            <span className="text-sm font-semibold text-slate-900 truncate">Perfil</span>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
        </button>
      </div>

      {/* Optional PWA Install Prompt */}
      {isInstallable && (
        <div className="rounded-xl bg-white p-4 border border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Download className="h-4 w-4 text-slate-600" />
            <span className="text-xs font-semibold text-slate-900">Instalar aplicativo no dispositivo</span>
          </div>
          <button
            onClick={install}
            className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
          >
            Instalar
          </button>
        </div>
      )}

      {/* Recent Interventions List (iOS grouped list style) */}
      {interventions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Intervenções Recentes
            </h2>
            <button
              onClick={() => setActiveTab('intervencoes')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <span>Ver todas</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100">
            {interventions.slice(0, 3).map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab('intervencoes')}
                className="w-full flex items-center justify-between p-3.5 text-left hover:bg-slate-50 transition"
              >
                <div className="min-w-0 pr-3">
                  <p className="text-sm font-semibold text-slate-900 truncate">{item.patientName}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{item.interventions[0]}</p>
                </div>
                <span className="rounded-md bg-slate-100 border border-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 shrink-0">
                  {item.status}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
