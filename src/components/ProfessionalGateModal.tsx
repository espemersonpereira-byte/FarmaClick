import React, { useState, useEffect } from 'react';
import { ShieldCheck, Stethoscope, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ProfessionalVerification } from '../utils/appPreferences';
import { useSwipeBackInterceptor } from './SwipeBackContainer';

interface ProfessionalGateModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: (verification: ProfessionalVerification) => void;
  initialVerification?: ProfessionalVerification | null;
}

const PROFESSIONS = [
  'Farmacêutico(a)',
  'Médico(a)',
  'Enfermeiro(a)',
  'Cirurgião-Dentista',
  'Biomédico(a)',
  'Fisioterapeuta',
  'Nutricionista',
  'Outro profissional de saúde',
];

const COUNCIL_TYPES = ['CRF', 'CRM', 'COREN', 'CRO', 'CRBM', 'Outro'];

export const ProfessionalGateModal: React.FC<ProfessionalGateModalProps> = ({
  isOpen,
  onCancel,
  onConfirm,
  initialVerification,
}) => {
  const [profession, setProfession] = useState('');
  const [customProfession, setCustomProfession] = useState('');
  const [councilType, setCouncilType] = useState('CRF');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [declared, setDeclared] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useSwipeBackInterceptor(isOpen, onCancel);

  useEffect(() => {
    if (isOpen) {
      setErrorMessage('');
      setDeclared(false);
      setProfession('');
      setCustomProfession('');
      setCouncilType('CRF');
      setRegistrationNumber('');
    }
  }, [isOpen, initialVerification]);

  if (!isOpen) return null;

  const resolvedProfession =
    profession === 'Outro profissional de saúde'
      ? customProfession.trim()
      : profession.trim();

  const cleanReg = registrationNumber.trim();
  const isFormValid =
    declared &&
    resolvedProfession.length >= 3 &&
    councilType.trim().length > 0 &&
    cleanReg.length >= 3 &&
    /[0-9A-Za-z]/.test(cleanReg);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!resolvedProfession || resolvedProfession.length < 3) {
      setErrorMessage('Selecione ou informe sua profissão de saúde para continuar.');
      return;
    }
    if (!cleanReg || cleanReg.length < 3) {
      setErrorMessage('Informe seu número de registro profissional (ex: CRF, CRM, COREN ou outro).');
      return;
    }
    if (!declared) {
      setErrorMessage('Você precisa marcar a declaração confirmando que é profissional de saúde.');
      return;
    }

    onConfirm({
      profession: resolvedProfession,
      councilType,
      registrationNumber: cleanReg,
      confirmedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onCancel}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Mobile Handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                Confirmação Profissional
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Área técnica restrita a profissionais de saúde
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancelar confirmação profissional"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Para acessar posologias de referência, análise de prescrições, controlados e protocolos hospitalares, informe sua profissão e registro profissional.
          </div>

          {errorMessage && (
            <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-red-800 dark:text-red-200">
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Profession */}
          <div className="space-y-1.5">
            <label
              htmlFor="pro-gate-profession"
              className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              Profissão *
            </label>
            <select
              id="pro-gate-profession"
              value={profession}
              onChange={(e) => {
                const val = e.target.value;
                setProfession(val);
                if (val === 'Farmacêutico(a)') setCouncilType('CRF');
                else if (val === 'Médico(a)') setCouncilType('CRM');
                else if (val === 'Enfermeiro(a)') setCouncilType('COREN');
                else if (val === 'Cirurgião-Dentista') setCouncilType('CRO');
                else if (val === 'Biomédico(a)') setCouncilType('CRBM');
                else if (val) setCouncilType('Outro');
              }}
              className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-3 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
            >
              <option value="">Selecione sua profissão...</option>
              {PROFESSIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {profession === 'Outro profissional de saúde' && (
            <div className="space-y-1.5">
              <label
                htmlFor="pro-gate-custom-prof"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Qual profissão? *
              </label>
              <input
                id="pro-gate-custom-prof"
                type="text"
                value={customProfession}
                onChange={(e) => setCustomProfession(e.target.value)}
                placeholder="Ex: Técnico em Farmácia, Terapeuta Ocupacional..."
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              />
            </div>
          )}

          {/* Council + Registration Number */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="pro-gate-council"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Conselho *
              </label>
              <select
                id="pro-gate-council"
                value={councilType}
                onChange={(e) => setCouncilType(e.target.value)}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-3 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              >
                {COUNCIL_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label
                htmlFor="pro-gate-reg"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Registro Profissional ({councilType}) *
              </label>
              <input
                id="pro-gate-reg"
                type="text"
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder={`Ex: ${councilType === 'Outro' ? 'Registro / Matrícula' : `${councilType}-SP 12345`}`}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Mandatory Declaration Checkbox */}
          <label className="flex items-start gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={declared}
              onChange={(e) => setDeclared(e.target.checked)}
              className="mt-0.5 h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-600 shrink-0"
            />
            <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong>Declaro que sou profissional de saúde</strong> e utilizarei o modo técnico do FarmaClick apenas como apoio à consulta, conferindo sempre a bula oficial, o protocolo institucional e a prescrição médica.
            </span>
          </label>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition min-h-[48px]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!isFormValid}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-45 disabled:cursor-not-allowed min-h-[48px]"
            >
              {isFormValid ? <CheckCircle2 className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
              <span>Confirmar e entrar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
