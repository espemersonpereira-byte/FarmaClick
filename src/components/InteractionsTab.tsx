import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Plus,
  Trash2,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Stethoscope,
  Pill,
  FileText,
  Send,
  RefreshCw,
  Camera,
  Upload,
  X,
  ScanLine,
  Search,
  ChevronDown,
  Bookmark,
  ClipboardList,
  Download
} from 'lucide-react';
import { Medication, normalizeClinicalDrugName } from '../data/medications';
import { SavedPrescription } from './PrescriptionsTab';
import { exportPrescriptionToPDF } from '../utils/pdfExport';
import { useSwipeBackInterceptor } from './SwipeBackContainer';

interface PrescriptionItem {
  id: string;
  drugName: string;
  dose: string;
  posology: string;
  frequency: string;
  schedule: string;
  route: string;
}

interface InteractionsTabProps {
  medications: Medication[];
  onSaveIntervention: (intervention: any) => void;
  onSavePrescription: (prescription: SavedPrescription) => void;
  onViewPrescriptions?: () => void;
  userProfile?: { name: string; profession: string };
  initialPrescription?: SavedPrescription | null;
  onClearInitialPrescription?: () => void;
}

const ROUTE_PRESETS = [
  'Oral (VO)',
  'Intravenosa (IV / EV)',
  'Intramuscular (IM)',
  'Subcutânea (SC)',
  'Inalatória / Nebulização',
  'Sublingual (SL)',
  'Tópica / Dermatológica',
  'Sonda Enteral (SNE / SNG)',
  'Oftálmica (Colírio)',
  'Nasal',
  'Retal'
];

const FREQUENCY_PRESETS: Array<{ label: string; value: string; defaultSchedule: string }> = [
  { label: '8/8h (3x ao dia)', value: '8/8h', defaultSchedule: '06:00 - 14:00 - 22:00' },
  { label: '12/12h (2x ao dia)', value: '12/12h', defaultSchedule: '08:00 - 20:00' },
  { label: '6/6h (4x ao dia)', value: '6/6h', defaultSchedule: '06:00 - 12:00 - 18:00 - 00:00' },
  { label: '24/24h (1x ao dia - Manhã)', value: '24/24h (1x/dia)', defaultSchedule: '08:00' },
  { label: '1x ao dia (Em jejum)', value: '1x ao dia (Jejum)', defaultSchedule: '06:00 (Em jejum)' },
  { label: '1x ao dia (À noite / Ao deitar)', value: '1x ao dia (Noite)', defaultSchedule: '22:00' },
  { label: '4/4h (6x ao dia)', value: '4/4h', defaultSchedule: '04:00 - 08:00 - 12:00 - 16:00 - 20:00 - 00:00' },
  { label: 'Se necessário (ACM / S/N)', value: 'Se necessário (ACM)', defaultSchedule: 'Se necessário (ACM)' },
  { label: 'Dose única', value: 'Dose única', defaultSchedule: 'Agora (Dose única)' },
  { label: 'Uso contínuo (Bomba de Infusão / BIC)', value: 'Contínuo (BIC)', defaultSchedule: 'Infusão contínua 24h' }
];

const SCHEDULE_PRESETS = [
  '06:00 - 14:00 - 22:00',
  '08:00 - 16:00 - 00:00',
  '08:00 - 20:00',
  '06:00 - 18:00',
  '10:00 - 22:00',
  '06:00 - 12:00 - 18:00 - 00:00',
  '04:00 - 08:00 - 12:00 - 16:00 - 20:00 - 00:00',
  '06:00 (Em jejum)',
  '08:00 (Pela manhã)',
  '12:00 (Após o almoço)',
  '20:00 (À noite)',
  '22:00 (Ao deitar)',
  'Se necessário (ACM)',
  'Agora (Dose única imediata)',
  'Infusão contínua 24h'
];

const POSOLOGY_PRESETS = [
  '1 comprimido via oral de 8 em 8 horas',
  '1 comprimido via oral de 12 em 12 horas',
  '1 comprimido via oral de 6 em 6 horas',
  '1 comprimido via oral 1x ao dia pela manhã',
  '1 cápsula via oral em jejum pela manhã',
  '1 comprimido via oral à noite ao deitar',
  '1 comprimido via oral de 6/6h se dor ou febre (ACM)',
  '2 comprimidos via oral de 12 em 12 horas',
  '40 gotas via oral de 6 em 6 horas se dor ou febre',
  '20 gotas via oral de 8 em 8 horas',
  '10 mL via oral de 8 em 8 horas',
  '5 mL via oral de 12 em 12 horas',
  '1 ampola EV diluída de 8 em 8 horas',
  '1 ampola EV diluída de 12 em 12 horas',
  '1 ampola EV diluída de 6/6h se dor ou náusea (ACM)',
  '1 frasco-ampola EV lento de 12 em 12 horas',
  '1 frasco-ampola EV lento de 8 em 8 horas',
  '1 frasco-ampola EV lento 1x ao dia (24/24h)',
  '1 ampola IM profunda em dose única',
  '1 seringa preenchida via subcutânea (SC) 1x ao dia'
];

