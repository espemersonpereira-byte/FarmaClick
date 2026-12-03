import React, { useState, useEffect } from 'react';
import {
  User,
  Camera,
  Download,
  Wifi,
  CheckCircle2,
  Smartphone,
  LogOut,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { usePWAInstall } from '../skills/pwa/usePWAInstall';
import { PROFESSION_OPTIONS, getProfessionConfig } from '../data/professions';
import { compressAvatarImage } from '../utils/accountStorage';

interface UserProfile {
  id?: string;
  name: string;
  email?: string;
  password?: string;
  profession: string;
  workplace: string;
  registrationNumber: string;
  avatarUrl: string;
}

interface ProfileTabProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  userProfile,
  onUpdateProfile,
  onLogout,
  onDeleteAccount
}) => {
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email || '');
  const [password, setPassword] = useState(userProfile.password || '');
  const [profession, setProfession] = useState(userProfile.profession || PROFESSION_OPTIONS[0].label);
  const [workplace, setWorkplace] = useState(userProfile.workplace);
  const [registrationNumber, setRegistrationNumber] = useState(userProfile.registrationNumber);
  const [avatarUrl, setAvatarUrl] = useState(userProfile.avatarUrl);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    setName(userProfile.name);
    setEmail(userProfile.email || '');
    setPassword(userProfile.password || '');
    setProfession(userProfile.profession || PROFESSION_OPTIONS[0].label);
    setWorkplace(userProfile.workplace);
    setRegistrationNumber(userProfile.registrationNumber);
    setAvatarUrl(userProfile.avatarUrl);
    setShowDeleteConfirm(false);
  }, [userProfile]);

  const profConfig = getProfessionConfig(profession);
  const { isInstallable, install, isIOS } = usePWAInstall() as any;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressAvatarImage(reader.result as string);
        setAvatarUrl(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...userProfile,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password || userProfile.password || '',
      profession,
      workplace: workplace.trim(),
      registrationNumber: profConfig.hasCouncil ? registrationNumber.trim() : '',
      avatarUrl
    };
    onUpdateProfile(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-5 pb-20 max-w-2xl mx-auto">
      {/* Direct Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">Perfil</h1>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          <LogOut className="w-3.5 h-3.5 text-slate-500" />
          <span>Sair</span>
        </button>
      </div>

      {savedSuccess && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 border border-emerald-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Dados atualizados com sucesso.
        </div>
      )}

      {/* iOS Settings-Style Grouped Profile Form */}
      <form onSubmit={handleSave} className="space-y-4">
        <div className="rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
          {/* Avatar Header Row */}
          <div className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="relative h-14 w-14 overflow-hidden rounded-full border border-slate-200 bg-slate-100 shrink-0">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-slate-600">
                    {name ? name.charAt(0).toUpperCase() : <User className="h-6 w-6 text-slate-400" />}
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{name || 'Profissional'}</p>
                <p className="text-xs text-slate-500">{profession}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition">
                <Camera className="inline w-3.5 h-3.5 mr-1 text-slate-500" /> Foto
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl('')}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                >
                  Remover
                </button>
              )}
            </div>
          </div>

          {/* Name Row */}
          <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
            <label className="text-xs font-medium text-slate-600 sm:w-40 shrink-0">Nome Completo</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Email Row */}
          <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
            <label className="text-xs font-medium text-slate-600 sm:w-40 shrink-0">E-mail / Usuário</label>
            <input
              type="text"
              placeholder="nome@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Password Row */}
          <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
            <label className="text-xs font-medium text-slate-600 sm:w-40 shrink-0">Senha</label>
            <input
              type="password"
              placeholder="Alterar senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {/* Profession Row */}
          <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
            <label className="text-xs font-medium text-slate-600 sm:w-40 shrink-0">Profissão / Função</label>
            <select
              value={profession}
              onChange={(e) => {
                const val = e.target.value;
                setProfession(val);
                if (!getProfessionConfig(val).hasCouncil) {
                  setRegistrationNumber('');
                }
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {PROFESSION_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.label}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Council Registration Row */}
          {profConfig.hasCouncil && (
            <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
              <label className="text-xs font-medium text-slate-600 sm:w-40 shrink-0">
                {profConfig.councilLabel || 'Registro (CRF/CRM)'}
              </label>
              <input
                type="text"
                required
                placeholder={profConfig.councilPlaceholder}
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          )}

          {/* Workplace Row */}
          <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
            <label className="text-xs font-medium text-slate-600 sm:w-40 shrink-0">
              {profConfig.workplaceLabel}
            </label>
            <input
              type="text"
              required
              placeholder={profConfig.workplacePlaceholder}
              value={workplace}
              onChange={(e) => setWorkplace(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
        >
          Salvar Alterações
        </button>
      </form>

      {/* iOS Settings-Style System & Account Section */}
      <div className="rounded-xl bg-white border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
        <div className="px-4 py-3 flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 font-medium text-slate-700">
            <Smartphone className="w-4 h-4 text-slate-400" /> Modo Offline e Sincronização
          </span>
          <span className="flex items-center gap-1.5 font-medium text-emerald-600">
            <Wifi className="w-3.5 h-3.5" /> Ativo
          </span>
        </div>

        {isInstallable && (
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-700">Aplicativo no Dispositivo</span>
            <button
              onClick={install}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
            >
              <Download className="w-3.5 h-3.5" /> Instalar
            </button>
          </div>
        )}

        {isIOS && (
          <div className="px-4 py-3 text-xs text-slate-500">
            No Safari (iOS): toque em <strong>Compartilhar</strong> e selecione <strong>Adicionar à Tela de Início</strong>.
          </div>
        )}

        <div className="px-4 py-3">
          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full flex items-center justify-between text-xs font-medium text-rose-600 hover:text-rose-700 py-0.5"
            >
              <span className="flex items-center gap-2">
                <Trash2 className="w-4 h-4" /> Excluir Minha Conta
              </span>
              <span className="text-slate-400">{userProfile.email || userProfile.name}</span>
            </button>
          ) : (
            <div className="space-y-3 py-1">
              <div className="flex items-start gap-2 text-rose-800">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p className="text-xs">
                  Confirmar exclusão permanente da conta de <strong>{userProfile.name}</strong> e seus registros vinculados?
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={onDeleteAccount}
                  className="flex-1 rounded-lg bg-rose-600 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition"
                >
                  Excluir Permanentemente
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
