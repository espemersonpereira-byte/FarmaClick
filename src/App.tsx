/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { SplashScreen, upsertSavedAccountLocal } from './components/SplashScreen';
import { HomeTab } from './components/HomeTab';
import { MedicationsTab } from './components/MedicationsTab';
import { InteractionsTab } from './components/InteractionsTab';
import { PrescriptionsTab, SavedPrescription } from './components/PrescriptionsTab';
import { InterventionsTab } from './components/InterventionsTab';
import { ProfileTab } from './components/ProfileTab';
import { SwipeBackContainer, triggerActiveBackInterceptor } from './components/SwipeBackContainer';
import {
  saveActiveSessionLocal,
  loadAllSavedAccounts,
  deleteUserAccountCompletely,
  doesRecordBelongToUser
} from './utils/accountStorage';
import {
  readPrescriptionsSyncFromLocal,
  loadAllSavedPrescriptions,
  persistNewPrescription,
  removeSavedPrescription
} from './utils/prescriptionStorage';
import {
  INITIAL_MEDICATIONS,
  INITIAL_INTERVENTIONS,
  Medication,
  InterventionLog,
  RawAnvisaRecord,
  enrichAnvisaRecord,
  normalizeCatalogDrugKey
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

const TAB_LABELS: Record<string, string> = {
  inicio: 'Início',
  medicamentos: 'Medicamentos',
  interacoes: 'Interações',
  receitas: 'Receitas',
  intervencoes: 'Intervenções',
  perfil: 'Perfil',
};

const DEMO_PRESCRIPTION_EXAMPLE: SavedPrescription = {
  id: 'demo_rx_example_01',
  createdAt: new Date().toISOString(),
  patientName: 'Paciente Exemplo (Demonstração)',
  patientBed: '104-A',
  patientWard: 'Clínica Médica',
  patientAge: '68 anos',
  patientClCr: '28 mL/min',
  prescriberName: 'Dr. Carlos Eduardo Silva (CRM Exemplo)',
  allergies: ['Sulfa'],
  items: [
    {
      id: 'demo_it_1',
      drugName: 'Amoxicilina + Clavulanato de Potássio',
      dose: '875mg + 125mg (Comprimido)',
      posology: '1 comprimido via oral de 12 em 12 horas',
      frequency: '12/12h',
      schedule: '08:00 - 20:00',
      route: 'Oral (VO)',
    },
    {
      id: 'demo_it_2',
      drugName: 'Losartana Potássica',
      dose: '50mg (Comprimido)',
      posology: '1 comprimido via oral 1x ao dia pela manhã',
      frequency: '24/24h (1x/dia)',
      schedule: '08:00',
      route: 'Oral (VO)',
    },
    {
      id: 'demo_it_3',
      drugName: 'Espironolactona',
      dose: '25mg (Comprimido)',
      posology: '1 comprimido via oral 1x ao dia pela manhã',
      frequency: '24/24h (1x/dia)',
      schedule: '08:00',
      route: 'Oral (VO)',
    },
  ],
  analysisResult: {
    requiredIntervention: true,
    interventionSummary:
      'Exemplo de análise farmacêutica: identificado risco de hipercalemia pela associação Losartana + Espironolactona em paciente com ClCr 28 mL/min e necessidade de ajuste renal da Amoxicilina + Clavulanato.',
    allergyRisks: [],
    interactions: [
      {
        drug1: 'Losartana Potássica',
        drug2: 'Espironolactona',
        severity: 'Grave',
        description:
          'Aumento significativo do risco de hipercalemia (potássio sérico elevado), especialmente em pacientes idosos ou com função renal reduzida (ClCr < 30 mL/min).',
        mechanism:
          'Efeito aditivo de retenção renal de potássio por bloqueio do receptor AT1 de angiotensina II somado ao antagonismo da aldosterona.',
        management:
          'Monitorar potássio sérico e função renal nas primeiras 48-72h ou avaliar substituição/ajuste conforme protocolo institucional.',
      },
    ],
    prescriptionRetention: [
      {
        drug: 'Amoxicilina + Clavulanato de Potássio',
        documentType: 'Receita de Controle Especial em 2 vias (RDC 471/2021 - Antimicrobiano)',
        note: 'Validade de 10 dias a partir da emissão; retenção da 2ª via na farmácia/drogaria.',
      },
    ],
    therapeuticAdjustments: [
      'Amoxicilina + Clavulanato (ClCr 28 mL/min): a apresentação 875/125 mg não é recomendada quando ClCr < 30 mL/min; sugere-se ajustar para 500/125 mg de 12/12h.',
      'Monitorar níveis séricos de potássio e creatinina devido ao uso concomitante de BRA + diurético poupador de potássio.',
    ],
  },
  ownerId: 'demo_visitor_session',
  ownerEmail: 'demo@farmaclick.local',
};

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [activeTab, setActiveTabState] = useState<string>('inicio');
  const [tabHistory, setTabHistory] = useState<string[]>([]);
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

  const navigateToTab = useCallback(
    (nextTab: string) => {
      setActiveTabState((currentTab) => {
        if (nextTab === currentTab) return currentTab;
        setTabHistory((prev) => [...prev.slice(-19), currentTab]);
        try {
          window.history.pushState({ farmaclickTab: nextTab }, '');
        } catch {
          // Ignore in restricted iframe contexts
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return nextTab;
      });
    },
    []
  );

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

  // Sync browser/hardware back gesture (popstate) with modal interceptors & tab history
  useEffect(() => {
    const handlePopState = () => {
      if (triggerActiveBackInterceptor()) {
        return;
      }
      handleSwipeBack();
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [handleSwipeBack]);

  useEffect(() => {
    const savedUser = localStorage.getItem('farmaclick_user');
    if (savedUser) {
      try {
        const parsed: UserProfile = JSON.parse(savedUser);
        setUserProfile(parsed);
        // Ensure existing logged-in user is stored across LocalStorage, IndexedDB, and Backend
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

  // Load saved prescriptions from IndexedDB + Backend + LocalStorage on mount and whenever user logs in
  useEffect(() => {
    let mounted = true;
    loadAllSavedPrescriptions().then((loaded) => {
      if (mounted) {
        setSavedPrescriptions(loaded);
      }
    });
    return () => {
      mounted = false;
    };
  }, [userProfile?.id, userProfile?.email, userProfile?.name]);

  // Load the complete active ANVISA database (8,619 unique products / 85,497 active presentations from dados.anvisa.gov.br)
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

  // Filter saved prescriptions and interventions strictly for the currently logged-in user account
  // In Demo Mode, never expose real patient data from any user
  const userPrescriptions = useMemo(() => {
    if (!userProfile) return [];
    if (isDemoMode) return [DEMO_PRESCRIPTION_EXAMPLE];
    return savedPrescriptions.filter((p) => doesRecordBelongToUser(p, userProfile));
  }, [savedPrescriptions, userProfile, isDemoMode]);

  const userInterventions = useMemo(() => {
    if (!userProfile || isDemoMode) return [];
    return interventions.filter((i) => doesRecordBelongToUser(i, userProfile));
  }, [interventions, userProfile, isDemoMode]);

  // Called when a user logs in or registers a brand-new account from SplashScreen (never merges with previous user)
  const handleLoginOrRegisterComplete = (authenticatedProfile: UserProfile) => {
    const cleanProfile: UserProfile = {
      ...authenticatedProfile,
      id: authenticatedProfile.id || `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    };
    setIsDemoMode(false);
    setUserProfile(cleanProfile);
    setPrescriptionToLoadInInteractions(null);
    setTabHistory([]);
    setActiveTabState('inicio');
    saveActiveSessionLocal(cleanProfile);
    upsertSavedAccountLocal(cleanProfile);
  };

  // Public Demo Mode: allows browsing ANVISA catalog and viewing a fictitious prescription analysis without account creation
  const handleStartDemo = () => {
    setIsDemoMode(true);
    setUserProfile({
      id: 'demo_visitor_session',
      name: 'Visitante (Demonstração)',
      email: 'demo@farmaclick.local',
      profession: 'Demonstração Pública',
      workplace: 'Ambiente de Demonstração',
      registrationNumber: 'Isento (Modo Demonstração)',
      avatarUrl: '',
    });
    setPrescriptionToLoadInInteractions(DEMO_PRESCRIPTION_EXAMPLE);
    setTabHistory([]);
    setActiveTabState('medicamentos');
  };

  // Called when the currently logged-in user edits their own profile in ProfileTab or Header
  const handleUpdateProfile = (profile: UserProfile) => {
    if (isDemoMode) {
      setUserProfile((prev) => ({ ...prev, ...profile }));
      return;
    }
    const merged: UserProfile = {
      ...userProfile,
      ...profile,
      id: profile.id || userProfile?.id || `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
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
    if (!isDemoMode && userProfile && userProfile.name) {
      upsertSavedAccountLocal(userProfile);
      fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userProfile),
      }).catch(() => {});
    }
    if (!isDemoMode) {
      localStorage.removeItem('farmaclick_user');
    }
    setIsDemoMode(false);
    setUserProfile(null);
    setPrescriptionToLoadInInteractions(null);
    setTabHistory([]);
    setActiveTabState('inicio');
  };

  const handleDeleteAccount = async () => {
    if (!userProfile) return;
    if (isDemoMode) {
      handleLogout();
      return;
    }
    const accountToDelete = { ...userProfile };

    // Remove prescriptions belonging to this deleted account
    const prescriptionsToDelete = savedPrescriptions.filter((p) =>
      doesRecordBelongToUser(p, accountToDelete)
    );
    for (const p of prescriptionsToDelete) {
      removeSavedPrescription(p.id, savedPrescriptions).catch(() => {});
    }
    setSavedPrescriptions((prev) =>
      prev.filter((p) => !doesRecordBelongToUser(p, accountToDelete))
    );

    // Remove interventions belonging to this deleted account
    setInterventions((prev) =>
      prev.filter((i) => !doesRecordBelongToUser(i, accountToDelete))
    );

    // Permanently delete account from LocalStorage, IndexedDB, and Server
    await deleteUserAccountCompletely(accountToDelete);

    setUserProfile(null);
    setPrescriptionToLoadInInteractions(null);
    setTabHistory([]);
    setActiveTabState('inicio');
  };

  const handleAddIntervention = (log: InterventionLog) => {
    if (isDemoMode) return;
    const enrichedLog: InterventionLog = {
      ...log,
      ownerId: userProfile?.id,
      ownerEmail: userProfile?.email,
    };
    setInterventions(prev => [enrichedLog, ...prev]);
  };

  const handleDeleteIntervention = (id: string) => {
    if (isDemoMode) return;
    setInterventions(prev => prev.filter(item => item.id !== id));
  };

  const handleUpdateInterventionStatus = (id: string, newStatus: 'Aceita' | 'Pendente' | 'Rejeitada') => {
    if (isDemoMode) return;
    setInterventions(prev => prev.map(item => item.id === id ? { ...item, status: newStatus } : item));
  };

  const handleSavePrescription = (prescription: SavedPrescription) => {
    if (isDemoMode) return;
    const enrichedPrescription: SavedPrescription = {
      ...prescription,
      ownerId: userProfile?.id,
      ownerEmail: userProfile?.email,
    };
    setSavedPrescriptions((prev) => {
      const next = [enrichedPrescription, ...prev.filter((p) => p.id !== enrichedPrescription.id)];
      persistNewPrescription(enrichedPrescription, prev).catch((err) =>
        console.error('Erro ao persistir receita:', err)
      );
      return next;
    });
  };

  const handleDeletePrescription = (id: string) => {
    if (isDemoMode) return;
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
    navigateToTab('interacoes');
  };

  const handleAddMedication = (newMed: Medication) => {
    setMedications(prev => [newMed, ...prev]);
  };

  if (!userProfile) {
    return (
      <SplashScreen
        onComplete={handleLoginOrRegisterComplete}
        onStartDemo={handleStartDemo}
      />
    );
  }

  const pendingCount = userInterventions.filter(i => i.status === 'Pendente').length;
  const previousTabId =
    tabHistory.length > 0
      ? tabHistory[tabHistory.length - 1]
      : activeTab !== 'inicio'
        ? 'inicio'
        : null;
  const canGoBackScreen = Boolean(previousTabId);
  const previousScreenLabel = previousTabId ? TAB_LABELS[previousTabId] || 'Tela Anterior' : undefined;

  return (
    <SwipeBackContainer
      canGoBack={canGoBackScreen}
      previousLabel={previousScreenLabel}
      onSwipeBack={handleSwipeBack}
    >
      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-sky-500 selection:text-white pb-24">
        {isDemoMode && (
          <div className="bg-sky-900 text-white px-4 py-2 text-xs border-b border-sky-800">
            <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span className="font-semibold">Modo Demonstração Pública:</span>
                <span className="text-sky-100">
                  Consulte o catálogo ANVISA ou veja um exemplo fictício de análise de prescrição (sem dados reais de pacientes).
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateToTab('medicamentos')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    activeTab === 'medicamentos'
                      ? 'bg-white text-sky-900'
                      : 'bg-sky-800 text-sky-100 hover:bg-sky-700'
                  }`}
                >
                  Catálogo ANVISA
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPrescriptionToLoadInInteractions(DEMO_PRESCRIPTION_EXAMPLE);
                    navigateToTab('interacoes');
                  }}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    activeTab === 'interacoes'
                      ? 'bg-white text-sky-900'
                      : 'bg-sky-800 text-sky-100 hover:bg-sky-700'
                  }`}
                >
                  Ver Exemplo de Análise
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-md bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-slate-900 hover:bg-amber-300 transition"
                >
                  Criar Conta / Entrar
                </button>
              </div>
            </div>
          </div>
        )}
        <Header
          userProfile={userProfile}
          onUpdateProfile={handleUpdateProfile}
          onLogout={handleLogout}
          onDeleteAccount={handleDeleteAccount}
          activeTab={activeTab}
          setActiveTab={navigateToTab}
        />

        <main className="mx-auto max-w-7xl px-4 pt-3.5 pb-6">
          {activeTab === 'inicio' && (
            <HomeTab
              setActiveTab={navigateToTab}
              medications={medications}
              interventions={userInterventions}
              savedPrescriptionsCount={userPrescriptions.length}
              userProfile={userProfile}
            />
          )}
          {activeTab === 'medicamentos' && (
            <MedicationsTab
              medications={medications}
              onAddMedication={handleAddMedication}
              isCatalogLoaded={isCatalogLoaded}
            />
          )}
          {activeTab === 'interacoes' && (
            <InteractionsTab
              medications={medications}
              onSaveIntervention={handleAddIntervention}
              onSavePrescription={handleSavePrescription}
              onViewPrescriptions={() => navigateToTab('receitas')}
              userProfile={userProfile}
              initialPrescription={prescriptionToLoadInInteractions}
              onClearInitialPrescription={() => setPrescriptionToLoadInInteractions(null)}
            />
          )}
          {activeTab === 'receitas' && (
            <PrescriptionsTab
              prescriptions={userPrescriptions}
              onDeletePrescription={handleDeletePrescription}
              onOpenInInteractions={handleOpenPrescriptionInInteractions}
              onGoToNewPrescription={() => navigateToTab('interacoes')}
            />
          )}
          {activeTab === 'intervencoes' && (
            <InterventionsTab
              interventions={userInterventions}
              onAddIntervention={handleAddIntervention}
              onDeleteIntervention={handleDeleteIntervention}
              onUpdateStatus={handleUpdateInterventionStatus}
              userProfile={userProfile}
            />
          )}
          {activeTab === 'perfil' && (
            <ProfileTab
              userProfile={userProfile}
              onUpdateProfile={handleUpdateProfile}
              onLogout={handleLogout}
              onDeleteAccount={handleDeleteAccount}
            />
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          setActiveTab={navigateToTab}
          pendingInterventionsCount={pendingCount}
          savedPrescriptionsCount={userPrescriptions.length}
        />
      </div>
    </SwipeBackContainer>
  );
}
