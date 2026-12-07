import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Stethoscope,
  User,
  Camera,
  ArrowRight,
  LogIn,
  UserPlus,
  Lock,
  Mail,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ChevronRight,
  ChevronLeft,
  X
} from 'lucide-react';
import { PROFESSION_OPTIONS, getProfessionConfig } from '../data/professions';
import { SwipeBackContainer } from './SwipeBackContainer';
import { CapsuleLogo } from './CapsuleLogo';
import {
  readAccountsSyncFromLocal,
  upsertAccountSync,
  loadAllSavedAccounts,
  saveActiveSessionLocal,
  doesAccountMatchIdentifier,
  compressAvatarImage,
  removeSavedAccountFromThisDeviceOnly
} from '../utils/accountStorage';

export interface UserProfile {
  id?: string;
  name: string;
  email?: string;
  password?: string;
  profession: string;
  workplace: string;
  registrationNumber: string;
  avatarUrl: string;
  hasPassword?: boolean;
}

interface SplashScreenProps {
  onComplete: (profile: UserProfile) => void;
  onStartDemo?: () => void;
}

export function getSavedAccountsLocal(): UserProfile[] {
  return readAccountsSyncFromLocal();
}

export function upsertSavedAccountLocal(profile: UserProfile): UserProfile[] {
  return upsertAccountSync(profile);
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete, onStartDemo }) => {
  const [step, setStep] = useState<'splash' | 'auth'>('splash');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Saved accounts on this device
  const [savedAccounts, setSavedAccounts] = useState<UserProfile[]>(() => readAccountsSyncFromLocal());

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<UserProfile | null>(null);
  const [showNotFoundQuickCreate, setShowNotFoundQuickCreate] = useState(false);

  // Forgot/Reset Password state
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetSuccessMessage, setResetSuccessMessage] = useState('');

  // Register state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [profession, setProfession] = useState(PROFESSION_OPTIONS[0].label);
  const [workplace, setWorkplace] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [acceptedLgpd, setAcceptedLgpd] = useState(false);
  const [showLgpdDetails, setShowLgpdDetails] = useState(false);

  // Status state
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const profConfig = getProfessionConfig(profession);

  const passwordStrength = (() => {
    const pwd = password || '';
    if (!pwd) return { level: 0, label: '', color: 'bg-slate-200', textColor: 'text-slate-400' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 8 && /[A-Za-z]/.test(pwd) && /[0-9]/.test(pwd)) score++;
    if (pwd.length >= 8 && /[^A-Za-z0-9]/.test(pwd)) score++;
    if (score <= 1 && pwd.length < 6) {
      return { level: 1, label: 'Fraca (mín. 6 caracteres)', color: 'bg-rose-500', textColor: 'text-rose-600' };
    }
    if (score === 1 || (pwd.length >= 6 && score < 2)) {
      return { level: 2, label: 'Média', color: 'bg-amber-500', textColor: 'text-amber-600' };
    }
    return { level: 3, label: 'Forte', color: 'bg-emerald-500', textColor: 'text-emerald-600' };
  })();

  useEffect(() => {
    let mounted = true;
    loadAllSavedAccounts().then((loaded) => {
      if (mounted) {
        setSavedAccounts(loaded);
      }
    });
    return () => {
      mounted = false;
    };
  }, [step, authMode]);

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

  const handleProfessionChange = (newProf: string) => {
    setProfession(newProf);
    const cfg = getProfessionConfig(newProf);
    if (!cfg.hasCouncil) {
      setRegistrationNumber('');
    }
  };

  const handleSelectSavedAccount = (acc: UserProfile) => {
    setErrorMessage('');
    setShowNotFoundQuickCreate(false);
    setResetSuccessMessage('');
    setSelectedAccount(acc);
    setLoginIdentifier(acc.email || acc.name);
    const hasPwd = Boolean((acc.password && acc.password.length > 0) || acc.hasPassword);
    if (!hasPwd) {
      saveActiveSessionLocal(acc);
      onComplete(acc);
    }
  };

  const handleSwitchToQuickCreateFromLogin = () => {
    const idTrimmed = loginIdentifier.trim();
    if (idTrimmed.includes('@')) {
      setEmail(idTrimmed.toLowerCase());
      if (!name) {
        const localPart = idTrimmed.split('@')[0].replace(/[._-]+/g, ' ');
        const formattedName = localPart
          .split(' ')
          .filter(Boolean)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        setName(formattedName);
      }
    } else if (idTrimmed) {
      setName(idTrimmed);
    }
    if (loginPassword) {
      setPassword(loginPassword);
    }
    setErrorMessage('');
    setShowNotFoundQuickCreate(false);
    setAuthMode('register');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setShowNotFoundQuickCreate(false);
    setResetSuccessMessage('');

    const cleanId = loginIdentifier.trim();
    if (!cleanId) {
      setErrorMessage('Informe seu e-mail, usuário ou nome completo para entrar.');
      return;
    }

    setIsLoading(true);
    try {
      const allKnownAccounts = await loadAllSavedAccounts();
      setSavedAccounts(allKnownAccounts);

      const localMatch = allKnownAccounts.find((u) => doesAccountMatchIdentifier(u, cleanId));

      if (localMatch) {
        if (localMatch.password && localMatch.password.length > 0) {
          if (loginPassword !== localMatch.password) {
            const srvRes = await fetch('/api/auth/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ identifier: cleanId, password: loginPassword }),
            }).catch(() => null);

            if (srvRes && srvRes.ok) {
              const srvData = await srvRes.json();
              const loggedUser: UserProfile = { ...localMatch, ...srvData.user, password: loginPassword };
              upsertSavedAccountLocal(loggedUser);
              saveActiveSessionLocal(loggedUser);
              onComplete(loggedUser);
              return;
            }

            setErrorMessage('Senha incorreta. Verifique sua senha ou redefina abaixo.');
            setIsLoading(false);
            return;
          }
        }
        upsertSavedAccountLocal(localMatch);
        saveActiveSessionLocal(localMatch);
        onComplete(localMatch);
        return;
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: cleanId,
          password: loginPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 404 || data?.code === 'ACCOUNT_NOT_FOUND') {
          setShowNotFoundQuickCreate(true);
          setErrorMessage(
            `Nenhuma conta encontrada para "${cleanId}". Toque abaixo para criar sua conta agora.`
          );
        } else {
          setErrorMessage(
            data.error || 'Senha incorreta. Verifique os dados informados.'
          );
        }
        setIsLoading(false);
        return;
      }

      const loggedProfile: UserProfile = {
        ...data.user,
        password: loginPassword || data.user?.password || '',
      };
      upsertSavedAccountLocal(loggedProfile);
      saveActiveSessionLocal(loggedProfile);
      onComplete(loggedProfile);
    } catch {
      setShowNotFoundQuickCreate(true);
      setErrorMessage(
        `Conta "${cleanId}" não localizada neste dispositivo. Toque abaixo para cadastrar.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setShowNotFoundQuickCreate(false);
    setResetSuccessMessage('');

    const cleanId = loginIdentifier.trim();
    if (!cleanId) {
      setErrorMessage('Digite seu e-mail ou nome completo cadastrado.');
      return;
    }
    if (!resetNewPassword || resetNewPassword.trim().length < 3) {
      setErrorMessage('Digite uma nova senha com pelo menos 3 caracteres.');
      return;
    }

    setIsLoading(true);
    try {
      const allAccounts = await loadAllSavedAccounts();
      const matched = allAccounts.find((u) => doesAccountMatchIdentifier(u, cleanId));

      if (matched) {
        const updatedAcc: UserProfile = { ...matched, password: resetNewPassword };
        const nextList = upsertSavedAccountLocal(updatedAcc);
        setSavedAccounts(nextList);
      }

      const srvRes = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: cleanId,
          newPassword: resetNewPassword,
        }),
      }).catch(() => null);

      if (!matched && (!srvRes || !srvRes.ok)) {
        setShowNotFoundQuickCreate(true);
        setErrorMessage('Conta não localizada. Toque abaixo para criar sua conta.');
        setIsLoading(false);
        return;
      }

      setLoginPassword(resetNewPassword);
      setIsResettingPassword(false);
      setResetNewPassword('');
      setResetSuccessMessage('Senha atualizada com sucesso.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setShowNotFoundQuickCreate(false);

    if (!name.trim() || !workplace.trim()) {
      setErrorMessage('Preencha seu nome completo e unidade de atuação.');
      return;
    }
    if (!email.trim()) {
      setErrorMessage('Informe um e-mail ou usuário para acesso.');
      return;
    }
    if (!password || password.trim().length < 3) {
      setErrorMessage('Crie uma senha com pelo menos 3 caracteres.');
      return;
    }
    if (profConfig.hasCouncil && !registrationNumber.trim()) {
      setErrorMessage(`Informe seu ${profConfig.councilLabel || 'Registro no Conselho (CRF)'}.`);
      return;
    }
    if (!acceptedLgpd) {
      setErrorMessage('É necessário aceitar os Termos de Uso e a Política de Privacidade (LGPD) para criar sua conta.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingLocal = savedAccounts.find(
      (u) => u.email && u.email.trim().toLowerCase() === cleanEmail
    );
    if (existingLocal) {
      setErrorMessage(
        `Já existe uma conta cadastrada com "${cleanEmail}". Utilize a opção Entrar.`
      );
      return;
    }

    setIsLoading(true);
    const compressedAvatar = avatarUrl ? await compressAvatarImage(avatarUrl) : '';
    const newProfile: UserProfile = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      email: cleanEmail,
      password: password,
      profession,
      workplace: workplace.trim(),
      registrationNumber: profConfig.hasCouncil ? registrationNumber.trim() : '',
      avatarUrl: compressedAvatar,
    };

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newProfile, isNewRegistration: true }),
      }).catch(() => null);

      if (res && res.status === 409) {
        const errData = await res.json().catch(() => null);
        setErrorMessage(
          errData?.error ||
            `Já existe uma conta cadastrada com "${cleanEmail}". Utilize a aba Entrar.`
        );
        setIsLoading(false);
        return;
      }

      if (res && res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.user?.id) {
          newProfile.id = data.user.id;
        }
      }
    } catch {
      // Offline fallback continues with local storage
    }

    const nextList = upsertSavedAccountLocal(newProfile);
    setSavedAccounts(nextList);
    saveActiveSessionLocal(newProfile);
    setIsLoading(false);
    onComplete(newProfile);
  };

  if (step === 'splash') {
    return (
      <div className="fixed inset-0 z-50 bg-slate-50 text-slate-900 overflow-y-auto">
        <div className="min-h-screen flex flex-col justify-center px-6 py-8 max-w-sm w-full mx-auto">
          {/* Capsule + Title + Subtitle */}
          <div className="text-center flex flex-col items-center">
            <div className="mb-4">
              <CapsuleLogo size="xl" animated />
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              FarmaClick
            </h1>
            <p className="mt-1.5 text-xs font-medium uppercase tracking-widest text-slate-500">
              Referência Farmacêutica & Prescrição Clínica
            </p>
          </div>

          {/* Feature Cards */}
          <div className="mt-7 grid grid-cols-2 gap-3 text-left w-full">
            <div className="rounded-xl bg-white p-4 border border-slate-200/80">
              <ShieldCheck className="h-5 w-5 text-blue-600 mb-2" />
              <h2 className="text-xs font-semibold text-slate-900">Catálogo ANVISA</h2>
              <p className="text-[11px] text-slate-500 mt-0.5">Bulas, apresentações e tarjas</p>
            </div>
            <div className="rounded-xl bg-white p-4 border border-slate-200/80">
              <Stethoscope className="h-5 w-5 text-blue-600 mb-2" />
              <h2 className="text-xs font-semibold text-slate-900">Análise Clínica</h2>
              <p className="text-[11px] text-slate-500 mt-0.5">Interações, alergias e OCR</p>
            </div>
          </div>

          {/* Primary Actions close to cards */}
          <div className="mt-6 w-full space-y-2.5">
            <button
              onClick={() => {
                setAuthMode('login');
                setErrorMessage('');
                setStep('auth');
              }}
              className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 px-5 text-sm font-semibold text-white hover:bg-blue-700 transition"
            >
              <LogIn className="h-4 w-4" />
              <span>Entrar na Conta</span>
            </button>

            <button
              onClick={() => {
                setAuthMode('register');
                setErrorMessage('');
                setStep('auth');
              }}
              className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white py-3 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              <UserPlus className="h-4 w-4 text-slate-600" />
              <span>Criar Conta Profissional</span>
            </button>

            {onStartDemo && (
              <button
                type="button"
                onClick={onStartDemo}
                className="w-full flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50/70 py-2.5 px-5 text-xs font-semibold text-blue-700 hover:bg-blue-100/70 transition"
              >
                <Eye className="h-4 w-4 text-blue-600" />
                <span>Ver demonstração (sem criar conta)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <SwipeBackContainer
      canGoBack={step === 'auth'}
      previousLabel={isResettingPassword ? 'Entrar' : 'Início'}
      onSwipeBack={() => {
        if (isResettingPassword) {
          setIsResettingPassword(false);
          setErrorMessage('');
        } else {
          setStep('splash');
          setErrorMessage('');
        }
      }}
    >
      <div className="fixed inset-0 z-50 bg-slate-50 text-slate-900 overflow-y-auto">
        <div className="min-h-screen flex flex-col px-4 pt-4 pb-8 max-w-md w-full mx-auto">
          {/* Top-Left Back Button anchored at the top */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                if (isResettingPassword) {
                  setIsResettingPassword(false);
                  setErrorMessage('');
                } else {
                  setStep('splash');
                  setErrorMessage('');
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 -ml-1 text-xs font-medium text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 transition"
            >
              <ChevronLeft className="h-4 w-4" />
              Voltar
            </button>
          </div>

          {/* Vertically centered Capsule + Title + Auth Card */}
          <div className="flex-1 flex flex-col justify-center py-4">
            <div className="mb-5 text-center flex flex-col items-center">
              <div className="mb-2.5">
                <CapsuleLogo size="lg" animated />
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">FarmaClick</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {authMode === 'login' ? 'Acesso Profissional' : 'Novo Cadastro'}
              </p>
            </div>

            {/* Auth Card on Light Clinical Surface */}
            <div className="w-full rounded-xl bg-white p-5 border border-slate-200/80 text-slate-900">
              {/* Mode Switcher Tabs */}
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setErrorMessage('');
                setIsResettingPassword(false);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition ${
                authMode === 'login'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setErrorMessage('');
                setIsResettingPassword(false);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition ${
                authMode === 'register'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Criar Conta
            </button>
          </div>

          {errorMessage && (
            <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-medium text-rose-700 space-y-2.5">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
              {showNotFoundQuickCreate && (
                <button
                  type="button"
                  onClick={handleSwitchToQuickCreateFromLogin}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Cadastrar "{loginIdentifier.trim()}"</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {resetSuccessMessage && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <span>{resetSuccessMessage}</span>
            </div>
          )}

          {/* LOGIN VIEW */}
          {authMode === 'login' && (
            <div className="mt-4 space-y-4">
              {savedAccounts.length > 0 && !isResettingPassword && (
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Conta neste dispositivo
                  </label>
                  <div className="rounded-xl border border-slate-200/80 divide-y divide-slate-100 bg-white overflow-hidden">
                    {savedAccounts.map((acc, idx) => {
                      const isSelected =
                        selectedAccount?.id === acc.id ||
                        (loginIdentifier &&
                          (loginIdentifier.toLowerCase() === (acc.email || '').toLowerCase() ||
                            loginIdentifier.toLowerCase() === acc.name.toLowerCase()));
                      return (
                        <div
                          key={acc.id || `${acc.name}-${idx}`}
                          className={`w-full flex items-center justify-between gap-2 p-2.5 transition ${
                            isSelected ? 'bg-blue-50/50' : 'hover:bg-slate-50'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectSavedAccount(acc)}
                            className="flex-1 flex items-center gap-2.5 min-w-0 text-left"
                          >
                            <div className="h-9 w-9 flex-shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 flex items-center justify-center text-xs font-semibold text-slate-700">
                              {acc.avatarUrl ? (
                                <img src={acc.avatarUrl} alt={acc.name} className="h-full w-full object-cover" />
                              ) : (
                                acc.name.charAt(0).toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-slate-900 truncate">{acc.name}</p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {acc.email ? `${acc.email} • ` : ''}
                                {acc.profession}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          </button>

                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              const remaining = await removeSavedAccountFromThisDeviceOnly(acc);
                              setSavedAccounts(remaining);
                              if (selectedAccount?.id === acc.id) {
                                setSelectedAccount(null);
                                setLoginIdentifier('');
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition flex-shrink-0"
                            title="Remover conta salva deste aparelho"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {!isResettingPassword ? (
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      E-mail ou Nome *
                    </label>
                    <div className="relative mt-1">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="nome@email.com"
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-medium text-slate-700">Senha *</label>
                      <button
                        type="button"
                        onClick={() => {
                          setIsResettingPassword(true);
                          setErrorMessage('');
                          setResetSuccessMessage('');
                        }}
                        className="text-[11px] font-medium text-blue-600 hover:text-blue-700"
                      >
                        Redefinir senha
                      </button>
                    </div>
                    <div className="relative mt-1">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showLoginPassword ? 'text' : 'password'}
                        required
                        placeholder="Sua senha"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 pl-9 pr-10 py-2 text-sm focus:border-blue-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-2 flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    <span>{isLoading ? 'Autenticando...' : 'Entrar'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                  <div className="flex items-center gap-2 text-slate-900">
                    <KeyRound className="w-4 h-4 text-blue-600" />
                    <h3 className="text-xs font-semibold">Redefinir Senha</h3>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      E-mail ou Nome Cadastrado *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Digite o e-mail ou nome"
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700">Nova Senha *</label>
                    <input
                      type="password"
                      required
                      placeholder="Nova senha"
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsResettingPassword(false)}
                      className="flex-1 rounded-lg border border-slate-300 bg-white py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="flex-1 rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
                    >
                      Salvar Senha
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* REGISTER VIEW */}
          {authMode === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-3.5">
              <div className="flex flex-col items-center gap-2">
                <div className="relative h-16 w-16 overflow-hidden rounded-full border border-slate-200 bg-slate-100 flex items-center justify-center">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Foto de perfil" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg font-semibold text-slate-600">
                      {name ? name.charAt(0).toUpperCase() : <User className="h-6 w-6 text-slate-400" />}
                    </div>
                  )}
                </div>
                <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 transition">
                  <Camera className="inline w-3.5 h-3.5 mr-1" /> Foto de Perfil
                  <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">Nome Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700">E-mail ou Usuário *</label>
                  <div className="relative mt-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="nome@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 pl-8 pr-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700">Senha *</label>
                  <div className="relative mt-1">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showRegisterPassword ? 'text' : 'password'}
                      required
                      placeholder="Criar senha"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 pl-8 pr-8 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showRegisterPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  {password && (
                    <div className="mt-1.5 space-y-1">
                      <div className="grid grid-cols-3 gap-1">
                        <div className={`h-1 rounded-full ${passwordStrength.level >= 1 ? passwordStrength.color : 'bg-slate-200'}`} />
                        <div className={`h-1 rounded-full ${passwordStrength.level >= 2 ? passwordStrength.color : 'bg-slate-200'}`} />
                        <div className={`h-1 rounded-full ${passwordStrength.level >= 3 ? passwordStrength.color : 'bg-slate-200'}`} />
                      </div>
                      <p className={`text-[11px] font-medium ${passwordStrength.textColor}`}>
                        Força da senha: {passwordStrength.label}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className={profConfig.hasCouncil ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : 'grid grid-cols-1 gap-3'}>
                <div>
                  <label className="block text-xs font-medium text-slate-700">Profissão / Função *</label>
                  <select
                    value={profession}
                    onChange={(e) => handleProfessionChange(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-600 focus:outline-none"
                  >
                    {PROFESSION_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.label}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {profConfig.hasCouncil && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700">
                      {profConfig.councilLabel || 'Registro no Conselho (CRF) *'}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={profConfig.councilPlaceholder || 'Ex: CRF-SP 48291'}
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700">
                  {profConfig.workplaceLabel}
                </label>
                <input
                  type="text"
                  required
                  placeholder={profConfig.workplacePlaceholder}
                  value={workplace}
                  onChange={(e) => setWorkplace(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              {/* LGPD & Terms of Use Consent Checkbox */}
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80 space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={acceptedLgpd}
                    onChange={(e) => setAcceptedLgpd(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 shrink-0"
                  />
                  <span className="leading-snug">
                    Li e concordo com os{' '}
                    <button
                      type="button"
                      onClick={() => setShowLgpdDetails((prev) => !prev)}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      Termos de Uso e Política de Privacidade (LGPD)
                    </button>{' '}
                    *
                  </span>
                </label>

                {showLgpdDetails && (
                  <div className="rounded-lg bg-white p-2.5 border border-slate-200 text-[11px] text-slate-600 leading-relaxed space-y-1">
                    <p className="font-semibold text-slate-900">Conformidade LGPD (Lei nº 13.709/2018):</p>
                    <p>
                      Seus dados cadastrais são utilizados exclusivamente para identificação profissional nos relatórios clínicos do FarmaClick, com isolamento por conta e opção de exclusão permanente a qualquer momento nas configurações do Perfil.
                    </p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50"
              >
                <span>{isLoading ? 'Cadastrando...' : 'Concluir Cadastro'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          {onStartDemo && (
            <div className="mt-4 pt-3 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Ver demonstração sem criar conta</span>
              </button>
            </div>
          )}
            </div>
          </div>
        </div>
      </div>
    </SwipeBackContainer>
  );
};