const SPECIFIC_DRUG_DOSES: Array<{ pattern: RegExp; doses: string[] }> = [
  {
    pattern: /dipirona/i,
    doses: ['500mg (Comprimido)', '1g (Comprimido)', '500mg/mL (Gotas)', '1g / 2mL (500mg/mL - Ampola Injetável)', '50mg/mL (Solução Oral)']
  },
  {
    pattern: /amoxicilina.*clavulan|clavulin/i,
    doses: ['875mg + 125mg (Comprimido)', '500mg + 125mg (Comprimido)', '400mg + 57mg/5mL (Suspensão Oral)', '250mg + 62,5mg/5mL (Suspensão Oral)', '1g + 200mg (Frasco-Ampola EV)']
  },
  {
    pattern: /amoxicilina/i,
    doses: ['500mg (Cápsula)', '875mg (Comprimido)', '250mg/5mL (Suspensão Oral)', '400mg/5mL (Suspensão Oral)']
  },
  {
    pattern: /omeprazol/i,
    doses: ['20mg (Cápsula)', '40mg (Cápsula)', '40mg (Frasco-Ampola EV)']
  },
  {
    pattern: /pantoprazol/i,
    doses: ['20mg (Comprimido)', '40mg (Comprimido)', '40mg (Frasco-Ampola EV)']
  },
  {
    pattern: /esomeprazol/i,
    doses: ['20mg (Comprimido)', '40mg (Comprimido)', '40mg (Frasco-Ampola EV)']
  },
  {
    pattern: /losartana/i,
    doses: ['50mg (Comprimido)', '25mg (Comprimido)', '100mg (Comprimido)']
  },
  {
    pattern: /enalapril/i,
    doses: ['5mg (Comprimido)', '10mg (Comprimido)', '20mg (Comprimido)']
  },
  {
    pattern: /captopril/i,
    doses: ['12,5mg (Comprimido)', '25mg (Comprimido)', '50mg (Comprimido)']
  },
  {
    pattern: /anlodipino/i,
    doses: ['5mg (Comprimido)', '10mg (Comprimido)', '2,5mg (Comprimido)']
  },
  {
    pattern: /clonazepam|rivotril/i,
    doses: ['0,5mg (Comprimido)', '2mg (Comprimido)', '2,5mg/mL (Gotas)', '0,25mg (Sublingual)']
  },
  {
    pattern: /diazepam|valium/i,
    doses: ['5mg (Comprimido)', '10mg (Comprimido)', '10mg/2mL (Ampola Injetável)']
  },
  {
    pattern: /midazolam|dormonid/i,
    doses: ['7,5mg (Comprimido)', '15mg (Comprimido)', '5mg/5mL (Ampola EV/IM)', '15mg/3mL (Ampola EV/IM)', '50mg/10mL (Ampola EV)']
  },
  {
    pattern: /alprazolam|frontal/i,
    doses: ['0,25mg (Comprimido)', '0,5mg (Comprimido)', '1mg (Comprimido)', '2mg (Comprimido)']
  },
  {
    pattern: /morfina|dimorf/i,
    doses: ['10mg (Comprimido)', '30mg (Comprimido)', '10mg/mL (Ampola 1mL)', '1mg/mL (Ampola 2mL)', '0,2mg/mL (Ampola 1mL)']
  },
  {
    pattern: /tramadol|tramal/i,
    doses: ['50mg (Cápsula)', '100mg (Comprimido)', '100mg/mL (Gotas)', '50mg/1mL (Ampola EV/IM)', '100mg/2mL (Ampola EV/IM)']
  },
  {
    pattern: /fentanil/i,
    doses: ['50mcg/mL (0,05mg/mL - Ampola 2mL)', '50mcg/mL (0,05mg/mL - Frasco 10mL)', '25mcg/h (Adesivo)', '50mcg/h (Adesivo)']
  },
  {
    pattern: /ceftriaxona|rocefin/i,
    doses: ['1g (Frasco-Ampola EV)', '1g (Frasco-Ampola IM)', '500mg (Frasco-Ampola)']
  },
  {
    pattern: /cefepima/i,
    doses: ['1g (Frasco-Ampola EV)', '2g (Frasco-Ampola EV)']
  },
  {
    pattern: /cefalexina/i,
    doses: ['500mg (Comprimido / Cápsula)', '1g (Comprimido)', '250mg/5mL (Suspensão Oral)']
  },
  {
    pattern: /meropenem/i,
    doses: ['500mg (Frasco-Ampola EV)', '1g (Frasco-Ampola EV)', '2g (Dose dobrada EV)']
  },
  {
    pattern: /vancomicina/i,
    doses: ['500mg (Frasco-Ampola EV)', '1g (Frasco-Ampola EV)']
  },
  {
    pattern: /piperacilina|tazocin/i,
    doses: ['4g + 500mg (Frasco-Ampola EV)', '2g + 250mg (Frasco-Ampola EV)']
  },
  {
    pattern: /azitromicina/i,
    doses: ['500mg (Comprimido)', '1g (Dose única)', '200mg/5mL (Suspensão Oral)', '500mg (Frasco-Ampola EV)']
  },
  {
    pattern: /ciprofloxacino/i,
    doses: ['500mg (Comprimido)', '250mg (Comprimido)', '200mg/100mL (Bolsa EV)', '400mg/200mL (Bolsa EV)']
  },
  {
    pattern: /levofloxacino/i,
    doses: ['500mg (Comprimido)', '750mg (Comprimido)', '500mg/100mL (Bolsa EV)']
  },
  {
    pattern: /metronidazol/i,
    doses: ['250mg (Comprimido)', '400mg (Comprimido)', '500mg/100mL (5mg/mL - Bolsa EV)', '100mg/g (Gel Vaginal)']
  },
  {
    pattern: /enoxaparina|clexane/i,
    doses: ['20mg/0,2mL (Seringa SC)', '40mg/0,4mL (Seringa SC)', '60mg/0,6mL (Seringa SC)', '80mg/0,8mL (Seringa SC)']
  },
  {
    pattern: /heparina/i,
    doses: ['5.000 UI/0,25mL (Ampola SC)', '5.000 UI/mL (Frasco 5mL EV)']
  },
  {
    pattern: /furosemida|lasix/i,
    doses: ['40mg (Comprimido)', '20mg/2mL (Ampola EV/IM)']
  },
  {
    pattern: /hidroclorotiazida/i,
    doses: ['25mg (Comprimido)', '50mg (Comprimido)', '12,5mg (Comprimido)']
  },
  {
    pattern: /espironolactona|aldactone/i,
    doses: ['25mg (Comprimido)', '50mg (Comprimido)', '100mg (Comprimido)']
  },
  {
    pattern: /ondansetrona|vonau/i,
    doses: ['4mg (Comprimido)', '8mg (Comprimido)', '4mg/2mL (Ampola EV)', '8mg/4mL (Ampola EV)']
  },
  {
    pattern: /metoclopramida|plasil|bromoprida/i,
    doses: ['10mg (Comprimido)', '4mg/mL (Gotas)', '10mg/2mL (Ampola EV/IM)']
  },
  {
    pattern: /paracetamol|tylenol/i,
    doses: ['500mg (Comprimido)', '750mg (Comprimido)', '200mg/mL (Gotas)']
  },
  {
    pattern: /ibuprofeno|alivium|advil/i,
    doses: ['400mg (Comprimido)', '600mg (Comprimido)', '200mg (Comprimido)', '50mg/mL (Gotas)', '100mg/mL (Gotas)']
  },
  {
    pattern: /cetoprofeno|profenid/i,
    doses: ['100mg (Comprimido)', '150mg (Comprimido)', '20mg/mL (Gotas)', '100mg (Frasco-Ampola EV)', '100mg/2mL (Ampola IM)']
  },
  {
    pattern: /diclofenaco|voltaren|cataflam/i,
    doses: ['50mg (Comprimido)', '75mg/3mL (Ampola IM)', '100mg (Comprimido Retard)']
  },
  {
    pattern: /nimesulida/i,
    doses: ['100mg (Comprimido)', '50mg/mL (Gotas)']
  },
  {
    pattern: /dexametasona|decadron/i,
    doses: ['4mg (Comprimido)', '0,5mg (Comprimido)', '4mg/mL - Ampola 2,5mL (10mg EV/IM)', '2mg/mL - Ampola 1mL']
  },
  {
    pattern: /prednisona|meticorten/i,
    doses: ['5mg (Comprimido)', '20mg (Comprimido)']
  },
  {
    pattern: /prednisolona|prelone/i,
    doses: ['20mg (Comprimido)', '5mg (Comprimido)', '3mg/mL (Solução Oral)']
  },
  {
    pattern: /hidrocortisona/i,
    doses: ['100mg (Frasco-Ampola EV/IM)', '500mg (Frasco-Ampola EV/IM)']
  },
  {
    pattern: /metformina|glifage/i,
    doses: ['500mg (Comprimido / XR)', '850mg (Comprimido)', '1g (Comprimido)']
  },
  {
    pattern: /insulina/i,
    doses: ['100 UI/mL (Frasco 10mL)', '100 UI/mL (Caneta 3mL)', '10 UI SC', '20 UI SC', 'Conforme esquema HGT']
  },
  {
    pattern: /sinvastatina|atorvastatina|rosuvastatina/i,
    doses: ['10mg (Comprimido)', '20mg (Comprimido)', '40mg (Comprimido)', '80mg (Comprimido)']
  },
  {
    pattern: /aas|acetilsalic[ií]lico|aspirina/i,
    doses: ['100mg (Comprimido)', '500mg (Comprimido)']
  },
  {
    pattern: /clopidogrel/i,
    doses: ['75mg (Comprimido)', '300mg (Dose de Ataque)']
  },
  {
    pattern: /rivaroxabana|xarelto/i,
    doses: ['10mg (Comprimido)', '15mg (Comprimido)', '20mg (Comprimido)']
  },
  {
    pattern: /apixabana|eliquis/i,
    doses: ['2,5mg (Comprimido)', '5mg (Comprimido)']
  },
  {
    pattern: /varfarina|marevan/i,
    doses: ['5mg (Comprimido)', '2,5mg (Comprimido)', '1mg (Comprimido)']
  },
  {
    pattern: /haloperidol|haldol/i,
    doses: ['1mg (Comprimido)', '5mg (Comprimido)', '2mg/mL (Gotas)', '5mg/mL (Ampola 1mL IM)']
  },
  {
    pattern: /quetiapina/i,
    doses: ['25mg (Comprimido)', '50mg (Comprimido)', '100mg (Comprimido)', '200mg (Comprimido)']
  },
  {
    pattern: /sertralina/i,
    doses: ['25mg (Comprimido)', '50mg (Comprimido)', '100mg (Comprimido)']
  },
  {
    pattern: /escitalopram|lexapro/i,
    doses: ['10mg (Comprimido)', '15mg (Comprimido)', '20mg (Comprimido)', '20mg/mL (Gotas)']
  },
  {
    pattern: /fluoxetina/i,
    doses: ['10mg (Cápsula)', '20mg (Cápsula)', '20mg/mL (Gotas)']
  },
  {
    pattern: /amitriptilina/i,
    doses: ['25mg (Comprimido)', '75mg (Comprimido)', '10mg (Comprimido)']
  },
  {
    pattern: /pregabalina/i,
    doses: ['25mg (Cápsula)', '50mg (Cápsula)', '75mg (Cápsula)', '150mg (Cápsula)']
  },
  {
    pattern: /escopolamina|buscopan|escopolan/i,
    doses: ['10mg (Drágea)', '10mg/mL (Gotas)', '20mg/mL (Ampola 1mL EV/IM)']
  },
  {
    pattern: /cloreto de s[oó]dio|cedreto de s[oó]dio|soro fisiol[oó]gico/i,
    doses: ['0,9% - 100mL (Bolsa EV)', '0,9% - 250mL (Bolsa EV)', '0,9% - 500mL (Bolsa EV)', '0,9% - 1000mL (Bolsa EV)', '0,9% - 10mL (Ampola)']
  }
];

const DEFAULT_FALLBACK_DOSES = [
  '500mg',
  '1g',
  '250mg',
  '100mg',
  '50mg',
  '40mg',
  '25mg',
  '20mg',
  '10mg',
  '5mg',
  '2mg',
  '875mg + 125mg',
  '500mg/mL (Gotas)',
  '10mg/2mL (Ampola)',
  '1 ampola',
  '1 frasco-ampola',
  '20 gotas',
  '40 gotas',
  '10 mL'
];

