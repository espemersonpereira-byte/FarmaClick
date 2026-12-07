import React, { useState, useMemo } from 'react';
import {
  ClipboardList,
  Search,
  Trash2,
  Eye,
  Pill,
  Stethoscope,
  Calendar,
  MapPin,
  BedDouble,
  AlertTriangle,
  CheckCircle2,
  Image as ImageIcon,
  ArrowUpRight,
  X,
  ShieldAlert,
  FileText,
  Download,
  Plus
} from 'lucide-react';
import { exportPrescriptionToPDF, exportAllPrescriptionsToPDF } from '../utils/pdfExport';
import { useSwipeBackInterceptor } from './SwipeBackContainer';
import { normalizeClinicalDrugName } from '../data/medications';

export interface SavedPrescriptionItem {
  id: string;
  drugName: string;
  dose: string;
  posology: string;
  frequency: string;
  schedule: string;
  route: string;
}

export interface SavedPrescription {
  id: string;
  createdAt: string;
  patientName: string;
  patientBed: string;
  patientWard: string;
  patientAge: string;
  patientClCr: string;
  prescriberName: string;
  allergies: string[];
  items: SavedPrescriptionItem[];
  photoUrl?: string | null;
  analysisResult?: any | null;
  savedBy?: string;
  ownerId?: string;
  ownerEmail?: string;
}

interface PrescriptionsTabProps {
  prescriptions: SavedPrescription[];
  onDeletePrescription: (id: string) => void;
  onOpenInInteractions: (prescription: SavedPrescription) => void;
  onGoToNewPrescription: () => void;
}

