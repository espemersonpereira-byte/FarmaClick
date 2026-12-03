import React, { useState } from 'react';
import {
  MoreVertical,
  User,
  Stethoscope,
  WifiOff,
  Camera,
  X,
  FileText,
  LogOut,
  ClipboardList,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { PROFESSION_OPTIONS, getProfessionConfig } from '../data/professions';
import { useSwipeBackInterceptor } from './SwipeBackContainer';
import { CapsuleLogo } from './CapsuleLogo';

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

interface HeaderProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  userProfile,
  onUpdateProfile,
  onLogout,
  onDeleteAccount,
  activeTab,
  setActiveTab
}) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showDeleteConfirmInModal, setShowDeleteConfirmInModal] = useState(false);
  const [showMenuDropdown, setShowMenuDropdown] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useSwipeBackInterceptor(showProfileModal, () => setShowProfileModal(false));

  // Form state for profile editing
  const [editName, setEditName] = useState(userProfile.name);
  const [editProfession, setEditProfession] = useState(userProfile.profession || PROFESSION_OPTIONS[0].label);
  const [editWorkplace, setEditWorkplace] = useState(userProfile.workplace);
  const [editReg, setEditReg] = useState(userProfile.registrationNumber);
  const [editAvatar, setEditAvatar] = useState(userProfile.avatarUrl);

  const currentProfConfig = getProfessionConfig(userProfile.profession);
  const editProfConfig = getProfessionConfig(editProfession);

  React.useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Smart Header: Display full header (bicolor capsule + "FarmaClick" + user info) only on the Home ("inicio") tab
  if (activeTab !== 'inicio' && !showProfileModal) {
    return null;
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...userProfile,
      name: editName.trim(),
      profession: editProfession,
      workplace: editWorkplace.trim(),
      registrationNumber: editProfConfig.hasCouncil ? editReg.trim() : '',
      avatarUrl: editAvatar
    });
    setShowProfileModal(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80 text-slate-900">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5">
        {/* Left: Avatar + Bicolor Capsule Logo + Professional Identity */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setEditName(userProfile.name);
              setEditProfession(userProfile.profession || PROFESSION_OPTIONS[0].label);
              setEditWorkplace(userProfile.workplace);
              setEditReg(userProfile.registrationNumber);
              setEditAvatar(userProfile.avatarUrl);
              setShowDeleteConfirmInModal(false);
              setShowProfileModal(true);
            }}
            className="group relative flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 transition hover:border-slate-300"
            title="Ver e editar perfil"
          >
            {userProfile.avatarUrl ? (
              <img src={userProfile.avatarUrl} alt={userProfile.name} className="h-full w-full object-cover" />
            ) : (
              <span className="text-xs font-semibold text-slate-700">
                {userProfile.name ? userProfile.name.charAt(0).toUpperCase() : 'FC'}
              </span>
            )}
          </button>

          <div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5">
                <CapsuleLogo size="sm" />
                <span className="font-bold tracking-tight text-slate-900 text-base">FarmaClick</span>
              </div>
              <span className="rounded bg-slate-100 border border-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 hidden sm:inline-block">
                {currentProfConfig.workplaceType === 'drogaria' ? 'Drogaria' : 'Clínico'}
              </span>
              {!isOnline && (
                <span className="flex items-center gap-1 rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                  <WifiOff className="w-3 h-3" /> Offline
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate max-w-[220px] sm:max-w-xs">
              {userProfile.name || 'Profissional'} •{' '}
              {currentProfConfig.hasCouncil && userProfile.registrationNumber
                ? userProfile.registrationNumber
                : userProfile.profession || userProfile.workplace}
            </p>
          </div>
        </div>

        {/* Right: Quick actions & menu */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('interacoes')}
            className="hidden sm:flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition"
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Analisar Prescrição</span>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowMenuDropdown(!showMenuDropdown)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition"
              title="Menu"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {showMenuDropdown && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white py-1.5 border border-slate-200/80 shadow-sm z-50 text-slate-800 divide-y divide-slate-100">
                <div className="px-4 py-2">
                  <p className="text-xs font-semibold text-slate-900">{userProfile.name || 'Profissional'}</p>
                  <p className="text-[11px] text-slate-500">{userProfile.workplace || userProfile.profession}</p>
                </div>
                <div className="py-1">
                  <button
                    onClick={() => {
                      setShowMenuDropdown(false);
                      setActiveTab('perfil');
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                  >
                    <User className="w-4 h-4 text-slate-500" /> Perfil e Ajustes
                  </button>
                  <button
                    onClick={() => {
                      setShowMenuDropdown(false);
                      setActiveTab('receitas');
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                  >
                    <ClipboardList className="w-4 h-4 text-slate-500" /> Receitas Salvas
                  </button>
                  <button
                    onClick={() => {
                      setShowMenuDropdown(false);
                      setActiveTab('intervencoes');
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                  >
                    <FileText className="w-4 h-4 text-slate-500" /> Intervenções
                  </button>
                </div>
                <div className="py-1">
                  <button
                    onClick={() => {
                      setShowMenuDropdown(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                  >
                    <LogOut className="w-4 h-4 text-slate-500" /> Sair da Conta
                  </button>
                  <button
                    onClick={() => {
                      setShowMenuDropdown(false);
                      setEditName(userProfile.name);
                      setEditProfession(userProfile.profession || PROFESSION_OPTIONS[0].label);
                      setEditWorkplace(userProfile.workplace);
                      setEditReg(userProfile.registrationNumber);
                      setEditAvatar(userProfile.avatarUrl);
                      setShowDeleteConfirmInModal(true);
                      setShowProfileModal(true);
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600" /> Excluir Conta
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>

      {/* Expanded Profile Modal (rendered outside sticky/backdrop-blur header so it never clips) */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-xl bg-white p-5 border border-slate-200/80 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-slate-900">Perfil Profissional</h3>
              <button
                onClick={() => setShowProfileModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
              <div className="flex flex-col items-center gap-2">
                <div className="relative h-16 w-16 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
                  {editAvatar ? (
                    <img src={editAvatar} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-slate-700">
                      {editName ? editName.charAt(0).toUpperCase() : 'FC'}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition">
                    <Camera className="inline w-3.5 h-3.5 mr-1" /> Alterar Foto
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                  {editAvatar && (
                    <button
                      type="button"
                      onClick={() => setEditAvatar('')}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                    >
                      Remover
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Nome Completo *</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className={editProfConfig.hasCouncil ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'grid grid-cols-1 gap-3'}>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Profissão / Função *</label>
                  <select
                    value={editProfession}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditProfession(val);
                      if (!getProfessionConfig(val).hasCouncil) {
                        setEditReg('');
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-600 focus:outline-none"
                  >
                    {PROFESSION_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.label}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {editProfConfig.hasCouncil && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      {editProfConfig.councilLabel || 'Registro (CRF/CRM) *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={editProfConfig.councilPlaceholder}
                      value={editReg}
                      onChange={(e) => setEditReg(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {editProfConfig.workplaceLabel}
                </label>
                <input
                  type="text"
                  required
                  placeholder={editProfConfig.workplacePlaceholder}
                  value={editWorkplace}
                  onChange={(e) => setEditWorkplace(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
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

              <div className="pt-3 border-t border-slate-100">
                {!showDeleteConfirmInModal ? (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirmInModal(true)}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir Conta</span>
                  </button>
                ) : (
                  <div className="rounded-xl bg-rose-50/70 p-3 border border-rose-200 space-y-2.5">
                    <div className="flex items-start gap-2 text-rose-800">
                      <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                      <p className="text-xs font-medium">
                        Confirmar exclusão permanente da conta de <strong>{userProfile.name}</strong>?
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirmInModal(false)}
                        className="flex-1 rounded-lg bg-white border border-slate-300 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowProfileModal(false);
                          onDeleteAccount();
                        }}
                        className="flex-1 rounded-lg bg-rose-600 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Confirmar Exclusão
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