export const InteractionsTab: React.FC<InteractionsTabProps> = ({
  medications,
  onSaveIntervention,
  onSavePrescription,
  onViewPrescriptions,
  userProfile,
  initialPrescription,
  onClearInitialPrescription
}) => {
  const [patientName, setPatientName] = useState('');
  const [patientBed, setPatientBed] = useState('');
  const [patientWard, setPatientWard] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientClCr, setPatientClCr] = useState('');
  const [prescriberName, setPrescriberName] = useState('');
  const [allergies, setAllergies] = useState<string[]>([]);
  const [newAllergy, setNewAllergy] = useState('');

  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionItem[]>([]);

  // Form for adding new prescription item with autocomplete over all ANVISA drugs
  const [drugNameInput, setDrugNameInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [doseInput, setDoseInput] = useState('');
  const [posologyInput, setPosologyInput] = useState('');
  const [frequencyInput, setFrequencyInput] = useState('');
  const [scheduleInput, setScheduleInput] = useState('');
  const [routeInput, setRouteInput] = useState('Oral (VO)');
  const [activeFieldDropdown, setActiveFieldDropdown] = useState<'dose' | 'route' | 'posology' | 'frequency' | 'schedule' | null>(null);

  // Photo / PDF OCR & Camera state
  const [prescriptionPhotoUrl, setPrescriptionPhotoUrl] = useState<string | null>(null);
  const [prescriptionMediaType, setPrescriptionMediaType] = useState<'image' | 'pdf' | null>(null);
  const [prescriptionFileName, setPrescriptionFileName] = useState<string | null>(null);
  const [loadingPhotoOCR, setLoadingPhotoOCR] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [loadingAI, setLoadingAI] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [savedToPrescriptionsBanner, setSavedToPrescriptionsBanner] = useState(false);

  useEffect(() => {
    if (initialPrescription) {
      setPatientName(initialPrescription.patientName || '');
      setPatientBed(initialPrescription.patientBed || '');
      setPatientWard(initialPrescription.patientWard || '');
      setPatientAge(initialPrescription.patientAge || '');
      setPatientClCr(initialPrescription.patientClCr || '');
      setPrescriberName(initialPrescription.prescriberName || '');
      setAllergies(Array.isArray(initialPrescription.allergies) ? initialPrescription.allergies : []);
      const normalizedLoadedItems = Array.isArray(initialPrescription.items)
        ? initialPrescription.items.map((it) => ({
            ...it,
            drugName: normalizeClinicalDrugName(it.drugName)
          }))
        : [];
      setPrescriptionItems(normalizedLoadedItems);
      setPrescriptionPhotoUrl(initialPrescription.photoUrl || null);
      setAnalysisResult(initialPrescription.analysisResult || null);
      setSuccessBanner(`Receita de "${initialPrescription.patientName || 'Paciente'}" carregada.`);
      if (onClearInitialPrescription) {
        onClearInitialPrescription();
      }
    }
  }, [initialPrescription, onClearInitialPrescription]);

  // Filter autocomplete suggestions from ANVISA catalog
  const drugSuggestions = useMemo(() => {
    const q = drugNameInput.trim().toLowerCase();
    if (!q) return medications.slice(0, 15);
    return medications
      .filter(
        m =>
          m.name.toLowerCase().includes(q) ||
          (m.activePrinciple && m.activePrinciple.toLowerCase().includes(q)) ||
          m.brandNames.some(b => b.toLowerCase().includes(q))
      )
      .slice(0, 20);
  }, [medications, drugNameInput]);

  // Compute dynamic dose options tailored specifically to the medication selected/typed by the user
  const dynamicDoseInfo = useMemo(() => {
    const q = drugNameInput.trim().toLowerCase();
    if (!q) {
      return {
        matchedDrugLabel: '',
        specificDoses: [] as string[],
        allDoses: DEFAULT_FALLBACK_DOSES
      };
    }

    const specificSet = new Set<string>();

    // 1. Check curated clinical dose patterns
    for (const entry of SPECIFIC_DRUG_DOSES) {
      if (entry.pattern.test(q)) {
        entry.doses.forEach(d => specificSet.add(d));
      }
    }

    // 2. Find matching medications in our 7,090 ANVISA catalog & extract concentrations from their official presentations
    const matchedMeds = medications.filter(
      m =>
        m.name.toLowerCase() === q ||
        (m.activePrinciple && m.activePrinciple.toLowerCase() === q) ||
        m.name.toLowerCase().includes(q) ||
        (m.activePrinciple && m.activePrinciple.toLowerCase().includes(q))
    );

    const primaryMed = matchedMeds[0];

    for (const med of matchedMeds.slice(0, 5)) {
      // Check curated patterns against activePrinciple as well
      if (med.activePrinciple) {
        for (const entry of SPECIFIC_DRUG_DOSES) {
          if (entry.pattern.test(med.activePrinciple)) {
            entry.doses.forEach(d => specificSet.add(d));
          }
        }
      }

      // Extract clean concentration + form from official ANVISA presentations (e.g., "500 MG COM REV CT..." -> "500 MG (COM REV)")
      if (Array.isArray(med.presentations)) {
        for (const pres of med.presentations) {
          // Match concentration at the start of ANVISA presentation string
          const concMatch = pres.match(
            /^(\d+(?:[.,]\d+)?\s*(?:MG\/ML|MG\/G|MCG\/ML|MCG\/DOSE|UI\/ML|MG|G|MCG|UI|MGL|MEQ\/ML|%)(?:\s*\+\s*\d+(?:[.,]\d+)?\s*(?:MG\/ML|MG\/G|MCG|MG|G|UI|%))*)\s+([A-ZÀ-Ÿ\s]{2,18}?)(?:\s+CT\b|\s+CX\b|\s+FR\b|\s+BL\b|\s+AMP\b|\s+SER\b|\s+X\b|$)/i
          );
          if (concMatch) {
            const conc = concMatch[1].trim();
            const form = concMatch[2].trim();
            specificSet.add(`${conc} (${form})`);
          }
          // Also extract any standalone dosage unit in the presentation
          const simpleConc = pres.match(
            /\b(\d+(?:[.,]\d+)?\s*(?:mg\/ml|mg\/g|mcg\/ml|ui\/ml|mg|g|mcg|ui|%)(?:\s*\+\s*\d+(?:[.,]\d+)?\s*(?:mg|g|mcg|ml|ui))?)\b/i
          );
          if (simpleConc) {
            specificSet.add(simpleConc[1].toUpperCase());
          }
          // Also include the full official ANVISA presentation (truncated cleanly if very long)
          if (pres.length <= 75) {
            specificSet.add(pres);
          }
        }
      }

      if (med.dosageForm) {
        const matches = med.dosageForm.match(
          /\d+(?:[.,]\d+)?\s*(?:mg\/mL|mg\/g|mcg\/mL|UI\/mL|mg|g|mcg|UI|%)(?:\s*[+/]\s*\d+(?:[.,]\d+)?\s*(?:mg|g|mcg|mL|UI))?/gi
        );
        if (matches) {
          matches.forEach(d => specificSet.add(d.trim()));
        }
      }
    }

    const specificDoses = Array.from(specificSet).slice(0, 18);
    const combined = [...specificDoses];
    for (const fb of DEFAULT_FALLBACK_DOSES) {
      if (!combined.some(c => c.toLowerCase() === fb.toLowerCase())) {
        combined.push(fb);
      }
    }

    return {
      matchedDrugLabel: primaryMed ? primaryMed.name : drugNameInput.trim(),
      specificDoses,
      allDoses: combined
    };
  }, [medications, drugNameInput]);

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

  const clearAllPatientAndPrescriptionData = () => {
    setPatientName('');
    setPatientBed('');
    setPatientWard('');
    setPatientAge('');
    setPatientClCr('');
    setPrescriberName('');
    setAllergies([]);
    setNewAllergy('');
    setPrescriptionItems([]);
    setAnalysisResult(null);
    setPrescriptionPhotoUrl(null);
    setPrescriptionMediaType(null);
    setPrescriptionFileName(null);
    setErrorMsg(null);
    setSuccessBanner(null);
  };

  const executeAnalysisForList = async (
    itemsToAnalyze: PrescriptionItem[],
    allergiesToAnalyze: string[],
    pInfo: {
      patientName: string;
      patientBed?: string;
      patientWard?: string;
      patientAge: string;
      patientClCr: string;
    }
  ) => {
    if (itemsToAnalyze.length === 0) {
      setErrorMsg('Adicione pelo menos um medicamento à prescrição para executar a análise.');
      return;
    }

    setLoadingAI(true);
    setErrorMsg(null);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);
      const response = await fetch('/api/clinical-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          prescriptionItems: itemsToAnalyze,
          patientAllergies: allergiesToAnalyze,
          patientInfo: pInfo
        })
      });
      clearTimeout(timeoutId);

      const rawText = await response.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (!response.ok || !data) {
        throw new Error(data?.error || 'Erro ao realizar análise clínica.');
      }

      setAnalysisResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.name === 'AbortError' ? 'A análise demorou mais que o esperado. Tente novamente.' : (err?.message || 'Erro ao realizar análise clínica.'));
    } finally {
      setLoadingAI(false);
    }
  };

  const handleAddAllergy = (e: React.FormEvent) => {
    e.preventDefault();
    if (newAllergy.trim() && !allergies.includes(newAllergy.trim())) {
      const updated = [...allergies, newAllergy.trim()];
      setAllergies(updated);
      setNewAllergy('');
      if (prescriptionItems.length > 0) {
        executeAnalysisForList(prescriptionItems, updated, {
          patientName,
          patientBed,
          patientWard,
          patientAge,
          patientClCr
        });
      }
    }
  };

  const handleRemoveAllergy = (allergy: string) => {
    const updated = allergies.filter(a => a !== allergy);
    setAllergies(updated);
    if (prescriptionItems.length > 0) {
      executeAnalysisForList(prescriptionItems, updated, {
        patientName,
        patientBed,
        patientWard,
        patientAge,
        patientClCr
      });
    }
  };

  const handleAddPrescriptionItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drugNameInput.trim()) {
      setErrorMsg('Digite ou selecione o nome do medicamento antes de adicionar.');
      return;
    }
    const newItem: PrescriptionItem = {
      id: Date.now().toString(),
      drugName: normalizeClinicalDrugName(drugNameInput.trim()),
      dose: doseInput.trim() || 'Conforme prescrição',
      posology: posologyInput.trim() || 'Conforme prescrição médica',
      frequency: frequencyInput.trim() || 'Conforme prescrição',
      schedule: scheduleInput.trim() || '08:00',
      route: routeInput || 'Oral'
    };
    const updatedItems = [...prescriptionItems, newItem];
    setPrescriptionItems(updatedItems);
    setDrugNameInput('');
    setDoseInput('');
    setPosologyInput('');
    setFrequencyInput('');
    setScheduleInput('');
    setShowSuggestions(false);
    setErrorMsg(null);
    setSuccessBanner(`"${newItem.drugName}" adicionado à prescrição.`);
    setTimeout(() => setSuccessBanner(null), 4000);

    executeAnalysisForList(updatedItems, allergies, {
      patientName,
      patientBed,
      patientWard,
      patientAge,
      patientClCr
    });
  };

  const handleRemovePrescriptionItem = (id: string) => {
    const updatedItems = prescriptionItems.filter(item => item.id !== id);
    setPrescriptionItems(updatedItems);
    if (updatedItems.length > 0) {
      executeAnalysisForList(updatedItems, allergies, {
        patientName,
        patientBed,
        patientWard,
        patientAge,
        patientClCr
      });
    } else {
      setAnalysisResult(null);
    }
  };

  const runClinicalAnalysis = async () => {
    let itemsToRun = [...prescriptionItems];
    if (drugNameInput.trim()) {
      const autoItem: PrescriptionItem = {
        id: Date.now().toString(),
        drugName: normalizeClinicalDrugName(drugNameInput.trim()),
        dose: doseInput.trim() || 'Conforme prescrição',
        posology: posologyInput.trim() || 'Conforme prescrição médica',
        frequency: frequencyInput.trim() || 'Conforme prescrição',
        schedule: scheduleInput.trim() || '08:00',
        route: routeInput || 'Oral'
      };
      itemsToRun = [...itemsToRun, autoItem];
      setPrescriptionItems(itemsToRun);
      setDrugNameInput('');
      setDoseInput('');
      setPosologyInput('');
      setFrequencyInput('');
      setScheduleInput('');
      setShowSuggestions(false);
    }

    await executeAnalysisForList(itemsToRun, allergies, {
      patientName,
      patientBed,
      patientWard,
      patientAge,
      patientClCr
    });
  };

  // Prepare image or PDF file for high-accuracy OCR without corrupting PDF/HEIC MIME types
  const preparePrescriptionMedia = (
    rawDataUrl: string,
    explicitMimeType?: string
  ): Promise<{ dataUrl: string; mimeType: string; isPdf: boolean }> => {
    const prefixMatch = rawDataUrl.match(/^data:([^;,]+)(?:;[^,]*)*;base64,/);
    const detectedMime = (explicitMimeType || prefixMatch?.[1] || 'image/jpeg').toLowerCase().trim();

    if (detectedMime === 'application/pdf') {
      return Promise.resolve({
        dataUrl: rawDataUrl,
        mimeType: 'application/pdf',
        isPdf: true
      });
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1800;
        let width = img.naturalWidth || img.width || 1600;
        let height = img.naturalHeight || img.height || 1200;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          resolve({ dataUrl: compressed, mimeType: 'image/jpeg', isPdf: false });
        } else {
          resolve({ dataUrl: rawDataUrl, mimeType: detectedMime, isPdf: false });
        }
      };
      img.onerror = () => {
        // Keep original MIME type (e.g. image/heic, image/heif, image/webp) so Gemini decodes it natively on server
        resolve({ dataUrl: rawDataUrl, mimeType: detectedMime, isPdf: false });
      };
      img.src = rawDataUrl;
    });
  };

  // Process uploaded file (image or PDF) or captured prescription photo
  const processPrescriptionImage = async (
    rawDataUrl: string,
    explicitMimeType?: string,
    fileName?: string
  ) => {
    const isIncomingPdf =
      (explicitMimeType || '').toLowerCase() === 'application/pdf' ||
      rawDataUrl.startsWith('data:application/pdf');

    setPrescriptionPhotoUrl(isIncomingPdf ? null : rawDataUrl);
    setPrescriptionMediaType(isIncomingPdf ? 'pdf' : 'image');
    setPrescriptionFileName(fileName || (isIncomingPdf ? 'Prescricao.pdf' : 'Foto da prescrição'));
    setLoadingPhotoOCR(true);
    setErrorMsg(null);
    setSuccessBanner(null);

    // Clear ALL previous patient data (including previous allergies) so data from another patient never leaks
    setPatientName('');
    setPatientBed('');
    setPatientWard('');
    setPatientAge('');
    setPatientClCr('');
    setPrescriberName('');
    setAllergies([]);
    setPrescriptionItems([]);
    setAnalysisResult(null);

    try {
      const { dataUrl, mimeType, isPdf } = await preparePrescriptionMedia(rawDataUrl, explicitMimeType);
      if (!isPdf) {
        setPrescriptionPhotoUrl(dataUrl);
      }

      if (dataUrl.length > 32 * 1024 * 1024) {
        throw new Error('O arquivo selecionado é muito grande (máx. 24 MB). Envie uma foto ou PDF menor.');
      }

      const sendOcrRequest = async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 55000);
        try {
          const response = await fetch('/api/analyze-prescription-photo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            signal: controller.signal,
            body: JSON.stringify({
              imageBase64: dataUrl,
              mimeType,
              patientAllergies: []
            })
          });

          const rawText = await response.text();
          let parsedBody: any = null;
          try {
            parsedBody = rawText ? JSON.parse(rawText) : null;
          } catch {
            parsedBody = null;
          }

          return { response, data: parsedBody };
        } finally {
          clearTimeout(timeoutId);
        }
      };

      let result = await sendOcrRequest();
      // Automatic 1x retry on transient server/gateway errors
      if (!result.response.ok && result.response.status >= 500) {
        await new Promise((r) => setTimeout(r, 900));
        result = await sendOcrRequest();
      }

      const { response, data } = result;
      if (!response.ok || !data) {
        if (response.status === 413) {
          throw new Error('O arquivo enviado é muito grande. Tente tirar uma foto mais leve ou reduzir o PDF.');
        }
        throw new Error(
          data?.error || 'Não foi possível ler a prescrição neste momento. Tente enviar novamente.'
        );
      }

      const extractedName = (data.patientName || '').trim();
      const extractedBed = (data.patientBed || '').trim();
      const extractedWard = (data.patientWard || '').trim();
      const extractedAge = (data.patientAge || '').trim();
      const extractedClCr = (data.patientClCr || '').trim();
      const extractedPrescriber = (data.prescriber || '').trim();
      const extractedAllergies: string[] = Array.isArray(data.allergies)
        ? data.allergies.filter((a: any) => typeof a === 'string' && a.trim().length > 0).map((a: string) => a.trim())
        : [];
      const extractedDrugs: PrescriptionItem[] = Array.isArray(data.extractedItems)
        ? data.extractedItems.map((it: PrescriptionItem) => ({
            ...it,
            drugName: normalizeClinicalDrugName(it.drugName)
          }))
        : [];

      setPatientName(extractedName);
      setPatientBed(extractedBed);
      setPatientWard(extractedWard);
      setPatientAge(extractedAge);
      if (extractedClCr) setPatientClCr(extractedClCr);
      setPrescriberName(extractedPrescriber);
      setAllergies(extractedAllergies);
      setPrescriptionItems(extractedDrugs);

      if (data.analysis) {
        setAnalysisResult(data.analysis);
      } else if (extractedDrugs.length > 0) {
        await executeAnalysisForList(extractedDrugs, extractedAllergies, {
          patientName: extractedName,
          patientBed: extractedBed,
          patientWard: extractedWard,
          patientAge: extractedAge,
          patientClCr: extractedClCr
        });
      }

      if (
        extractedDrugs.length === 0 &&
        !extractedName &&
        !extractedBed &&
        !extractedWard &&
        extractedAllergies.length === 0
      ) {
        setErrorMsg(
          'Não foi possível identificar texto legível no arquivo enviado. Tente aproximar mais a câmera com boa iluminação ou envie o PDF original da prescrição.'
        );
      } else {
        const summaryParts: string[] = [];
        if (extractedName) summaryParts.push(`Paciente: ${extractedName}`);
        if (extractedBed) summaryParts.push(`Leito: ${extractedBed}`);
        if (extractedWard) summaryParts.push(`Setor: ${extractedWard}`);
        if (extractedAllergies.length > 0) summaryParts.push(`Alergias: ${extractedAllergies.join(', ')}`);
        summaryParts.push(`${extractedDrugs.length} medicamento(s)`);

        setSuccessBanner(`Prescrição lida com sucesso! ${summaryParts.join(' • ')}.`);
        setTimeout(() => setSuccessBanner(null), 8000);
      }
    } catch (err: any) {
      console.error(err);
      if (err?.name === 'AbortError') {
        setErrorMsg('A leitura da prescrição demorou mais que o normal. Verifique sua conexão e tente enviar novamente.');
      } else {
        setErrorMsg(err?.message || 'Erro ao analisar o arquivo ou foto da prescrição.');
      }
    } finally {
      setLoadingPhotoOCR(false);
    }
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lowerName = (file.name || '').toLowerCase();
    let resolvedMime = file.type;
    if (!resolvedMime) {
      if (lowerName.endsWith('.pdf')) resolvedMime = 'application/pdf';
      else if (lowerName.endsWith('.png')) resolvedMime = 'image/png';
      else if (lowerName.endsWith('.webp')) resolvedMime = 'image/webp';
      else if (lowerName.endsWith('.heic')) resolvedMime = 'image/heic';
      else if (lowerName.endsWith('.heif')) resolvedMime = 'image/heif';
      else resolvedMime = 'image/jpeg';
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        processPrescriptionImage(reader.result, resolvedMime, file.name);
      }
    };
    reader.onerror = () => {
      setErrorMsg('Não foi possível ler o arquivo selecionado. Tente novamente.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const stopLiveCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraStream(null);
    setCameraReady(false);
    setShowCameraModal(false);
  };

  const startLiveCamera = async () => {
    setErrorMsg(null);
    setCameraReady(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      // Fallback directly to native camera input on browsers without WebRTC getUserMedia
      if (cameraInputRef.current) {
        cameraInputRef.current.click();
      } else {
        setErrorMsg('Use o botão "Câmera" ou "Arquivo / PDF" para enviar a prescrição.');
      }
      return;
    }

    setShowCameraModal(true);

    const constraintAttempts: MediaStreamConstraints[] = [
      {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      },
      { video: { facingMode: 'environment' }, audio: false },
      { video: true, audio: false }
    ];

    let acquiredStream: MediaStream | null = null;
    for (const constraints of constraintAttempts) {
      try {
        acquiredStream = await navigator.mediaDevices.getUserMedia(constraints);
        break;
      } catch {
        // try next fallback constraint
      }
    }

    if (acquiredStream) {
      streamRef.current = acquiredStream;
      setCameraStream(acquiredStream);
    } else {
      setShowCameraModal(false);
      // Gracefully fall back to native device camera file picker when iframe/browser blocks WebRTC
      if (cameraInputRef.current) {
        cameraInputRef.current.click();
      } else {
        setErrorMsg('Câmera ao vivo indisponível neste navegador. Use o botão "Câmera" ou "Arquivo / PDF".');
      }
    }
  };

  // Reliably bind MediaStream to <video> after the modal mounts and start playback (crucial for iOS Safari)
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!showCameraModal || !cameraStream || !videoEl) return;

    videoEl.srcObject = cameraStream;
    videoEl.muted = true;
    videoEl.playsInline = true;

    const handleReady = () => {
      if (videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
        setCameraReady(true);
      }
    };

    videoEl.addEventListener('loadedmetadata', handleReady);
    videoEl.addEventListener('canplay', handleReady);
    videoEl.play().then(handleReady).catch(() => {});

    return () => {
      videoEl.removeEventListener('loadedmetadata', handleReady);
      videoEl.removeEventListener('canplay', handleReady);
    };
  }, [showCameraModal, cameraStream]);

  // Stop camera tracks if user leaves the tab while camera is open
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  useSwipeBackInterceptor(showCameraModal, stopLiveCamera);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('farmaclick_auto_start_camera') === 'true') {
        sessionStorage.removeItem('farmaclick_auto_start_camera');
        startLiveCamera();
      }
    } catch {
      // ignore
    }
  }, []);

  const captureFromLiveCamera = () => {
    const videoEl = videoRef.current;
    if (!videoEl || videoEl.videoWidth === 0 || videoEl.videoHeight === 0) {
      setErrorMsg('Aguarde a imagem da câmera carregar antes de capturar.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth;
    canvas.height = videoEl.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      stopLiveCamera();
      processPrescriptionImage(dataUrl, 'image/jpeg', 'Prescrição escaneada');
    }
  };

  const handleSaveToPrescriptions = () => {
    let itemsToSave = [...prescriptionItems];
    if (drugNameInput.trim()) {
      const autoItem: PrescriptionItem = {
        id: Date.now().toString(),
        drugName: drugNameInput.trim(),
        dose: doseInput.trim() || 'Conforme prescrição',
        posology: posologyInput.trim() || 'Conforme prescrição médica',
        frequency: frequencyInput.trim() || 'Conforme prescrição',
        schedule: scheduleInput.trim() || '08:00',
        route: routeInput || 'Oral'
      };
      itemsToSave = [...itemsToSave, autoItem];
      setPrescriptionItems(itemsToSave);
      setDrugNameInput('');
      setDoseInput('');
      setPosologyInput('');
      setFrequencyInput('');
      setScheduleInput('');
    }

    if (itemsToSave.length === 0 && !patientName.trim() && !prescriptionPhotoUrl) {
      setErrorMsg('Adicione pelo menos um medicamento ou envie a foto da receita antes de salvar.');
      return;
    }

    const newSavedPrescription: SavedPrescription = {
      id: 'rec-' + Date.now(),
      createdAt: new Date().toLocaleString('pt-BR'),
      patientName: patientName.trim() || 'Paciente não informado',
      patientBed: patientBed.trim(),
      patientWard: patientWard.trim(),
      patientAge: patientAge.trim(),
      patientClCr: patientClCr.trim(),
      prescriberName: prescriberName.trim(),
      allergies: [...allergies],
      items: itemsToSave,
      photoUrl: prescriptionPhotoUrl,
      analysisResult: analysisResult,
      savedBy: userProfile?.name
        ? `${userProfile.name} (${userProfile.profession || 'Profissional'})`
        : 'Profissional de Saúde'
    };

    onSavePrescription(newSavedPrescription);
    setErrorMsg(null);
    setSavedToPrescriptionsBanner(true);
    setSuccessBanner('Receita / Prescrição salva com sucesso na página "Receitas"!');
    setTimeout(() => {
      setSuccessBanner(null);
      setSavedToPrescriptionsBanner(false);
    }, 6000);
  };

  const handleExportCurrentPrescriptionPDF = () => {
    if (prescriptionItems.length === 0 && !patientName.trim()) {
      setErrorMsg('Adicione pelo menos um medicamento à prescrição antes de exportar o PDF.');
      return;
    }

    const currentSnapshot: SavedPrescription = {
      id: 'pdf-' + Date.now(),
      createdAt: new Date().toLocaleString('pt-BR'),
      patientName: patientName.trim() || 'Paciente não informado',
      patientBed: patientBed.trim(),
      patientWard: patientWard.trim(),
      patientAge: patientAge.trim(),
      patientClCr: patientClCr.trim(),
      prescriberName: prescriberName.trim(),
      allergies: [...allergies],
      items: [...prescriptionItems],
      photoUrl: prescriptionPhotoUrl,
      analysisResult: analysisResult,
      savedBy: userProfile?.name
        ? `${userProfile.name} (${userProfile.profession || 'Profissional'})`
        : 'Profissional de Saúde'
    };

    exportPrescriptionToPDF(currentSnapshot);
    setSuccessBanner('Relatório da prescrição analisada exportado em PDF com sucesso!');
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  const handleRegisterIntervention = () => {
    if (!analysisResult) return;
    const formattedPatient = [
      patientName || 'Paciente não informado',
      patientBed ? `Leito ${patientBed}` : ''
    ]
      .filter(Boolean)
      .join(' - ');

    const newLog = {
      id: 'int-' + Date.now(),
      timestamp: new Date().toLocaleString('pt-BR'),
      patientName: formattedPatient,
      ward: patientWard || 'Farmácia Clínica',
      pharmacistName: userProfile?.name || 'Farmacêutico Clínico',
      medications: prescriptionItems.map(i => `${i.drugName} (${i.dose})`),
      interventions: Array.isArray(analysisResult.therapeuticAdjustments)
        ? analysisResult.therapeuticAdjustments.map(safeText)
        : [safeText(analysisResult.interventionSummary)],
      status: 'Pendente' as const,
      clinicalOutcome: 'Aguardando validação da equipe médica.'
    };
    onSaveIntervention(newLog);
    setSavedToPrescriptionsBanner(false);
    setSuccessBanner('Intervenção farmacêutica registrada com sucesso! Confira na aba Intervenções.');
    setTimeout(() => setSuccessBanner(null), 4000);
  };

  return (
    <div className="space-y-5 pb-20">
      {/* Clean Page Header with Discreet Top-Right Action Buttons */}
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Análise de Prescrição
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSaveToPrescriptions}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <Bookmark className="w-3.5 h-3.5 text-slate-500" />
            <span>Salvar</span>
          </button>
          {(prescriptionItems.length > 0 || patientName.trim()) && (
            <button
              type="button"
              onClick={handleExportCurrentPrescriptionPDF}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>PDF</span>
            </button>
          )}
        </div>
      </div>

      {successBanner && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800 border border-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successBanner}</span>
          </div>
          <div className="flex items-center gap-2">
            {savedToPrescriptionsBanner && onViewPrescriptions && (
              <button
                type="button"
                onClick={onViewPrescriptions}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 transition"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Ver Receitas</span>
              </button>
            )}
            <button onClick={() => setSuccessBanner(null)} className="text-emerald-600 hover:text-emerald-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center justify-between rounded-xl bg-rose-50 p-3.5 text-xs font-medium text-rose-700 border border-rose-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-500 hover:text-rose-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* OCR Scanner Section (Clean Outlined Secondary Controls) */}
      <div className="rounded-xl bg-white p-4 border border-slate-200/80">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ScanLine className="w-5 h-5 text-slate-600 shrink-0" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Escanear Prescrição (OCR)
              </h2>
              <p className="text-xs text-slate-500">
                Extraia paciente, alergias, leito, setor e medicamentos por foto, câmera ou PDF
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition">
              <Camera className="w-4 h-4 text-slate-600" />
              <span>Câmera</span>
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoFileChange}
                className="hidden"
              />
            </label>

            <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition">
              <Upload className="w-4 h-4 text-slate-600" />
              <span>Arquivo / PDF</span>
              <input
                type="file"
                accept="image/*,application/pdf,.pdf,.heic,.heif,.jpg,.jpeg,.png,.webp"
                onChange={handlePhotoFileChange}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={startLiveCamera}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
            >
              <ScanLine className="w-4 h-4 text-slate-600" />
              <span>Scanner</span>
            </button>
          </div>
        </div>

        {(prescriptionPhotoUrl || prescriptionMediaType || loadingPhotoOCR) && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
            {prescriptionPhotoUrl ? (
              <div className="relative h-20 w-28 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 shrink-0">
                <img
                  src={prescriptionPhotoUrl}
                  alt="Receita enviada"
                  className="h-full w-full object-cover"
                />
                {loadingPhotoOCR && (
                  <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
                    <RefreshCw className="w-5 h-5 text-white animate-spin" />
                  </div>
                )}
              </div>
            ) : prescriptionMediaType === 'pdf' ? (
              <div className="relative h-20 w-28 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 shrink-0 flex flex-col items-center justify-center gap-1 px-2 text-center">
                <FileText className="w-6 h-6 text-rose-600" />
                <span className="text-[10px] font-semibold text-slate-600 truncate max-w-full">
                  {prescriptionFileName || 'PDF'}
                </span>
                {loadingPhotoOCR && (
                  <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
                    <RefreshCw className="w-5 h-5 text-white animate-spin" />
                  </div>
                )}
              </div>
            ) : null}

            <div className="flex-1 text-xs space-y-1 w-full">
              {loadingPhotoOCR ? (
                <p className="font-medium text-slate-700 flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  Lendo paciente, alergias e medicamentos da prescrição...
                </p>
              ) : (
                <>
                  <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Prescrição processada
                  </p>
                  <p className="text-slate-500">
                    Paciente: <strong className="text-slate-700">{patientName || 'Não identificado'}</strong>
                    {patientBed ? ` • Leito: ${patientBed}` : ''}
                    {patientWard ? ` • Setor: ${patientWard}` : ''} •{' '}
                    <strong className="text-slate-700">{prescriptionItems.length} item(ns)</strong>
                  </p>
                  {allergies.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[11px] font-semibold text-rose-700 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" /> Alergias identificadas:
                      </span>
                      {allergies.map((alg) => (
                        <span
                          key={alg}
                          className="rounded bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700"
                        >
                          {alg}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
            {(prescriptionPhotoUrl || prescriptionMediaType) && !loadingPhotoOCR && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleSaveToPrescriptions}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Salvar</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPrescriptionPhotoUrl(null);
                    setPrescriptionMediaType(null);
                    setPrescriptionFileName(null);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-50"
                >
                  Remover
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live WebRTC Camera Modal */}
      {showCameraModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl bg-white p-5 text-slate-900 border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Camera className="w-4 h-4 text-blue-600" /> Escanear Prescrição (OCR)
              </h3>
              <button
                onClick={stopLiveCamera}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative aspect-[3/4] sm:aspect-video w-full overflow-hidden rounded-xl bg-slate-900 border border-slate-200">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              {!cameraReady && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900/80 text-white text-xs">
                  <RefreshCw className="w-5 h-5 animate-spin text-sky-400" />
                  <span>Iniciando câmera de alta resolução...</span>
                </div>
              )}
              {cameraReady && (
                <div className="pointer-events-none absolute inset-4 rounded-lg border-2 border-dashed border-white/60 flex items-end justify-center pb-2">
                  <span className="rounded-md bg-slate-900/70 px-2.5 py-1 text-[11px] font-medium text-white">
                    Enquadre cabeçalho, alergias e medicamentos
                  </span>
                </div>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={stopLiveCamera}
                className="flex-1 rounded-lg border border-slate-300 bg-white py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  stopLiveCamera();
                  cameraInputRef.current?.click();
                }}
                className="flex-1 rounded-lg border border-slate-300 bg-slate-50 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Câmera Nativa
              </button>
              <button
                type="button"
                onClick={captureFromLiveCamera}
                disabled={!cameraReady}
                className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Camera className="w-4 h-4" /> Capturar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Cols: Patient & Prescription Input */}
        <div className="lg:col-span-2 space-y-5">
          {/* Patient Profile & Allergies Card */}
          <div className="rounded-xl bg-white p-5 border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                Identificação do Paciente e Alergias
              </h2>
              {(patientName || patientBed || patientWard || patientAge || patientClCr || prescriberName || prescriptionItems.length > 0) && (
                <button
                  type="button"
                  onClick={clearAllPatientAndPrescriptionData}
                  className="text-xs font-medium text-slate-500 hover:text-rose-600"
                >
                  Limpar dados
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">Paciente</label>
                <input
                  type="text"
                  placeholder="Nome do paciente"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Leito / Quarto</label>
                <input
                  type="text"
                  placeholder="Ex: 302"
                  value={patientBed}
                  onChange={(e) => setPatientBed(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Setor / Unidade</label>
                <input
                  type="text"
                  placeholder="Ex: UTI, Enfermaria"
                  value={patientWard}
                  onChange={(e) => setPatientWard(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Idade</label>
                <input
                  type="text"
                  placeholder="Ex: 58 anos"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">ClCr (mL/min)</label>
                <input
                  type="text"
                  placeholder="Ex: 60 mL/min"
                  value={patientClCr}
                  onChange={(e) => setPatientClCr(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-slate-700">Prescritor / CRM</label>
                <input
                  type="text"
                  placeholder="Nome do médico e CRM"
                  value={prescriberName}
                  onChange={(e) => setPrescriberName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Allergies History */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Alergias Medicamentosas
              </label>
              <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                {allergies.length > 0 ? (
                  allergies.map((allergy) => (
                    <span
                      key={allergy}
                      className="flex items-center gap-1.5 rounded-md bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 border border-rose-200"
                    >
                      {allergy}
                      <button
                        type="button"
                        onClick={() => handleRemoveAllergy(allergy)}
                        className="ml-0.5 text-rose-500 hover:text-rose-800"
                      >
                        ×
                      </button>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">Sem alergias registradas</span>
                )}
              </div>

              <form onSubmit={handleAddAllergy} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Registrar alergia (ex: Penicilinas, Dipirona, Sulfa)..."
                  value={newAllergy}
                  onChange={(e) => setNewAllergy(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                >
                  Adicionar
                </button>
              </form>
            </div>
          </div>

          {/* Prescription Items Card */}
          <div className="rounded-xl bg-white p-5 border border-slate-200/80 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Itens Prescritos ({prescriptionItems.length})
              </h2>
              {prescriptionItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPrescriptionItems([]);
                    setAnalysisResult(null);
                  }}
                  className="text-xs font-medium text-slate-500 hover:text-rose-600"
                >
                  Limpar itens
                </button>
              )}
            </div>

            {/* Added Items List */}
            {prescriptionItems.length > 0 ? (
              <div className="rounded-xl border border-slate-200/80 divide-y divide-slate-100 overflow-hidden">
                {prescriptionItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between p-3.5 bg-white hover:bg-slate-50/70 transition"
                  >
                    <div className="space-y-0.5 min-w-0 pr-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400">
                          {index + 1}.
                        </span>
                        <span className="font-semibold text-slate-900 text-sm">{item.drugName}</span>
                        <span className="rounded bg-slate-100 border border-slate-200/80 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {item.route}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        Dose: {item.dose} • {item.posology}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Aprazamento: {item.frequency} ({item.schedule})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemovePrescriptionItem(item.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition shrink-0"
                      title="Remover medicamento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-2">
                Nenhum medicamento adicionado à prescrição.
              </p>
            )}

            {/* Add Prescription Item Form */}
            <form
              onSubmit={handleAddPrescriptionItem}
              className="rounded-xl bg-slate-50 p-4 border border-slate-200/80 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Incluir Medicamento
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. Nome do Medicamento */}
                <div className="sm:col-span-2 relative">
                  <label className="block text-xs font-medium text-slate-700">
                    Medicamento *
                  </label>
                  <div className="relative mt-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Ex: Dipirona, Butilbrometo de Escopolamina, CLORETO DE SÓDIO 0,9%..."
                      value={drugNameInput}
                      onFocus={() => {
                        setShowSuggestions(true);
                        setActiveFieldDropdown(null);
                      }}
                      onChange={(e) => {
                        setDrugNameInput(e.target.value);
                        setShowSuggestions(true);
                      }}
                      className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-8 text-sm bg-white focus:border-blue-600 focus:outline-none"
                    />
                    {drugNameInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setDrugNameInput('');
                          setDoseInput('');
                        }}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Medication Autocomplete Dropdown */}
                  {showSuggestions && drugSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl bg-white py-1 border border-slate-200/80 shadow-sm z-30 divide-y divide-slate-100">
                      <div className="px-3 py-1.5 text-[10px] font-semibold uppercase text-slate-400 flex items-center justify-between">
                        <span>Catálogo ANVISA</span>
                        <button
                          type="button"
                          onClick={() => setShowSuggestions(false)}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          Fechar
                        </button>
                      </div>
                      {drugSuggestions.map((m) => (
                        <button
                          type="button"
                          key={m.id}
                          onClick={() => {
                            setDrugNameInput(m.name);
                            setShowSuggestions(false);
                            setActiveFieldDropdown('dose');
                          }}
                          className="w-full px-3 py-2 text-left text-xs hover:bg-slate-50 flex items-center justify-between"
                        >
                          <div className="min-w-0 pr-2">
                            <span className="font-semibold text-slate-900 block truncate">{m.name}</span>
                            <span className="text-[11px] text-slate-500 block truncate">
                              {m.activePrinciple || m.therapeuticClass}
                            </span>
                          </div>
                          <span className="rounded bg-slate-100 border border-slate-200/80 px-2 py-0.5 text-[10px] font-medium text-slate-600 shrink-0">
                            {m.isPsychotropic ? 'Portaria 344/98' : m.tarja === 'Livre' ? 'MIP' : `Tarja ${m.tarja}`}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 2. Dose / Concentração */}
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-medium text-slate-700">
                      Dose / Concentração
                    </label>
                  </div>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      placeholder={
                        dynamicDoseInfo.specificDoses[0]
                          ? `${dynamicDoseInfo.specificDoses[0]}`
                          : 'Selecione ou digite...'
                      }
                      value={doseInput}
                      onFocus={() => {
                        setShowSuggestions(false);
                        setActiveFieldDropdown('dose');
                      }}
                      onChange={(e) => {
                        setDoseInput(e.target.value);
                        setActiveFieldDropdown('dose');
                      }}
                      className="w-full rounded-lg border border-slate-300 py-2 pl-3 pr-9 text-sm bg-white focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFieldDropdown(activeFieldDropdown === 'dose' ? null : 'dose')
                      }
                      className="absolute right-2 top-2 rounded-lg p-0.5 text-slate-500 hover:bg-slate-100"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {activeFieldDropdown === 'dose' && (
                    <div className="absolute left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl bg-white py-1 border border-slate-200/80 shadow-sm z-30 divide-y divide-slate-100">
                      <div className="px-3 py-1.5 text-[10px] font-semibold uppercase text-slate-500 bg-slate-50 flex items-center justify-between">
                        <span>
                          {dynamicDoseInfo.specificDoses.length > 0
                            ? `Doses — ${dynamicDoseInfo.matchedDrugLabel}`
                            : 'Concentrações'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveFieldDropdown(null)}
                          className="text-slate-500 hover:text-slate-800"
                        >
                          Fechar
                        </button>
                      </div>

                      {dynamicDoseInfo.specificDoses.map((d, i) => (
                        <button
                          type="button"
                          key={`spec-dose-${i}`}
                          onClick={() => {
                            setDoseInput(d);
                            setActiveFieldDropdown(null);
                          }}
                          className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-900 hover:bg-slate-50 flex items-center justify-between"
                        >
                          <span>{d}</span>
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 shrink-0 ml-2">
                            Padrão
                          </span>
                        </button>
                      ))}

                      {DEFAULT_FALLBACK_DOSES.map((d, i) => (
                        <button
                          type="button"
                          key={`fb-dose-${i}`}
                          onClick={() => {
                            setDoseInput(d);
                            setActiveFieldDropdown(null);
                          }}
                          className="w-full px-3 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-50"
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. Via de Administração */}
                <div className="relative">
                  <label className="block text-xs font-medium text-slate-700">
                    Via de Administração
                  </label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      placeholder="Selecione ou digite..."
                      value={routeInput}
                      onFocus={() => {
                        setShowSuggestions(false);
                        setActiveFieldDropdown('route');
                      }}
                      onChange={(e) => {
                        setRouteInput(e.target.value);
                        setActiveFieldDropdown('route');
                      }}
                      className="w-full rounded-lg border border-slate-300 py-2 pl-3 pr-9 text-sm bg-white focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFieldDropdown(activeFieldDropdown === 'route' ? null : 'route')
                      }
                      className="absolute right-2 top-2 rounded-lg p-0.5 text-slate-500 hover:bg-slate-100"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {activeFieldDropdown === 'route' && (
                    <div className="absolute left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl bg-white py-1 border border-slate-200/80 shadow-sm z-30 divide-y divide-slate-100">
                      {ROUTE_PRESETS.map((r) => (
                        <button
                          type="button"
                          key={r}
                          onClick={() => {
                            setRouteInput(r);
                            setActiveFieldDropdown(null);
                          }}
                          className="w-full px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-50"
                        >
                          {r}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4. Posologia */}
                <div className="sm:col-span-2 relative">
                  <label className="block text-xs font-medium text-slate-700">
                    Posologia
                  </label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      placeholder="Selecione ou digite a posologia..."
                      value={posologyInput}
                      onFocus={() => {
                        setShowSuggestions(false);
                        setActiveFieldDropdown('posology');
                      }}
                      onChange={(e) => {
                        setPosologyInput(e.target.value);
                        setActiveFieldDropdown('posology');
                      }}
                      className="w-full rounded-lg border border-slate-300 py-2 pl-3 pr-9 text-sm bg-white focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFieldDropdown(activeFieldDropdown === 'posology' ? null : 'posology')
                      }
                      className="absolute right-2 top-2 rounded-lg p-0.5 text-slate-500 hover:bg-slate-100"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {activeFieldDropdown === 'posology' && (
                    <div className="absolute left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl bg-white py-1 border border-slate-200/80 shadow-sm z-30 divide-y divide-slate-100">
                      {POSOLOGY_PRESETS.map((p) => (
                        <button
                          type="button"
                          key={p}
                          onClick={() => {
                            setPosologyInput(p);
                            setActiveFieldDropdown(null);
                          }}
                          className="w-full px-3 py-2 text-left text-xs text-slate-800 hover:bg-slate-50"
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 5. Frequência */}
                <div className="relative">
                  <label className="block text-xs font-medium text-slate-700">
                    Frequência
                  </label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      placeholder="Ex: 8/8h, 12/12h"
                      value={frequencyInput}
                      onFocus={() => {
                        setShowSuggestions(false);
                        setActiveFieldDropdown('frequency');
                      }}
                      onChange={(e) => {
                        setFrequencyInput(e.target.value);
                        setActiveFieldDropdown('frequency');
                      }}
                      className="w-full rounded-lg border border-slate-300 py-2 pl-3 pr-9 text-sm bg-white focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFieldDropdown(activeFieldDropdown === 'frequency' ? null : 'frequency')
                      }
                      className="absolute right-2 top-2 rounded-lg p-0.5 text-slate-500 hover:bg-slate-100"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {activeFieldDropdown === 'frequency' && (
                    <div className="absolute left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl bg-white py-1 border border-slate-200/80 shadow-sm z-30 divide-y divide-slate-100">
                      {FREQUENCY_PRESETS.map((f) => (
                        <button
                          type="button"
                          key={f.label}
                          onClick={() => {
                            setFrequencyInput(f.value);
                            setScheduleInput(f.defaultSchedule);
                            setActiveFieldDropdown(null);
                          }}
                          className="w-full px-3 py-2 text-left text-xs hover:bg-slate-50 flex items-center justify-between"
                        >
                          <span className="font-semibold text-slate-800">{f.label}</span>
                          <span className="text-[10px] text-slate-400">{f.defaultSchedule}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 6. Horários Aprazados */}
                <div className="relative">
                  <label className="block text-xs font-medium text-slate-700">
                    Horários Aprazados
                  </label>
                  <div className="relative mt-1">
                    <input
                      type="text"
                      placeholder="Ex: 06:00 - 14:00 - 22:00"
                      value={scheduleInput}
                      onFocus={() => {
                        setShowSuggestions(false);
                        setActiveFieldDropdown('schedule');
                      }}
                      onChange={(e) => {
                        setScheduleInput(e.target.value);
                        setActiveFieldDropdown('schedule');
                      }}
                      className="w-full rounded-lg border border-slate-300 py-2 pl-3 pr-9 text-sm bg-white focus:border-blue-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setActiveFieldDropdown(activeFieldDropdown === 'schedule' ? null : 'schedule')
                      }
                      className="absolute right-2 top-2 rounded-lg p-0.5 text-slate-500 hover:bg-slate-100"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {activeFieldDropdown === 'schedule' && (
                    <div className="absolute left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl bg-white py-1 border border-slate-200/80 shadow-sm z-30 divide-y divide-slate-100">
                      {SCHEDULE_PRESETS.map((s) => (
                        <button
                          type="button"
                          key={s}
                          onClick={() => {
                            setScheduleInput(s);
                            setActiveFieldDropdown(null);
                          }}
                          className="w-full px-3 py-2 text-left text-xs font-medium text-slate-800 hover:bg-slate-50"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                onClick={() => setActiveFieldDropdown(null)}
                className="w-full mt-2 flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                <Plus className="w-4 h-4" /> Incluir na Prescrição
              </button>
            </form>

            {/* Primary Action Button: Solid Blue ("Analisar Prescrição") + Discreet Secondary Save Link */}
            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={runClinicalAnalysis}
                disabled={loadingAI}
                className="w-full sm:flex-1 flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 px-4 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50"
              >
                {loadingAI ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analisando Prescrição...</span>
                  </>
                ) : (
                  <>
                    <Stethoscope className="w-4 h-4" />
                    <span>Analisar Prescrição</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSaveToPrescriptions}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white py-3 px-4 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                <Bookmark className="w-4 h-4 text-slate-500" />
                <span>Salvar</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Analysis Results */}
        <div className="space-y-5">
          <div className="rounded-xl bg-white p-5 border border-slate-200/80 sticky top-20">
            <h2 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-slate-600" /> Parecer Clínico
            </h2>

            {analysisResult ? (
              <div className="space-y-4 text-xs sm:text-sm">
                {/* Summary & Evaluated Drugs */}
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase text-slate-500">
                      Itens Avaliados ({prescriptionItems.length})
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                        analysisResult.requiredIntervention
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {analysisResult.requiredIntervention ? 'Requer Revisão' : 'Sem Conflitos Graves'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {prescriptionItems.map((it) => (
                      <span
                        key={it.id}
                        className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-medium text-slate-800 border border-slate-200/80"
                      >
                        {it.drugName} <span className="text-slate-400">({it.dose})</span>
                      </span>
                    ))}
                  </div>
                  {analysisResult.interventionSummary && (
                    <p className="text-xs text-slate-600 pt-1.5 border-t border-slate-200/80">
                      {safeText(analysisResult.interventionSummary)}
                    </p>
                  )}
                </div>

                {/* Allergy Matches */}
                {analysisResult.allergyRisks && analysisResult.allergyRisks.length > 0 && (
                  <div className="rounded-xl bg-rose-50 p-3.5 border border-rose-200 space-y-2">
                    <div className="flex items-center gap-1.5 text-rose-800 font-semibold text-xs">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" /> Alerta de Alergia
                    </div>
                    {analysisResult.allergyRisks.map((ar: any, idx: number) => (
                      <div key={idx} className="space-y-1 text-slate-800 border-t border-rose-200/70 pt-2 first:border-none first:pt-0">
                        <p className="font-semibold text-rose-900 text-xs">{safeText(ar.drug)}</p>
                        <p className="text-rose-800 text-xs">{safeText(ar.allergyMatch || ar.issue)}</p>
                        <p className="text-[11px] font-medium text-rose-700 mt-0.5">
                          {safeText(ar.recommendation || ar.suggestion)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Interactions */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Interações Medicamentosas
                  </h3>
                  {analysisResult.interactions && analysisResult.interactions.length > 0 ? (
                    analysisResult.interactions.map((inter: any, idx: number) => {
                      const d1 = safeText(inter.drug1);
                      const d2 = safeText(inter.drug2);
                      const sev = safeText(inter.severity) || 'Moderada';
                      const desc = safeText(inter.description);
                      const mech = safeText(inter.mechanism);
                      const mgmt = safeText(inter.management);
                      const isSevere = sev.toLowerCase().includes('grave');

                      return (
                        <div
                          key={idx}
                          className={`rounded-xl p-3.5 border text-xs ${
                            isSevere
                              ? 'bg-rose-50/70 border-rose-200'
                              : 'bg-amber-50/70 border-amber-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-semibold text-slate-900">
                              {d1} {d2 ? `+ ${d2}` : ''}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase shrink-0 ${
                                isSevere ? 'bg-rose-600 text-white' : 'bg-amber-600 text-white'
                              }`}
                            >
                              {sev}
                            </span>
                          </div>
                          {desc && <p className="text-slate-700 mt-1">{desc}</p>}
                          {mech && (
                            <p className="text-[11px] text-slate-500 mt-1">
                              <strong>Mecanismo:</strong> {mech}
                            </p>
                          )}
                          {mgmt && (
                            <p className="text-[11px] font-medium text-slate-800 mt-1">
                              <strong>Conduta:</strong> {mgmt}
                            </p>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 border border-slate-200/80">
                      Nenhuma interação clinicamente significativa identificada entre os{' '}
                      {prescriptionItems.length} itens.
                    </div>
                  )}
                </div>

                {/* ANVISA Prescription Retention */}
                {analysisResult.prescriptionRetention && (
                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/80 space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Dispensação & Retenção (ANVISA)
                    </h3>
                    {typeof analysisResult.prescriptionRetention === 'string' ? (
                      <p className="text-slate-700 text-xs">{analysisResult.prescriptionRetention}</p>
                    ) : Array.isArray(analysisResult.prescriptionRetention) ? (
                      analysisResult.prescriptionRetention.map((item: any, i: number) => (
                        <div key={i} className="text-xs text-slate-700 border-t border-slate-200/70 pt-1.5 first:border-none first:pt-0">
                          <p className="font-semibold text-slate-900">
                            {safeText(item.drug || 'Medicamento')}:{' '}
                            <span className="font-normal text-slate-700">{safeText(item.documentType || item.regulation)}</span>
                          </p>
                          {item.note && <p className="text-[11px] text-slate-500">{safeText(item.note)}</p>}
                        </div>
                      ))
                    ) : typeof analysisResult.prescriptionRetention === 'object' &&
                      analysisResult.prescriptionRetention !== null ? (
                      <div className="text-xs text-slate-700 space-y-0.5">
                        <p className="font-medium">
                          {safeText(
                            analysisResult.prescriptionRetention.type ||
                              analysisResult.prescriptionRetention.regulation ||
                              analysisResult.prescriptionRetention.documentType
                          )}
                        </p>
                        {analysisResult.prescriptionRetention.details && (
                          <p className="text-slate-500">{safeText(analysisResult.prescriptionRetention.details)}</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-slate-700 text-xs">{safeText(analysisResult.prescriptionRetention)}</p>
                    )}
                  </div>
                )}

                {/* Therapeutic Adjustments */}
                {analysisResult.therapeuticAdjustments && (
                  <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/80">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                      Revisão Posológica
                    </h3>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700">
                      {Array.isArray(analysisResult.therapeuticAdjustments) ? (
                        analysisResult.therapeuticAdjustments.map((adj: any, idx: number) => {
                          const text =
                            typeof adj === 'string'
                              ? adj
                              : safeText(
                                  adj.suggestion ||
                                    adj.description ||
                                    adj.adjustment ||
                                    (adj.drug ? `${adj.drug}: ${adj.adjustment || adj.details || ''}` : adj)
                                );
                          return <li key={idx}>{text}</li>;
                        })
                      ) : (
                        <li>{safeText(analysisResult.therapeuticAdjustments)}</li>
                      )}
                    </ul>
                  </div>
                )}

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleRegisterIntervention}
                    className="w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition"
                  >
                    <Send className="w-3.5 h-3.5" /> Registrar Intervenção
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleSaveToPrescriptions}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-slate-500" /> Salvar
                    </button>

                    <button
                      type="button"
                      onClick={handleExportCurrentPrescriptionPDF}
                      className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-500" /> Exportar PDF
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 space-y-2">
                <Stethoscope className="mx-auto h-7 w-7 text-slate-300" />
                <p className="text-xs text-slate-500">
                  Adicione medicamentos ou escaneie uma receita e toque em <strong>Analisar Prescrição</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