export const PrescriptionsTab: React.FC<PrescriptionsTabProps> = ({
  prescriptions,
  onDeletePrescription,
  onOpenInInteractions,
  onGoToNewPrescription
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'todas' | 'seguras' | 'alertas' | 'com_foto'>('todas');
  const [selectedPrescription, setSelectedPrescription] = useState<SavedPrescription | null>(null);
  const [zoomedPhotoUrl, setZoomedPhotoUrl] = useState<string | null>(null);

  useSwipeBackInterceptor(Boolean(selectedPrescription) && !zoomedPhotoUrl, () => setSelectedPrescription(null));
  useSwipeBackInterceptor(Boolean(zoomedPhotoUrl), () => setZoomedPhotoUrl(null));

  const safeText = (val: any): string => {
    if (typeof val === 'string') return val;
    if (typeof val === 'number') return String(val);
    if (Array.isArray(val)) return val.map(safeText).join(', ');
    if (val && typeof val === 'object') {
      return (
        val.name ||
        val.text ||
        val.description ||
        val.suggestion ||
        val.adjustment ||
        val.issue ||
        val.summary ||
        val.type ||
        val.details ||
        JSON.stringify(val)
      );
    }
    return String(val || '');
  };

  const filteredPrescriptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return prescriptions.filter((p) => {
      const hasAlert = Boolean(
        p.analysisResult?.requiredIntervention ||
          (p.analysisResult?.interactions && p.analysisResult.interactions.length > 0) ||
          (p.analysisResult?.allergyRisks && p.analysisResult.allergyRisks.length > 0)
      );

      if (filterType === 'seguras' && hasAlert) return false;
      if (filterType === 'alertas' && !hasAlert) return false;
      if (filterType === 'com_foto' && !p.photoUrl) return false;

      if (!q) return true;
      const matchPatient = (p.patientName || '').toLowerCase().includes(q);
      const matchBed = (p.patientBed || '').toLowerCase().includes(q);
      const matchWard = (p.patientWard || '').toLowerCase().includes(q);
      const matchPrescriber = (p.prescriberName || '').toLowerCase().includes(q);
      const matchDrugs = p.items.some((item) =>
        normalizeClinicalDrugName(item.drugName).toLowerCase().includes(q)
      );

      return matchPatient || matchBed || matchWard || matchPrescriber || matchDrugs;
    });
  }, [prescriptions, searchQuery, filterType]);

  return (
    <div className="space-y-4 pb-20 max-w-4xl mx-auto">
      {/* Direct Page Title + Actions */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Receitas Salvas
        </h1>

        <div className="flex items-center gap-2">
          {filteredPrescriptions.length > 0 && (
            <button
              type="button"
              onClick={() => exportAllPrescriptionsToPDF(filteredPrescriptions)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Exportar PDF</span>
            </button>
          )}

          <button
            type="button"
            onClick={onGoToNewPrescription}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Análise</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Segment */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar paciente, leito, setor ou medicamento..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg bg-white border border-slate-200/80 py-2.5 pl-10 pr-9 text-sm focus:border-blue-600 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'todas', label: `Todas (${prescriptions.length})` },
            { id: 'alertas', label: 'Com Alerta' },
            { id: 'seguras', label: 'Seguras' },
            { id: 'com_foto', label: 'Com Foto' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterType(tab.id as any)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                filterType === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200/80 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* iOS Settings-Style Divided List */}
      {filteredPrescriptions.length === 0 ? (
        <div className="rounded-xl bg-white p-6 sm:p-8 text-center border border-slate-200/80 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-base font-semibold text-slate-900">
              {prescriptions.length === 0
                ? 'Nenhuma receita salva ainda'
                : 'Nenhum resultado para este filtro'}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {prescriptions.length === 0
                ? 'Nesta seção ficam arquivadas as prescrições analisadas (digitadas manualmente ou escaneadas por foto via OCR), com os alertas de interações medicamentosas, risco de alergias e parecer clínico prontos para consulta e exportação em PDF.'
                : 'Altere o termo de busca ou selecione outra categoria de filtro acima.'}
            </p>
          </div>

          {prescriptions.length === 0 && (
            <>
              {/* Visual Example Card inside Empty State */}
              <div className="max-w-lg mx-auto rounded-xl bg-slate-50 p-3.5 border border-slate-200/80 text-left space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Exemplo de Receita Arquivada
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800 border border-amber-200">
                    <AlertTriangle className="w-3 h-3 text-amber-600" /> 1 Ajuste Renal
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-900">
                  Paciente Exemplo (Demonstração) • Leito 104-A (Clínica Médica)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-white border border-slate-200/80 px-2 py-0.5 text-[11px] text-slate-700">
                    <strong>Amoxicilina + Clavulanato</strong> • 875/125mg 12/12h
                  </span>
                  <span className="rounded-md bg-white border border-slate-200/80 px-2 py-0.5 text-[11px] text-slate-700">
                    <strong>Dipirona Monoidratada</strong> • 1g EV 6/6h
                  </span>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onGoToNewPrescription}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Criar Primeira Receita</span>
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
          {filteredPrescriptions.map((presc) => {
            const hasAlert = Boolean(
              presc.analysisResult?.requiredIntervention ||
                (presc.analysisResult?.interactions && presc.analysisResult.interactions.length > 0) ||
                (presc.analysisResult?.allergyRisks && presc.analysisResult.allergyRisks.length > 0)
            );
            const interactionsCount = Array.isArray(presc.analysisResult?.interactions)
              ? presc.analysisResult.interactions.length
              : 0;
            const allergyCount = Array.isArray(presc.analysisResult?.allergyRisks)
              ? presc.analysisResult.allergyRisks.length
              : 0;

            return (
              <div
                key={presc.id}
                className="p-4 hover:bg-slate-50/70 transition space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {presc.photoUrl ? (
                      <button
                        type="button"
                        onClick={() => setZoomedPhotoUrl(presc.photoUrl || null)}
                        className="relative h-12 w-14 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0"
                        title="Ampliar foto"
                      >
                        <img
                          src={presc.photoUrl}
                          alt="Foto da receita"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute bottom-0.5 right-0.5 rounded bg-slate-900/75 px-1 py-0.5 text-[8px] font-medium text-white flex items-center gap-0.5">
                          <ImageIcon className="w-2 h-2" />
                        </span>
                      </button>
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-slate-900 truncate">
                          {presc.patientName || 'Paciente não informado'}
                        </h2>
                        {presc.patientAge && (
                          <span className="text-xs text-slate-500">
                            ({presc.patientAge})
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                        {presc.patientBed && (
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                            Leito {presc.patientBed}
                          </span>
                        )}
                        {presc.patientWard && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {presc.patientWard}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" /> {presc.createdAt}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Single Discreet Right Badge */}
                  <div className="shrink-0">
                    {hasAlert ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700 border border-rose-200">
                        <AlertTriangle className="w-3 h-3 text-rose-600" />
                        {allergyCount > 0
                          ? `${allergyCount} Alergia(s)`
                          : `${interactionsCount || 1} Interação(ões)`}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 border border-slate-200/80">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Validada
                      </span>
                    )}
                  </div>
                </div>

                {/* Compact Medication Summary Row */}
                <div className="flex flex-wrap gap-1.5">
                  {presc.items.map((item, idx) => (
                    <span
                      key={item.id || idx}
                      className="inline-flex items-center gap-1 rounded-md bg-slate-50 border border-slate-200/80 px-2.5 py-1 text-xs text-slate-700"
                    >
                      <strong className="font-semibold text-slate-900">
                        {normalizeClinicalDrugName(item.drugName)}
                      </strong>
                      <span className="text-slate-500">• {item.dose}</span>
                    </span>
                  ))}
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPrescription(presc)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      <span>Detalhes</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenInInteractions(presc)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                      <span>Abrir em Interações</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => exportPrescriptionToPDF(presc)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-500" />
                      <span>PDF</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeletePrescription(presc.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed Prescription Modal */}
      {selectedPrescription && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 border border-slate-200/80 text-slate-900 my-auto max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {selectedPrescription.patientName || 'Paciente não informado'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedPrescription.patientBed ? `Leito ${selectedPrescription.patientBed} • ` : ''}
                  {selectedPrescription.patientWard ? `${selectedPrescription.patientWard} • ` : ''}
                  {selectedPrescription.createdAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPrescription(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedPrescription.photoUrl && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">Imagem da Prescrição</p>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 max-h-64 flex items-center justify-center">
                  <img
                    src={selectedPrescription.photoUrl}
                    alt="Receita"
                    className="max-h-64 w-auto object-contain cursor-pointer"
                    onClick={() => setZoomedPhotoUrl(selectedPrescription.photoUrl || null)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Medicamentos ({selectedPrescription.items.length})
              </h3>
              <div className="rounded-xl border border-slate-200/80 divide-y divide-slate-100">
                {selectedPrescription.items.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Pill className="w-3.5 h-3.5 text-slate-500" />
                        <span className="font-semibold text-sm text-slate-900">
                          {normalizeClinicalDrugName(item.drugName)}
                        </span>
                        <span className="rounded bg-slate-100 border border-slate-200/80 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                          {item.route}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Dose: {item.dose} • {item.posology}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Aprazamento: {item.frequency} ({item.schedule})
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {selectedPrescription.analysisResult && (
              <div className="space-y-2.5 border-t border-slate-100 pt-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-slate-500" />
                  Parecer Clínico
                </h3>

                {selectedPrescription.analysisResult.interventionSummary && (
                  <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80 text-xs text-slate-700">
                    {safeText(selectedPrescription.analysisResult.interventionSummary)}
                  </div>
                )}

                {Array.isArray(selectedPrescription.analysisResult.interactions) &&
                selectedPrescription.analysisResult.interactions.length > 0 ? (
                  <div className="space-y-2">
                    {selectedPrescription.analysisResult.interactions.map((inter: any, i: number) => (
                      <div
                        key={i}
                        className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">
                            {safeText(inter.drug1)} {inter.drug2 ? `+ ${safeText(inter.drug2)}` : ''}
                          </span>
                          <span className="rounded bg-amber-600 px-2 py-0.5 text-[10px] font-semibold text-white uppercase">
                            {safeText(inter.severity || 'Moderada')}
                          </span>
                        </div>
                        <p className="text-slate-700">{safeText(inter.description)}</p>
                        {inter.management && (
                          <p className="text-slate-800 font-medium">
                            Conduta: {safeText(inter.management)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs text-slate-600">
                    Nenhuma interação medicamentosa grave identificada.
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => exportPrescriptionToPDF(selectedPrescription)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>Exportar PDF</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedPrescription;
                  setSelectedPrescription(null);
                  onOpenInInteractions(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>Abrir em Interações</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedPrescription(null)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Photo Zoom Modal */}
      {zoomedPhotoUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 p-4"
          onClick={() => setZoomedPhotoUrl(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <button
              type="button"
              onClick={() => setZoomedPhotoUrl(null)}
              className="absolute -top-10 right-0 rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/30"
            >
              Fechar
            </button>
            <img
              src={zoomedPhotoUrl}
              alt="Receita ampliada"
              className="max-h-[85vh] w-auto rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
