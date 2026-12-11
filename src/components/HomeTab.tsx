import React, { useState, useMemo, useEffect } from 'react';
import {
  Pill,
  Stethoscope,
  FileText,
  Search,
  Download,
  ClipboardList,
  ChevronRight,
  Camera,
  ScanLine,
  X,
  FileBadge,
  Building2,
  Package,
  BookOpen,
  AlertCircle,
  Info,
  Clock,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import {
  Medication,
  InterventionLog,
  getMedicationPosology,
  getMedicationFullBula,
  getPregnancySafetyInfo
} from '../data/medications';
import { usePWAInstall } from '../skills/pwa/usePWAInstall';
import {
  getRealisticTarjaBadge,
  getRecentConsultedMedications,
  recordRecentConsultedMedication,
  clearRecentConsultedMedications
} from './CapsuleLogo';
import { useSwipeBackInterceptor } from './SwipeBackContainer';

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
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMed, setSelectedMed] = useState<Medication | null>(null);
  const [recentMeds, setRecentMeds] = useState<Medication[]>(() =>
    getRecentConsultedMedications(medications)
  );
  const { isInstallable, install } = usePWAInstall() as any;

  useSwipeBackInterceptor(Boolean(selectedMed), () => setSelectedMed(null));

  useEffect(() => {
    setRecentMeds(getRecentConsultedMedications(medications));
  }, [medications]);

  const firstName = userProfile.name ? userProfile.name.trim().split(' ')[0] : 'Emerson';

  const filteredMeds = useMemo(() => {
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

  const handleOpenMedicationDetail = (med: Medication) => {
    recordRecentConsultedMedication(med);
    setRecentMeds(getRecentConsultedMedications(medications));
    setSearchTerm('');
    setSelectedMed(med);
  };

  const handleClearRecent = () => {
    clearRecentConsultedMedications();
    setRecentMeds([]);
  };

  return (
    <div className="space-y-4 pb-20 max-w-3xl mx-auto">
      {/* Prominent Search Input right below the top header */}
      <div className="relative">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar medicamento ou princípio ativo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg bg-white border border-slate-200/80 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-2.5 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {searchTerm.trim() && (
          <div className="absolute left-0 right-0 mt-1.5 max-h-64 overflow-y-auto rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100 z-30 text-slate-900">
            {filteredMeds.length > 0 ? (
              filteredMeds.map((med) => {
                const tarja = getRealisticTarjaBadge(med);
                const pregInfo = getPregnancySafetyInfo(med);
                return (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => handleOpenMedicationDetail(med)}
                    className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-sm font-semibold text-slate-900 break-words leading-snug">{med.name}</p>
                      <p className="text-xs text-slate-500 break-words leading-snug mt-0.5">
                        {med.activePrinciple || med.therapeuticClass}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`rounded-md px-2.5 py-0.5 text-[11px] whitespace-nowrap ${tarja.className}`}>
                        {tarja.label}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] whitespace-nowrap ${pregInfo.badgeClassName}`}
                        title={pregInfo.detailLabel}
                      >
                        {pregInfo.level === 'safe' ? (
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                        )}
                        <span>{pregInfo.shortLabel}</span>
                      </span>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs text-slate-500">
                Nenhum medicamento encontrado.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Action Banner: Escanear Prescrição (OCR) */}
      <button
        type="button"
        onClick={() => {
          try {
            sessionStorage.setItem('farmaclick_auto_start_camera', 'true');
          } catch {
            // ignore
          }
          setActiveTab('interacoes');
        }}
        className="w-full flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 p-4 text-left text-white hover:opacity-95 transition"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 border border-white/15 text-sky-300">
            <ScanLine className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-white truncate">
              Escanear Prescrição (OCR)
            </span>
            <span className="block text-xs text-slate-300 truncate mt-0.5">
              Capturar foto ou imagem da receita para análise imediata
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shrink-0">
          <Camera className="h-3.5 w-3.5" />
          <span>Câmera</span>
        </div>
      </button>

      {/* Symmetric 2x2 Grid without "Perfil" (text-[13px] ensures full legibility without ellipsis on mobile) */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('medicamentos')}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <Pill className="h-4 w-4" />
            </div>
            <span className="text-[13px] font-semibold text-slate-900 whitespace-nowrap">
              Medicamentos
            </span>
          </div>
          <ChevronRight className="hidden sm:block h-4 w-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('interacoes')}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Stethoscope className="h-4 w-4" />
            </div>
            <span className="text-[13px] font-semibold text-slate-900 whitespace-nowrap">
              Interações
            </span>
          </div>
          <ChevronRight className="hidden sm:block h-4 w-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('receitas')}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <ClipboardList className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[13px] font-semibold text-slate-900 whitespace-nowrap">
                Receitas
              </span>
              {savedPrescriptionsCount > 0 && (
                <span className="block text-[11px] text-slate-500 leading-tight">{savedPrescriptionsCount}</span>
              )}
            </div>
          </div>
          <ChevronRight className="hidden sm:block h-4 w-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('intervencoes')}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 transition text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <span className="block text-[13px] font-semibold text-slate-900 whitespace-nowrap">
                Intervenções
              </span>
              {interventions.length > 0 && (
                <span className="block text-[11px] text-slate-500 leading-tight">{interventions.length}</span>
              )}
            </div>
          </div>
          <ChevronRight className="hidden sm:block h-4 w-4 text-slate-400 shrink-0" />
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

      {/* Consultados Recentemente Section */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>Consultados Recentemente</span>
          </h2>
          {recentMeds.length > 0 && (
            <button
              type="button"
              onClick={handleClearRecent}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 transition"
            >
              Limpar
            </button>
          )}
        </div>

        {recentMeds.length > 0 ? (
          <div className="rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
            {recentMeds.map((med) => {
              const tarja = getRealisticTarjaBadge(med);
              const pregInfo = getPregnancySafetyInfo(med);
              return (
                <button
                  key={med.id}
                  type="button"
                  onClick={() => handleOpenMedicationDetail(med)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="text-sm font-semibold text-slate-900 break-words leading-snug">{med.name}</p>
                    <p className="text-xs text-slate-500 break-words leading-snug mt-0.5">
                      {med.activePrinciple || med.therapeuticClass}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className={`whitespace-nowrap rounded-md px-2.5 py-0.5 text-[11px] ${tarja.className}`}>
                      {tarja.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] ${pregInfo.badgeClassName}`}
                      title={pregInfo.detailLabel}
                    >
                      {pregInfo.level === 'safe' ? (
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                      )}
                      <span>{pregInfo.shortLabel}</span>
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl bg-white border border-slate-200/80 p-5 text-center">
            <p className="text-xs text-slate-500">
              Nenhum medicamento consultado recentemente.
            </p>
          </div>
        )}
      </div>

      {/* Medication Detail Modal when clicking any item in Consultados Recentemente or Search */}
      {selectedMed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 border border-slate-200/80 text-slate-900 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200/80">
                    {selectedMed.category}
                  </span>
                  <span className={`rounded-md px-2 py-0.5 text-[11px] whitespace-nowrap ${getRealisticTarjaBadge(selectedMed).className}`}>
                    {getRealisticTarjaBadge(selectedMed).label}
                  </span>
                  {(() => {
                    const pregInfo = getPregnancySafetyInfo(selectedMed);
                    return (
                      <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] whitespace-nowrap ${pregInfo.badgeClassName}`}>
                        {pregInfo.level === 'safe' ? (
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                        )}
                        <span>Gravidez: {pregInfo.shortLabel}</span>
                      </span>
                    );
                  })()}
                </div>
                <h2 className="mt-2 text-lg font-bold text-slate-900">{selectedMed.name}</h2>
                <p className="text-xs text-slate-500">{selectedMed.therapeuticClass}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMed(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 border border-slate-200/80">
                <div className="flex items-start gap-2.5">
                  <FileBadge className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase">Princípio Ativo & Registro ANVISA</p>
                    <p className="font-semibold text-slate-900">{selectedMed.activePrinciple || selectedMed.name}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Registro: <strong>{selectedMed.registrationNumber || 'Ativo'}</strong> • Validade:{' '}
                      <strong>{selectedMed.registrationExpiry || 'Vigente'}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Building2 className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-medium text-slate-500 uppercase">Fabricante / Laboratório</p>
                    <p className="font-semibold text-slate-900">{selectedMed.laboratory || 'Registrado na ANVISA'}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Categoria: <strong>{selectedMed.category}</strong>
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center justify-between mb-2.5 text-xs uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-slate-500" /> Apresentações Comerciais
                  </span>
                  <span className="text-slate-500 font-medium">
                    {selectedMed.presentations?.length || 1}
                  </span>
                </h3>
                <ul className="divide-y divide-slate-100 border-t border-slate-100">
                  {(selectedMed.presentations && selectedMed.presentations.length > 0
                    ? selectedMed.presentations
                    : [selectedMed.dosageForm]
                  ).map((ap, idx) => (
                    <li key={idx} className="py-2 text-xs text-slate-700">
                      {ap}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5 text-xs uppercase tracking-wider">
                  <Stethoscope className="w-4 h-4 text-slate-500" /> Indicações Clínicas
                </h3>
                <p className="text-slate-700 text-xs sm:text-sm leading-relaxed break-words">{selectedMed.indication}</p>
              </div>

              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
                  <Clock className="w-4 h-4 text-blue-600" /> Posologia e Administração
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-slate-700 text-xs sm:text-sm leading-relaxed break-words">
                  {getMedicationPosology(selectedMed).map((pos, idx) => (
                    <li key={idx}>{pos}</li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                  <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-1.5 text-xs uppercase tracking-wider">
                    <BookOpen className="w-4 h-4 text-slate-500" /> Mecanismo de Ação
                  </h3>
                  <p className="text-slate-700 text-xs leading-relaxed break-words">{selectedMed.mechanism}</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80">
                  <h4 className="font-semibold text-slate-900 mb-1.5 text-xs uppercase tracking-wider">Dispensação / Retenção</h4>
                  <p className="text-slate-700 text-xs leading-relaxed break-words">{selectedMed.retentionRule}</p>
                </div>
              </div>

              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
                  <AlertCircle className="w-4 h-4 text-slate-500" /> Contraindicações
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs leading-relaxed break-words">
                  {selectedMed.contraindications.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-white p-4 border border-slate-200/80">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 mb-2 text-xs uppercase tracking-wider">
                  <Info className="w-4 h-4 text-slate-500" /> Reações Adversas
                </h3>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs leading-relaxed break-words">
                  {selectedMed.sideEffects.map((se, idx) => (
                    <li key={idx}>{se}</li>
                  ))}
                </ul>
              </div>

              {(() => {
                const pregInfo = getPregnancySafetyInfo(selectedMed);
                return (
                  <div className={`rounded-xl p-4 border space-y-2 ${pregInfo.cardClassName}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider">
                        Uso na Gravidez • Categoria {pregInfo.categoryCode}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs whitespace-nowrap ${pregInfo.badgeClassName}`}>
                        {pregInfo.level === 'safe' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{pregInfo.shortLabel}</span>
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed break-words opacity-95">
                      {pregInfo.summary}
                    </p>
                  </div>
                );
              })()}

              <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80 space-y-3">
                <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 text-xs uppercase tracking-wider border-b border-slate-200 pb-2">
                  <FileText className="w-4 h-4 text-blue-600" /> Texto Completo da Bula (Padrão ANVISA)
                </h3>
                <div className="space-y-2.5">
                  {getMedicationFullBula(selectedMed).map((sec, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <h4 className="text-xs font-semibold text-slate-900">{sec.title}</h4>
                      <p className="text-xs text-slate-700 leading-relaxed break-words">{sec.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedMed(null)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
