/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { LaunchSplashScreen } from './components/LaunchSplashScreen';
import { ModeSelectionScreen } from './components/ModeSelectionScreen';
import { ProfessionalGateModal } from './components/ProfessionalGateModal';
import { SettingsModal } from './components/SettingsModal';
import { SplashScreen, upsertSavedAccountLocal } from './components/SplashScreen';
import { MedicationsTab } from './components/MedicationsTab';
import { SavedPrescription } from './components/PrescriptionsTab';
import { SwipeBackContainer, triggerActiveBackInterceptor } from './components/SwipeBackContainer';

// Public Mode Screens (strictly zero doses, zero prescriptions/OCR, zero interventions, zero controlled/conduct)
import { PublicHomeTab } from './components/public/PublicHomeTab';
import { PublicMedicationsTab } from './components/public/PublicMedicationsTab';
import { PublicInteractionsTab } from './components/public/PublicInteractionsTab';
import { PublicMyMedsTab } from './components/public/PublicMyMedsTab';
import { PublicMoreTab } from './components/public/PublicMoreTab';
import { PublicMedicationDetailModal } from './components/public/PublicMedicationDetailModal';

// Professional Mode Screens
import { ProHomeTab, ProMoreSubView } from './components/pro/ProHomeTab';
import { ProControlledTab } from './components/pro/ProControlledTab';
import { ProInteractionsHub } from './components/pro/ProInteractionsHub';
import { ProMoreTab } from './components/pro/ProMoreTab';

import {
  saveActiveSessionLocal,
  loadAllSavedAccounts,
  deleteUserAccountCompletely,
  doesRecordBelongToUser,
} from './utils/accountStorage';
import {
  readPrescriptionsSyncFromLocal,
  loadAllSavedPrescriptions,
  persistNewPrescription,
  removeSavedPrescription,
} from './utils/prescriptionStorage';
import {
  AppMode,
  AppSettings,
  FontSizeMode,
  PersonalMedicationItem,
  ProfessionalVerification,
  ThemeMode,
  loadAppSettings,
  saveAppSettings,
  loadProfessionalVerification,
  saveProfessionalVerification,
  loadPublicFavorites,
  savePublicFavorites,
  loadPublicRecents,
  savePublicRecents,
  loadPersonalMeds,
  savePersonalMeds,
  loadProFavorites,
  saveProFavorites,
  loadProRecents,
  saveProRecents,
} from './utils/appPreferences';
import {
  INITIAL_MEDICATIONS,
  INITIAL_INTERVENTIONS,
  Medication,
  InterventionLog,
  RawAnvisaRecord,
  enrichAnvisaRecord,
  normalizeCatalogDrugKey,
} from './data/medications';

export interface UserProfile {
  id?: string;
  name: string;
  email?: string;
  password?: string;
  profession: string;
  workplace: string;
  registrationNumber: string;
  avatarUrl: string;
}

const PUBLIC_TAB_LABELS: Record<string, string> = {
  inicio: 'Início',
  remedios: 'Remédios',
  interacoes: 'Interações',
  'meus-remedios': 'Meus remédios',
  mais: 'Mais',
};

const PRO_TAB_LABELS: Record<string, string> = {
  inicio: 'Início',
  farmacos: 'Fármacos',
  interacoes: 'Interações',
  controlados: 'Controlados',
  mais: 'Mais',
};

