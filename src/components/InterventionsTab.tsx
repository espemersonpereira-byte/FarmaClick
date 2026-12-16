import React, { useState } from 'react';
import {
  FileText,
  Plus,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Calendar,
  User,
  Trash2,
  Download
} from 'lucide-react';
import { InterventionLog, normalizeClinicalDrugName } from '../data/medications';
import { exportInterventionToPDF, exportInterventionsReportToPDF } from '../utils/pdfExport';
import { useSwipeBackInterceptor } from './SwipeBackContainer';

interface InterventionsTabProps {
  interventions: InterventionLog[];
  onAddIntervention: (log: InterventionLog) => void;
  onDeleteIntervention: (id: string) => void;
  onUpdateStatus: (id: string, status: 'Aceita' | 'Pendente' | 'Rejeitada') => void;
  userProfile?: { name: string; profession: string; workplace: string };
}

export const InterventionsTab: React.FC<InterventionsTabProps> = ({
  interventions,
  onAddIntervention,
  onDeleteIntervention,
  onUpdateStatus,
  userProfile
}) => {
  const safeProfile = userProfile || {
    name: 'Profissional de Saúde',
    profession: 'Farmacêutico(a)',
    workplace: 'Unidade Clínica',
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [statusMenuOpenId, setStatusMenuOpenId] = useState<string | null>(null);

  useSwipeBackInterceptor(showNewModal, () => setShowNewModal(false));

  // New intervention form
  const [patientName, setPatientName] = useState('');
  const [ward, setWard] = useState(safeProfile.workplace || 'UTI Geral');
  const [medNames, setMedNames] = useState('');
  const [interventionText, setInterventionText] = useState('');
  const [status, setStatus] = useState<'Aceita' | 'Pendente' | 'Rejeitada'>('Aceita');
  const [outcome, setOutcome] = useState('');

  const filtered = interventions.filter(
    (item) =>
      item.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.pharmacistName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.medications.some((m) =>
        normalizeClinicalDrugName(m).toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName || !interventionText) return;

    const newLog: InterventionLog = {
      id: 'int-' + Date.now(),
      timestamp: new Date().toLocaleString('pt-BR'),
      patientName,
      ward,
      pharmacistName: safeProfile.name || 'Farmacêutico(a)',
      medications: medNames
        .split(',')
        .map((m) => normalizeClinicalDrugName(m.trim()))
        .filter(Boolean),
      interventions: [interventionText],
      status,
      clinicalOutcome: outcome || 'Registrado pelo farmacêutico.'
    };

    onAddIntervention(newLog);
    setShowNewModal(false);
    setPatientName('');
    setMedNames('');
    setInterventionText('');
    setOutcome('');
  };

  return (
    <div className="space-y-4 pb-20 max-w-4xl mx-auto">
      {/* Direct Page Title + Actions */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Intervenções
        </h1>

        <div className="flex items-center gap-2">
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={() => exportInterventionsReportToPDF(filtered, safeProfile)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Exportar PDF</span>
            </button>
          )}
          <button
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Intervenção</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          placeholder="Buscar por paciente, medicamento ou profissional..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-lg bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 border border-slate-200/80 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
        />
      </div>

      {/* Interventions Divided List */}
      {filtered.length > 0 ? (
        <div className="rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
          {filtered.map((item) => (
            <div key={item.id} className="p-4 space-y-2.5 hover:bg-slate-50/70 transition">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{item.patientName}</span>
                    <span className="rounded bg-slate-100 border border-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {item.ward}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-3 h-3 text-slate-400" /> {item.timestamp} •{' '}
                    <User className="w-3 h-3 text-slate-400" /> {item.pharmacistName}
                  </p>
                </div>

                <div className="relative">
                  <button
                    onClick={() => setStatusMenuOpenId(statusMenuOpenId === item.id ? null : item.id)}
                    className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium border transition cursor-pointer ${
                      item.status === 'Aceita'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : item.status === 'Pendente'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {item.status === 'Aceita' && <CheckCircle2 className="w-3 h-3" />}
                    {item.status === 'Pendente' && <Clock className="w-3 h-3" />}
                    {item.status === 'Rejeitada' && <XCircle className="w-3 h-3" />}
                    <span>{item.status}</span>
                  </button>

                  {statusMenuOpenId === item.id && (
                    <div className="absolute right-0 mt-1 w-40 rounded-xl bg-white py-1 border border-slate-200/80 shadow-sm z-30 text-xs text-slate-800 divide-y divide-slate-100">
                      <div>
                        <button
                          onClick={() => {
                            onUpdateStatus(item.id, 'Aceita');
                            setStatusMenuOpenId(null);
                          }}
                          className="w-full text-left px-3 py-2 font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Aceita
                        </button>
                        <button
                          onClick={() => {
                            onUpdateStatus(item.id, 'Pendente');
                            setStatusMenuOpenId(null);
                          }}
                          className="w-full text-left px-3 py-2 font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <Clock className="w-3.5 h-3.5 text-amber-600" /> Pendente
                        </button>
                        <button
                          onClick={() => {
                            onUpdateStatus(item.id, 'Rejeitada');
                            setStatusMenuOpenId(null);
                          }}
                          className="w-full text-left px-3 py-2 font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-600" /> Rejeitada
                        </button>
                      </div>
                      <div>
                        <button
                          onClick={() => {
                            onDeleteIntervention(item.id);
                            setStatusMenuOpenId(null);
                          }}
                          className="w-full text-left px-3 py-2 font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Excluir
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {item.medications.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.medications.map((m, idx) => (
                    <span
                      key={idx}
                      className="rounded-md bg-slate-50 border border-slate-200/80 px-2 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {normalizeClinicalDrugName(m)}
                    </span>
                  ))}
                </div>
              )}

              <div className="text-xs text-slate-700 space-y-1">
                <p>
                  <strong className="font-semibold text-slate-900">Conduta:</strong>{' '}
                  {item.interventions.join(' ')}
                </p>
                <p className="text-slate-500">
                  <strong className="font-medium text-slate-700">Desfecho:</strong>{' '}
                  {item.clinicalOutcome}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => exportInterventionToPDF(item, userProfile)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" /> Exportar PDF
                </button>
                <button
                  onClick={() => onDeleteIntervention(item.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl bg-white p-6 sm:p-8 text-center text-slate-500 border border-slate-200/80 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <FileText className="h-6 w-6" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <p className="text-base font-semibold text-slate-900">
              {interventions.length === 0
                ? 'Nenhuma intervenção registrada ainda'
                : 'Nenhuma intervenção encontrada para esta busca'}
            </p>
            <p className="text-xs text-slate-500 leading-relaxed">
              {interventions.length === 0
                ? 'Registre e documente aqui as intervenções farmacêuticas realizadas junto à equipe médica ou de enfermagem (ajustes posológicos por função renal, substituição por incompatibilidade ou prevenção de interações graves) para acompanhar o desfecho clínico e exportar relatórios em PDF.'
                : 'Tente buscar por outro nome de paciente, medicamento ou profissional.'}
            </p>
          </div>

          {interventions.length === 0 && (
            <>
              {/* Visual Example Card inside Empty State */}
              <div className="max-w-lg mx-auto rounded-xl bg-slate-50 p-3.5 border border-slate-200/80 text-left space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Exemplo de Intervenção Farmacêutica
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Aceita
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-900">
                  Paciente Exemplo • UTI Adulto (Amoxicilina + Clavulanato, Clonazepam)
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong>Conduta:</strong> Ajuste de dose de antimicrobiano para 500/125mg 12/12h devido a ClCr de 28 mL/min e monitoramento de sedação.
                </p>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Registrar Primeira Intervenção</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* New Intervention Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-md rounded-xl bg-white p-5 border border-slate-200/80 text-slate-900 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">Nova Intervenção</h2>
              <button
                onClick={() => setShowNewModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitNew} className="mt-4 space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-700">Paciente / Leito *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Maria Santos - Leito 204"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">Setor / Unidade *</label>
                  <input
                    type="text"
                    required
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-600 focus:outline-none"
                  >
                    <option value="Aceita">Aceita</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Rejeitada">Rejeitada</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Medicamentos (separados por vírgula)</label>
                <input
                  type="text"
                  placeholder="Ex: Amoxicilina, Clonazepam"
                  value={medNames}
                  onChange={(e) => setMedNames(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Conduta / Intervenção *</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Descreva o ajuste de dose, substituição ou orientação..."
                  value={interventionText}
                  onChange={(e) => setInterventionText(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Desfecho Clínico</label>
                <input
                  type="text"
                  placeholder="Ex: Equipe médica aceitou a recomendação."
                  value={outcome}
                  onChange={(e) => setOutcome(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