export default function App() {
  // Short launch splash on app open
  const [isLaunching, setIsLaunching] = useState(true);

  // Dual-Mode, Theme, Font Size, Notifications & Professional Verification
  const [settings, setSettings] = useState<AppSettings>(() => loadAppSettings());
  const [proVerification, setProVerification] = useState<ProfessionalVerification | null>(() =>
    loadProfessionalVerification()
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isProGateOpen, setIsProGateOpen] = useState(false);

  // Navigation State
  const [activeTab, setActiveTabState] = useState<string>('inicio');
  const [tabHistory, setTabHistory] = useState<string[]>([]);

  // Public Mode State
  const [publicFavorites, setPublicFavorites] = useState<string[]>(() => loadPublicFavorites());
  const [publicRecents, setPublicRecents] = useState<string[]>(() => loadPublicRecents());
  const [personalMeds, setPersonalMeds] = useState<PersonalMedicationItem[]>(() => loadPersonalMeds());
  const [selectedPublicMed, setSelectedPublicMed] = useState<Medication | null>(null);
  const [publicInitialProblemId, setPublicInitialProblemId] = useState<string | null>(null);

  // Professional Mode State
  const [proFavorites, setProFavorites] = useState<string[]>(() => loadProFavorites());
  const [proRecents, setProRecents] = useState<string[]>(() => loadProRecents());
  const [proMoreSubView, setProMoreSubView] = useState<ProMoreSubView>('hub');
  const [proInitialSelectedMed, setProInitialSelectedMed] = useState<Medication | null>(null);
  const [proInteractionsInitialView, setProInteractionsInitialView] = useState<'quick' | 'ocr' | undefined>(undefined);
  const [showProLoginScreen, setShowProLoginScreen] = useState(false);

  // User Profile & Clinical Data (preserved for Professional Mode)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [medications, setMedications] = useState<Medication[]>(INITIAL_MEDICATIONS);
  const [isCatalogLoaded, setIsCatalogLoaded] = useState<boolean>(false);
  const [interventions, setInterventions] = useState<InterventionLog[]>(() => {
    try {
      const saved = localStorage.getItem('farmaclick_interventions');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_INTERVENTIONS;
  });

  const [savedPrescriptions, setSavedPrescriptions] = useState<SavedPrescription[]>(() =>
    readPrescriptionsSyncFromLocal()
  );
  const [prescriptionToLoadInInteractions, setPrescriptionToLoadInInteractions] =
    useState<SavedPrescription | null>(null);

  // Ensure saved professional mode actually has a saved verification; otherwise reset to mode selection
  useEffect(() => {
    if (settings.mode === 'professional' && !proVerification) {
      setSettings((prev) => ({ ...prev, mode: null }));
    }
  }, [settings.mode, proVerification]);

  // Sync theme (.dark) and accessible font size on <html>
  useEffect(() => {
    const html = document.documentElement;
    if (settings.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    html.classList.remove('fc-font-normal', 'fc-font-large', 'fc-font-xlarge');
    html.classList.add(`fc-font-${settings.fontSize}`);
    saveAppSettings(settings);
  }, [settings]);

  // Persist public & pro favorites/recents/personal meds
  useEffect(() => savePublicFavorites(publicFavorites), [publicFavorites]);
  useEffect(() => savePublicRecents(publicRecents), [publicRecents]);
  useEffect(() => savePersonalMeds(personalMeds), [personalMeds]);
  useEffect(() => saveProFavorites(proFavorites), [proFavorites]);
  useEffect(() => saveProRecents(proRecents), [proRecents]);

  const handleFinishLaunch = useCallback(() => {
    setIsLaunching(false);
  }, []);

  const navigateToTab = useCallback((nextTab: string) => {
    setActiveTabState((currentTab) => {
      if (nextTab === currentTab) return currentTab;
      setTabHistory((prev) => [...prev.slice(-19), currentTab]);
      try {
        window.history.pushState({ farmaclickTab: nextTab }, '');
      } catch {
        // ignore in restricted iframe
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return nextTab;
    });
  }, []);

  const handleSwipeBack = useCallback(() => {
    setTabHistory((prev) => {
      if (prev.length > 0) {
        const previousTab = prev[prev.length - 1];
        setActiveTabState(previousTab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return prev.slice(0, -1);
      }
      setActiveTabState((currentTab) => {
        if (currentTab !== 'inicio') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return 'inicio';
        }
        return currentTab;
      });
      return prev;
    });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      if (triggerActiveBackInterceptor()) return;
      handleSwipeBack();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [handleSwipeBack]);

  // Load saved professional user session if present
  useEffect(() => {
    const savedUser = localStorage.getItem('farmaclick_user');
    if (savedUser) {
      try {
        const parsed: UserProfile = JSON.parse(savedUser);
        setUserProfile(parsed);
        if (parsed && parsed.name) {
          upsertSavedAccountLocal(parsed);
          fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(parsed),
          }).catch(() => {});
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadAllSavedAccounts().catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    loadAllSavedPrescriptions().then((loaded) => {
      if (mounted) setSavedPrescriptions(loaded);
    });
    return () => {
      mounted = false;
    };
  }, [userProfile?.id, userProfile?.email, userProfile?.name]);

  // Load full ANVISA catalog
  useEffect(() => {
    let mounted = true;
    async function loadOfficialAnvisaCatalog() {
      try {
        const res = await fetch('/anvisa-catalog.json');
        if (!res.ok) return;
        const rawList: RawAnvisaRecord[] = await res.json();
        if (!mounted || !Array.isArray(rawList)) return;

        const seenKeys = new Set(
          INITIAL_MEDICATIONS.map((m) => normalizeCatalogDrugKey(m.name))
        );
        const enriched: Medication[] = [];
        for (let i = 0; i < rawList.length; i++) {
          const item = rawList[i];
          const key = normalizeCatalogDrugKey(item.n || '');
          if (key && !seenKeys.has(key)) {
            seenKeys.add(key);
            enriched.push(enrichAnvisaRecord(item, i));
          }
        }
        setMedications([...INITIAL_MEDICATIONS, ...enriched]);
        setIsCatalogLoaded(true);
      } catch (err) {
        console.error('Erro ao carregar catálogo ANVISA completo:', err);
      }
    }
    loadOfficialAnvisaCatalog();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('farmaclick_interventions', JSON.stringify(interventions));
    } catch (e) {
      console.error(e);
    }
  }, [interventions]);

  // Free switch to Public Mode (from first choice or from Professional Mode)
  const enterModeDirectly = (nextMode: AppMode) => {
    setSettings((prev) => ({ ...prev, mode: nextMode }));
    setSelectedPublicMed(null);
    setPublicInitialProblemId(null);
    setProMoreSubView('hub');
    setShowProLoginScreen(false);
    setTabHistory([]);
    setActiveTabState('inicio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchToPublic = () => {
    setIsSettingsOpen(false);
    enterModeDirectly('public');
  };

  // Gated entry into Professional Mode — ALWAYS requires ProfessionalGateModal confirmation
  const handleRequestProfessionalMode = () => {
    setIsSettingsOpen(false);
    setIsProGateOpen(true);
  };

  const handleConfirmProfessionalGate = (verification: ProfessionalVerification) => {
    setProVerification(verification);
    saveProfessionalVerification(verification);
    setIsProGateOpen(false);
    enterModeDirectly('professional');
  };

  const handleChangeTheme = (theme: ThemeMode) => {
    setSettings((prev) => ({ ...prev, theme }));
  };

  const handleChangeFontSize = (fontSize: FontSizeMode) => {
    setSettings((prev) => ({ ...prev, fontSize }));
  };

  const handleToggleNotifications = (notificationsEnabled: boolean) => {
    setSettings((prev) => ({ ...prev, notificationsEnabled }));
  };

  // Public Mode Handlers
  const handleTogglePublicFavorite = (medName: string) => {
    setPublicFavorites((prev) => {
      const exists = prev.some((x) => x.toLowerCase() === medName.toLowerCase());
      return exists
        ? prev.filter((x) => x.toLowerCase() !== medName.toLowerCase())
        : [medName, ...prev];
    });
  };

  const handleSelectPublicMedication = (med: Medication) => {
    setPublicRecents((prev) =>
      [
        med.name,
        ...prev.filter((x) => x.toLowerCase() !== med.name.toLowerCase()),
      ].slice(0, 8)
    );
    setSelectedPublicMed(med);
  };

  const handleAddPublicPersonalMedFromMed = (med: Medication) => {
    setPersonalMeds((prev) => {
      if (prev.some((x) => x.medName.toLowerCase() === med.name.toLowerCase())) return prev;
      return [
        {
          id: `pm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          medId: med.id,
          medName: med.name,
          activePrinciple: med.activePrinciple,
          timePeriod: 'Manhã',
          note: '',
          addedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  // Professional Mode Handlers
  const handleToggleProFavorite = (medName: string) => {
    setProFavorites((prev) => {
      const exists = prev.some((x) => x.toLowerCase() === medName.toLowerCase());
      return exists
        ? prev.filter((x) => x.toLowerCase() !== medName.toLowerCase())
        : [medName, ...prev];
    });
  };

  const handleRecordProRecent = (medName: string) => {
    setProRecents((prev) =>
      [
        medName,
        ...prev.filter((x) => x.toLowerCase() !== medName.toLowerCase()),
      ].slice(0, 12)
    );
  };

  const handleOpenProMedication = (med: Medication) => {
    handleRecordProRecent(med.name);
    setProInitialSelectedMed(med);
    navigateToTab('farmacos');
  };

  // Prescriptions & Interventions scoped to signed-in professional account (or local session if guest pro)
  const userPrescriptions = useMemo(() => {
    if (!userProfile) {
      return savedPrescriptions.filter((p) => !p.ownerId && !p.ownerEmail);
    }
    return savedPrescriptions.filter((p) => doesRecordBelongToUser(p, userProfile));
  }, [savedPrescriptions, userProfile]);

  const userInterventions = useMemo(() => {
    if (!userProfile) {
      return interventions.filter((i) => !i.ownerId && !i.ownerEmail);
    }
    return interventions.filter((i) => doesRecordBelongToUser(i, userProfile));
  }, [interventions, userProfile]);

  const handleLoginOrRegisterComplete = (authenticatedProfile: UserProfile) => {
    const cleanProfile: UserProfile = {
      ...authenticatedProfile,
      id:
        authenticatedProfile.id ||
        `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    };
    setUserProfile(cleanProfile);
    setShowProLoginScreen(false);
    saveActiveSessionLocal(cleanProfile);
    upsertSavedAccountLocal(cleanProfile);
  };

  const handleUpdateProfile = (profile: UserProfile) => {
    const merged: UserProfile = {
      ...userProfile,
      ...profile,
      id:
        profile.id ||
        userProfile?.id ||
        `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    };
    setUserProfile(merged);
    saveActiveSessionLocal(merged);
    upsertSavedAccountLocal(merged);
    fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(merged),
    }).catch(() => {});
  };

  const handleLogout = () => {
    if (userProfile && userProfile.name) {
      upsertSavedAccountLocal(userProfile);
    }
    localStorage.removeItem('farmaclick_user');
    setUserProfile(null);
    setPrescriptionToLoadInInteractions(null);
  };

  const handleDeleteAccount = async () => {
    if (!userProfile) return;
    const accountToDelete = { ...userProfile };
    const prescriptionsToDelete = savedPrescriptions.filter((p) =>
      doesRecordBelongToUser(p, accountToDelete)
    );
    for (const p of prescriptionsToDelete) {
      removeSavedPrescription(p.id, savedPrescriptions).catch(() => {});
    }
    setSavedPrescriptions((prev) =>
      prev.filter((p) => !doesRecordBelongToUser(p, accountToDelete))
    );
    setInterventions((prev) =>
      prev.filter((i) => !doesRecordBelongToUser(i, accountToDelete))
    );
    await deleteUserAccountCompletely(accountToDelete);
    setUserProfile(null);
    setPrescriptionToLoadInInteractions(null);
  };

  const handleAddIntervention = (log: InterventionLog) => {
    const enrichedLog: InterventionLog = {
      ...log,
      ownerId: userProfile?.id,
      ownerEmail: userProfile?.email,
    };
    setInterventions((prev) => [enrichedLog, ...prev]);
  };

  const handleDeleteIntervention = (id: string) => {
    setInterventions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateInterventionStatus = (
    id: string,
    newStatus: 'Aceita' | 'Pendente' | 'Rejeitada'
  ) => {
    setInterventions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const handleSavePrescription = (prescription: SavedPrescription) => {
    const enrichedPrescription: SavedPrescription = {
      ...prescription,
      ownerId: userProfile?.id,
      ownerEmail: userProfile?.email,
    };
    setSavedPrescriptions((prev) => {
      const next = [
        enrichedPrescription,
        ...prev.filter((p) => p.id !== enrichedPrescription.id),
      ];
      persistNewPrescription(enrichedPrescription, prev).catch((err) =>
        console.error('Erro ao persistir receita:', err)
      );
      return next;
    });
  };

  const handleDeletePrescription = (id: string) => {
    setSavedPrescriptions((prev) => {
      const next = prev.filter((item) => item.id !== id);
      removeSavedPrescription(id, prev).catch((err) =>
        console.error('Erro ao excluir receita:', err)
      );
      return next;
    });
  };

  const handleOpenPrescriptionInInteractions = (prescription: SavedPrescription) => {
    setPrescriptionToLoadInInteractions(prescription);
    setProInteractionsInitialView('ocr');
    navigateToTab('interacoes');
  };

  const handleAddMedication = (newMed: Medication) => {
    setMedications((prev) => [newMed, ...prev]);
  };

  // 1) ALWAYS SHOW SHORT LAUNCH SPLASH ON APP OPEN
  if (isLaunching) {
    return <LaunchSplashScreen onFinish={handleFinishLaunch} />;
  }

  // 2) FIRST TIME ONLY: SHOW MODE SELECTION SCREEN
  if (!settings.mode) {
    return (
      <>
        <ModeSelectionScreen
          onSelectPublic={handleSwitchToPublic}
          onRequestProfessional={handleRequestProfessionalMode}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onSwitchToPublic={handleSwitchToPublic}
          onRequestProfessionalMode={handleRequestProfessionalMode}
          onChangeTheme={handleChangeTheme}
          onChangeFontSize={handleChangeFontSize}
          onToggleNotifications={handleToggleNotifications}
        />
        <ProfessionalGateModal
          isOpen={isProGateOpen}
          onCancel={() => setIsProGateOpen(false)}
          onConfirm={handleConfirmProfessionalGate}
          initialVerification={proVerification}
        />
      </>
    );
  }

  // Optional Professional Login/Register Screen (only when requested from Pro Account)
  if (settings.mode === 'professional' && showProLoginScreen) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setShowProLoginScreen(false)}
          className="fixed top-4 right-4 z-50 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm hover:bg-slate-100"
        >
          Continuar sem login
        </button>
        <SplashScreen
          onComplete={handleLoginOrRegisterComplete}
          onStartDemo={() => setShowProLoginScreen(false)}
        />
      </div>
    );
  }

  const mode = settings.mode;
  const labels = mode === 'public' ? PUBLIC_TAB_LABELS : PRO_TAB_LABELS;
  const pendingCount = userInterventions.filter((i) => i.status === 'Pendente').length;
  const previousTabId =
    tabHistory.length > 0
      ? tabHistory[tabHistory.length - 1]
      : activeTab !== 'inicio'
        ? 'inicio'
        : null;

  return (
    <SwipeBackContainer
      canGoBack={Boolean(previousTabId)}
      previousLabel={previousTabId ? labels[previousTabId] || 'Voltar' : undefined}
      onSwipeBack={handleSwipeBack}
    >
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-600 selection:text-white">
        <Header
          mode={mode}
          theme={settings.theme}
          onToggleTheme={() =>
            handleChangeTheme(settings.theme === 'dark' ? 'light' : 'dark')
          }
          onOpenSettings={() => setIsSettingsOpen(true)}
          onGoHome={() => {
            setProMoreSubView('hub');
            navigateToTab('inicio');
          }}
          userProfile={userProfile}
          onOpenAccount={
            mode === 'professional'
              ? () => {
                  setProMoreSubView('conta');
                  navigateToTab('mais');
                }
              : undefined
          }
        />

        {/* Generous bottom padding (pb-28) guarantees zero overlap with fixed BottomNav even at Extra Grande font size */}
        <main className="mx-auto max-w-6xl px-4 pt-5 pb-28">
          {/* ==================== MODO PÚBLICO COMUM (PACIENTE) ==================== */}
          {mode === 'public' && (
            <>
              {activeTab === 'inicio' && (
                <PublicHomeTab
                  medications={medications}
                  favorites={publicFavorites}
                  recents={publicRecents}
                  onSelectMedication={handleSelectPublicMedication}
                  onSelectProblemShortcut={(problemId) => {
                    setPublicInitialProblemId(problemId);
                    navigateToTab('remedios');
                  }}
                  onNavigateTab={navigateToTab}
                />
              )}

              {activeTab === 'remedios' && (
                <PublicMedicationsTab
                  medications={medications}
                  favorites={publicFavorites}
                  onToggleFavorite={handleTogglePublicFavorite}
                  onSelectMedication={handleSelectPublicMedication}
                  initialProblemId={publicInitialProblemId}
                  onClearInitialProblem={() => setPublicInitialProblemId(null)}
                />
              )}

              {activeTab === 'interacoes' && (
                <PublicInteractionsTab medications={medications} />
              )}

              {activeTab === 'meus-remedios' && (
                <PublicMyMedsTab
                  medications={medications}
                  favorites={publicFavorites}
                  personalMeds={personalMeds}
                  onToggleFavorite={handleTogglePublicFavorite}
                  onAddPersonalMed={(item) => setPersonalMeds((prev) => [item, ...prev])}
                  onRemovePersonalMed={(id) =>
                    setPersonalMeds((prev) => prev.filter((x) => x.id !== id))
                  }
                  onSelectMedication={handleSelectPublicMedication}
                />
              )}

              {activeTab === 'mais' && (
                <PublicMoreTab onOpenSettings={() => setIsSettingsOpen(true)} />
              )}

              <PublicMedicationDetailModal
                medication={selectedPublicMed}
                onClose={() => setSelectedPublicMed(null)}
                isFavorite={
                  Boolean(selectedPublicMed) &&
                  publicFavorites.some(
                    (f) => f.toLowerCase() === selectedPublicMed!.name.toLowerCase()
                  )
                }
                onToggleFavorite={handleTogglePublicFavorite}
                isInMyMeds={
                  Boolean(selectedPublicMed) &&
                  personalMeds.some(
                    (m) => m.medName.toLowerCase() === selectedPublicMed!.name.toLowerCase()
                  )
                }
                onAddToMyMeds={handleAddPublicPersonalMedFromMed}
              />
            </>
          )}

          {/* ==================== MODO PROFISSIONAL DE SAÚDE ==================== */}
          {mode === 'professional' && (
            <>
              {activeTab === 'inicio' && (
                <ProHomeTab
                  medications={medications}
                  favorites={proFavorites}
                  recents={proRecents}
                  savedPrescriptionsCount={userPrescriptions.length}
                  pendingInterventionsCount={pendingCount}
                  onSelectMedication={handleOpenProMedication}
                  onNavigateTab={navigateToTab}
                  onOpenInteractionsOcr={() => {
                    setProInteractionsInitialView('ocr');
                    navigateToTab('interacoes');
                  }}
                  onOpenMoreSubView={(sub) => {
                    setProMoreSubView(sub);
                    navigateToTab('mais');
                  }}
                />
              )}

              {activeTab === 'farmacos' && (
                <MedicationsTab
                  medications={medications}
                  onAddMedication={handleAddMedication}
                  isCatalogLoaded={isCatalogLoaded}
                  favorites={proFavorites}
                  onToggleFavorite={handleToggleProFavorite}
                  onRecordRecent={handleRecordProRecent}
                  initialSelectedMed={proInitialSelectedMed}
                  onClearInitialSelectedMed={() => setProInitialSelectedMed(null)}
                />
              )}

              {activeTab === 'interacoes' && (
                <ProInteractionsHub
                  medications={medications}
                  onSaveIntervention={handleAddIntervention}
                  onSavePrescription={handleSavePrescription}
                  onViewPrescriptions={() => {
                    setProMoreSubView('receitas');
                    navigateToTab('mais');
                  }}
                  userProfile={userProfile || undefined}
                  initialPrescription={prescriptionToLoadInInteractions}
                  onClearInitialPrescription={() => setPrescriptionToLoadInInteractions(null)}
                  initialView={proInteractionsInitialView}
                  onClearInitialView={() => setProInteractionsInitialView(undefined)}
                />
              )}

              {activeTab === 'controlados' && <ProControlledTab />}

              {activeTab === 'mais' && (
                <ProMoreTab
                  subView={proMoreSubView}
                  setSubView={setProMoreSubView}
                  medications={medications}
                  favorites={proFavorites}
                  recents={proRecents}
                  onSelectMedication={handleOpenProMedication}
                  prescriptions={userPrescriptions}
                  onDeletePrescription={handleDeletePrescription}
                  onOpenPrescriptionInInteractions={handleOpenPrescriptionInInteractions}
                  onGoToNewPrescription={() => {
                    setProInteractionsInitialView('ocr');
                    navigateToTab('interacoes');
                  }}
                  interventions={userInterventions}
                  onAddIntervention={handleAddIntervention}
                  onDeleteIntervention={handleDeleteIntervention}
                  onUpdateInterventionStatus={handleUpdateInterventionStatus}
                  userProfile={userProfile}
                  onUpdateProfile={handleUpdateProfile}
                  onLogout={handleLogout}
                  onDeleteAccount={handleDeleteAccount}
                  onOpenLoginScreen={() => setShowProLoginScreen(true)}
                  onOpenSettings={() => setIsSettingsOpen(true)}
                  onSwitchToPublic={handleSwitchToPublic}
                />
              )}
            </>
          )}
        </main>

        <BottomNav
          mode={mode}
          activeTab={activeTab}
          setActiveTab={(tab) => {
            if (tab === 'mais' && mode === 'professional' && activeTab === 'mais') {
              setProMoreSubView('hub');
            }
            navigateToTab(tab);
          }}
          badgeCount={pendingCount}
        />

        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onSwitchToPublic={handleSwitchToPublic}
          onRequestProfessionalMode={handleRequestProfessionalMode}
          onChangeTheme={handleChangeTheme}
          onChangeFontSize={handleChangeFontSize}
          onToggleNotifications={handleToggleNotifications}
        />

        <ProfessionalGateModal
          isOpen={isProGateOpen}
          onCancel={() => setIsProGateOpen(false)}
          onConfirm={handleConfirmProfessionalGate}
          initialVerification={proVerification}
        />
      </div>
    </SwipeBackContainer>
  );
}
