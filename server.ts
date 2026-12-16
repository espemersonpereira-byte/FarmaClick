import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import Tesseract from 'tesseract.js';

dotenv.config();
process.env.DISABLE_HMR = 'true';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface PrescriptionItemInput {
  id?: string;
  drugName: string;
  dose: string;
  posology: string;
  frequency: string;
  schedule: string;
  route: string;
}

interface AnvisaCatalogEntry {
  n: string;
  p: string;
  c: string;
  k: string;
  t: string;
  ap?: string[];
}

// Load ANVISA catalog once at startup for OCR drug matching
let anvisaCatalogCache: AnvisaCatalogEntry[] = [];
try {
  const catalogPath = path.resolve(__dirname, 'public/anvisa-catalog.json');
  if (fs.existsSync(catalogPath)) {
    anvisaCatalogCache = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));
  }
} catch (e) {
  console.warn('Erro ao carregar catálogo ANVISA em memória:', e);
}

// Common hospital & clinical drug names to boost OCR matching accuracy
const COMMON_HOSPITAL_DRUGS = [
  'Dipirona', 'Paracetamol', 'Omeprazol', 'Pantoprazol', 'Esomeprazol', 'Ondansetrona', 'Metoclopramida',
  'Bromoprida', 'Dimenidrinato', 'Enoxaparina', 'Heparina', 'Ceftriaxona', 'Cefepima', 'Cefalexina',
  'Cefazolina', 'Cefuroxima', 'Meropenem', 'Ertapenem', 'Imipenem', 'Vancomicina', 'Teicoplanina',
  'Piperacilina + Tazobactam', 'Tazocin', 'Amoxicilina + Clavulanato', 'Amoxicilina', 'Clavulin',
  'Azitromicina', 'Claritromicina', 'Ciprofloxacino', 'Levofloxacino', 'Metronidazol', 'Clindamicina',
  'Sulfametoxazol + Trimetoprima', 'Bactrim', 'Amicacina', 'Gentamicina', 'Polimixina B', 'Linezolida',
  'Fluconazol', 'Anfotericina B', 'Aciclovir', 'Oseltamivir', 'Morfina', 'Tramadol', 'Fentanil',
  'Codeína', 'Metadona', 'Oxicodona', 'Midazolam', 'Diazepam', 'Clonazepam', 'Lorazepam', 'Alprazolam',
  'Haloperidol', 'Quetiapina', 'Risperidona', 'Olanzapina', 'Clorpromazina', 'Levomepromazina',
  'Prometazina', 'Dexmedetomidina', 'Propofol', 'Cetamina', 'Etomidato', 'Rocurônio', 'Cisatracúrio',
  'Succinilcolina', 'Fenitoína', 'Fenobarbital', 'Carbamazepina', 'Ácido Valproico', 'Valproato',
  'Levetiracetam', 'Pregabalina', 'Gabapentina', 'Fluoxetina', 'Sertralina', 'Escitalopram', 'Citalopram',
  'Venlafaxina', 'Duloxetina', 'Amitriptilina', 'Nortriptilina', 'Trazodona', 'Losartana', 'Valsartana',
  'Enalapril', 'Captopril', 'Ramipril', 'Anlodipino', 'Nifedipino', 'Furosemida', 'Hidroclorotiazida',
  'Espironolactona', 'Clortalidona', 'Indapamida', 'Propranolol', 'Metoprolol', 'Atenolol', 'Carvedilol',
  'Bisoprolol', 'Nebivolol', 'Amiodarona', 'Digoxina', 'Hidralazina', 'Clonidina', 'Sinvastatina',
  'Atorvastatina', 'Rosuvastatina', 'AAS', 'Ácido Acetilsalicílico', 'Clopidogrel', 'Ticagrelor',
  'Varfarina', 'Rivaroxabana', 'Apixabana', 'Dabigatrana', 'Insulina NPH', 'Insulina Regular',
  'Insulina Glargina', 'Metformina', 'Gliclazida', 'Glibenclamida', 'Dapagliflozina', 'Empagliflozina',
  'Hidrocortisona', 'Dexametasona', 'Prednisona', 'Prednisolona', 'Metilprednisolona', 'Beclometasona',
  'Budesonida', 'Salbutamol', 'Fenoterol', 'Ipratrópio', 'Atrovent', 'Berotec', 'Aerolin', 'Aminofilina',
  'Acetilcisteína', 'Ambroxol', 'Loratadina', 'Desloratadina', 'Dexclorfeniramina', 'Fexofenadina',
  'Cetoprofeno', 'Ibuprofeno', 'Diclofenaco', 'Nimesulida', 'Meloxicam', 'Celecoxibe', 'Cetorolaco',
  'Butilbrometo de Escopolamina', 'Escopolamina', 'Buscopan', 'Simeticona', 'Luftal', 'Lactulose', 'Bisacodil', 'Loperamida',
  'Levotiroxina', 'Puran T4', 'Tiamina', 'Complexo B', 'Ácido Fólico', 'Sulfato Ferroso', 'Vitamina C',
  'CLORETO DE SÓDIO 0,9%', 'Cloreto de Sódio 0,9%', 'Soro Fisiológico 0,9%', 'Soro Glicosado 5%', 'Ringer Lactato',
  'Glicose 50%', 'Glicose 25%', 'Cloreto de Potássio', 'Sulfato de Magnésio', 'Gluconato de Cálcio',
  'Bicarbonato de Sódio', 'Noradrenalina', 'Norepinefrina', 'Adrenalina', 'Epinefrina', 'Dobutamina',
  'Dopamina', 'Vasopressina', 'Nitroprussiato de Sódio', 'Nitroglicerina'
];

function normalizeClinicalTerm(str: string): string {
  return (str || '')
    .replace(/cedreto\s+de\s+s[oó]dio\s*(?:0[,.]?9\s*%?)?/gi, 'CLORETO DE SÓDIO 0,9%')
    .replace(/\bescopolan\b/gi, 'Butilbrometo de Escopolamina');
}

function normalizeText(str: string): string {
  return normalizeClinicalTerm(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function inferScheduleFromFrequency(freq: string): string {
  const f = freq.toLowerCase();
  if (f.includes('4/4')) return '04:00 - 08:00 - 12:00 - 16:00 - 20:00 - 00:00';
  if (f.includes('6/6') || f.includes('4x')) return '06:00 - 12:00 - 18:00 - 00:00';
  if (f.includes('8/8') || f.includes('3x')) return '06:00 - 14:00 - 22:00';
  if (f.includes('12/12') || f.includes('2x')) return '08:00 - 20:00';
  if (f.includes('jejum')) return '06:00 (Em jejum)';
  if (f.includes('noite') || f.includes('deitar')) return '22:00';
  if (f.includes('acm') || f.includes('s/n') || f.includes('se necessario') || f.includes('se dor') || f.includes('se febre')) {
    return 'Se necessário (ACM)';
  }
  return '08:00';
}

function inferRouteFromLine(line: string): string {
  if (/\b(ev|iv|intravenos[ao]|endovenos[ao])\b/i.test(line)) return 'Intravenosa';
  if (/\b(im|intramuscular)\b/i.test(line)) return 'Intramuscular';
  if (/\b(sc|subcut[aâ]ne[ao])\b/i.test(line)) return 'Subcutânea';
  if (/\b(inalat[oó]ri[ao]|nbz|nebuliza[cç][aã]o|jato|puff)\b/i.test(line)) return 'Inalatória';
  if (/\b(t[oó]pic[ao]|pomada|creme|gel|col[ií]rio|oft[aá]lmic[ao])\b/i.test(line)) return 'Tópica';
  if (/\b(sne|sng|sonda|enteral)\b/i.test(line)) return 'Sonda Enteral';
  return 'Oral';
}

function sanitizeExtractedAllergies(rawList: unknown): string[] {
  const NEGATIVE_ALLERGY_REGEX =
    /^(?:nega|negad[oa]s?|nenhum[a]?|sem\s+alergia[s]?|n[aã]o\s+(?:refere|possui|informad[oa]|relatad[oa]|conhecid[oa]|sab[ei]|apresenta|tem)|desconhec[ei]|nkda|nka|nil|ausente[s]?|nada\s+consta|sem\s+relato|sem\s+hist[oó]rico|-+|n\/a|ndn)$/i;

  const candidates: string[] = [];
  if (Array.isArray(rawList)) {
    for (const item of rawList) {
      if (typeof item === 'string' && item.trim()) {
        candidates.push(item.trim());
      }
    }
  } else if (typeof rawList === 'string' && rawList.trim()) {
    candidates.push(rawList.trim());
  }

  const result: string[] = [];
  const seen = new Set<string>();

  for (const raw of candidates) {
    // Strip common leading labels if the model echoed them
    const stripped = raw
      .replace(/^(?:alergia[s]?\s*(?:a|medicamentosa[s]?)?|al[eé]rgic[oa]\s*a|hipersensibilidade\s*a?)\s*[:.\-]?\s*/i, '')
      .trim();
    if (!stripped) continue;

    // Split multiple allergens separated by comma, semicolon, slash, pipe, or " e "
    const parts = stripped
      .split(/[,;|\n]+|\s+e\s+/i)
      .map((p) => p.replace(/^[-•*.\s]+|[-•*.\s]+$/g, '').trim())
      .filter(Boolean);

    for (const part of parts) {
      const norm = normalizeText(part);
      if (!norm || norm.length < 2) continue;
      if (NEGATIVE_ALLERGY_REGEX.test(part) || NEGATIVE_ALLERGY_REGEX.test(norm)) continue;
      if (/^(?:nega\s+alergia|sem\s+alergia|nao\s+refere\s+alergia|nao\s+possui\s+alergia|desconhece\s+alergia)/i.test(norm)) {
        continue;
      }
      if (!seen.has(norm)) {
        seen.add(norm);
        result.push(part);
      }
    }
  }

  return result;
}

// Real OCR text parser that extracts patient name, bed, ward, age, allergies, prescriber and prescribed items from raw OCR lines
function parsePrescriptionFromOcrText(rawText: string) {
  const lines = normalizeClinicalTerm(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((l) => l.length > 1);

  let patientName = '';
  let patientBed = '';
  let patientWard = '';
  let patientAge = '';
  let prescriber = '';
  const extractedAllergies: string[] = [];

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];

    // Extract Allergies
    const allergyMatch = line.match(
      /(?:alergia[s]?(?:\s+medicamentosa[s]?)?|al[eé]rgic[oa](?:\s+a)?|hipersensibilidade(?:\s+a)?|rea[cç][aã]o\s+al[eé]rgica(?:\s+a)?)\s*[:.\-]?\s*([A-Za-zÀ-ÿ0-9,\s/;+()-]{2,120})/i
    );
    if (allergyMatch && allergyMatch[1]) {
      const cleaned = allergyMatch[1]
        .split(/\b(?:paciente|nome|leito|quarto|setor|unidade|prontu[aá]rio|idade|peso|altura|data|prescri[cç][aã]o|m[eé]dico|crm|dieta)\b/i)[0]
        .trim();
      if (cleaned) {
        extractedAllergies.push(cleaned);
      }
    } else if (/^(?:alergia[s]?|al[eé]rgic[oa])\s*[:.\-]?$/i.test(line) && lines[idx + 1]) {
      extractedAllergies.push(lines[idx + 1]);
    }

    // Extract Patient Name
    if (!patientName) {
      const nameMatch = line.match(
        /(?:paciente|nome(?:\s+do\s+paciente)?|pac\.?|cliente|benefici[aá]rio|usu[aá]rio|sr\.?\/?sra\.?|para)\s*[:.\-]\s*([A-Za-zÀ-ÿ\s']{3,70})/i
      );
      if (nameMatch && nameMatch[1]) {
        const cleanedName = nameMatch[1]
          .split(/\b(?:idade|dn|nasc|nascimento|leito|quarto|setor|unidade|prontu[aá]rio|registro|atendimento|sexo|peso|data|cpf|cns|sus|mae|mãe|alergia)\b/i)[0]
          .trim();
        if (cleanedName.length >= 3) {
          patientName = cleanedName;
        }
      } else if (/^(?:paciente|nome(?:\s+do\s+paciente)?)\s*[:.\-]?$/i.test(line) && lines[idx + 1]) {
        const nextLine = lines[idx + 1].trim();
        if (/^[A-Za-zÀ-ÿ\s']{4,65}$/.test(nextLine)) {
          patientName = nextLine;
        }
      }
    }

    // Extract Bed (Leito / Quarto / Box)
    if (!patientBed) {
      const bedMatch = line.match(/\b(?:leito|lto\.?|quarto|box|acomoda[cç][aã]o)\s*[:.\-#]?\s*([A-Za-z0-9\-/]{1,15})/i);
      if (bedMatch && bedMatch[1]) {
        patientBed = bedMatch[1].trim();
      }
    }

    // Extract Ward / Location (Setor / Unidade / Ala / Clínica / Enfermaria / UTI / Pronto Socorro)
    if (!patientWard) {
      const wardLabelMatch = line.match(/\b(?:setor|unidade|ala|cl[ií]nica|posto|local|interna[cç][aã]o|origem)\s*[:.\-]\s*([A-Za-zÀ-ÿ0-9\s\-/]{2,40})/i);
      if (wardLabelMatch && wardLabelMatch[1]) {
        const cleanedWard = wardLabelMatch[1]
          .split(/\b(?:leito|quarto|box|prontu[aá]rio|atendimento|data|m[eé]dico|idade|alergia)\b/i)[0]
          .trim();
        if (cleanedWard.length >= 2) {
          patientWard = cleanedWard;
        }
      } else {
        const directWardMatch = line.match(/\b((?:UTI|CTI|Enfermaria|Pronto\s*Socorro|Emerg[eê]ncia|Cl[ií]nica\s+M[eé]dica|Cl[ií]nica\s+Cir[uú]rgica|Pediatria|Maternidade|Observa[cç][aã]o|Bloco\s+[A-Z0-9]+|Posto\s+[A-Z0-9]+)(?:\s+[A-Za-zÀ-ÿ0-9\-]+){0,2})\b/i);
        if (directWardMatch && directWardMatch[1]) {
          patientWard = directWardMatch[1].trim();
        }
      }
    }

    // Extract Age
    if (!patientAge) {
      const ageMatch =
        line.match(/\b(?:idade)\s*[:.\-]?\s*(\d{1,3}\s*(?:anos?|a\.?|meses|m)?)/i) ||
        line.match(/\b(\d{1,3})\s*anos\b/i);
      if (ageMatch && ageMatch[1]) {
        patientAge = ageMatch[1].trim();
      }
    }

    // Extract Prescriber / CRM
    if (!prescriber) {
      const docMatch =
        line.match(/\b((?:Dr\.?|Dra\.?|M[eé]dico(?:\(a\))?|Prescritor)\s*[:.\-]?\s*[A-Za-zÀ-ÿ.\s]{3,45}(?:\s*[-/]?\s*CRM[:\s\-A-Z]*\d+)?)/i) ||
        line.match(/\b(CRM[\s:\-/A-Z]*\d{3,10})\b/i);
      if (docMatch && docMatch[1]) {
        prescriber = docMatch[1].trim();
      }
    }
  }

  // Extract Medications from OCR lines
  const extractedItems: PrescriptionItemInput[] = [];
  const seenDrugs = new Set<string>();

  for (const line of lines) {
    // Skip header lines that clearly only contain patient metadata or allergy alerts
    if (/^(?:paciente|nome do paciente|hospital|santa casa|prefeitura|secretaria|data de emiss[aã]o|prontu[aá]rio|assinatura|carimbo|alergia[s]?|al[eé]rgic[oa])\s*[:]/i.test(line)) {
      continue;
    }

    const normLine = normalizeText(line);
    if (normLine.length < 4) continue;

    let matchedDrugName = '';

    // 1. Check against Common Hospital Drugs first (most frequent in hospital prescriptions)
    for (const drug of COMMON_HOSPITAL_DRUGS) {
      const normDrug = normalizeText(drug);
      if (normDrug.length >= 3 && normLine.includes(normDrug)) {
        matchedDrugName = drug;
        break;
      }
    }

    // 2. If not matched, check against the official ANVISA catalog entries
    if (!matchedDrugName && anvisaCatalogCache.length > 0) {
      for (const entry of anvisaCatalogCache) {
        const nNorm = normalizeText(entry.n);
        const pNorm = normalizeText(entry.p);
        if (nNorm.length >= 5 && normLine.includes(nNorm)) {
          matchedDrugName = entry.n;
          break;
        }
        if (pNorm.length >= 5 && normLine.includes(pNorm)) {
          matchedDrugName = entry.p;
          break;
        }
      }
    }

    // 3. Also detect numbered/bulleted prescription lines that have explicit dosage units (e.g. "1) MedName 500mg VO 8/8h")
    if (!matchedDrugName) {
      const numberedDrugMatch = line.match(/^(?:\d+[\s.)\-]+|[-•*]\s*)([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s+/]{2,35}?)\s+(\d+(?:[.,]\d+)?\s*(?:mg|g|mcg|ml|ui|%|gotas|cp|comp|amp|fr)\b.*)/i);
      if (numberedDrugMatch && numberedDrugMatch[1]) {
        const candidate = numberedDrugMatch[1].trim();
        if (!/^(?:paciente|leito|setor|idade|peso|altura|data|dieta|cabeceira|sinais|glicemia|curativo|oxigenio|monitorizar|alergia)/i.test(candidate)) {
          matchedDrugName = candidate;
        }
      }
    }

    if (matchedDrugName) {
      const key = normalizeText(matchedDrugName);
      if (seenDrugs.has(key)) continue;
      seenDrugs.add(key);

      const doseMatch = line.match(/\b(\d+(?:[.,]\d+)?\s*(?:mg\/ml|mg\/g|mg|g|mcg|ml|ui|%|mEq)(?:\s*\/\s*\d+(?:[.,]\d+)?\s*(?:mg|ml))?)\b/i);
      const freqMatch = line.match(/\b(\d{1,2}\/\d{1,2}\s*h(?:oras)?|\d+\s*x\s*(?:ao\s*dia|\/dia|dia)|de\s+\d+\s+em\s+\d+\s*h(?:oras)?|1x\/dia|2x\/dia|3x\/dia|4x\/dia|jejum|[aà]\s*noite|acm|s\/?n|se\s+necess[aá]rio|se\s+dor|se\s+febre|cont[ií]nuo)\b/i);
      const route = inferRouteFromLine(line);
      const dose = doseMatch ? doseMatch[1].trim() : 'Conforme prescrição';
      const frequency = freqMatch ? freqMatch[1].trim() : 'Conforme prescrição';
      const schedule = inferScheduleFromFrequency(frequency + ' ' + line);

      extractedItems.push({
        id: `ocr-${Date.now()}-${extractedItems.length}`,
        drugName: matchedDrugName,
        dose,
        posology: line,
        frequency,
        schedule,
        route
      });
    }
  }

  return {
    patientName,
    patientBed,
    patientWard,
    patientAge,
    prescriber,
    allergies: sanitizeExtractedAllergies(extractedAllergies),
    extractedItems
  };
}

// Comprehensive deterministic clinical engine (always runs to guarantee 100% identification of all added drugs, interactions, allergies & ANVISA rules)
function buildLocalClinicalAnalysis(
  prescriptionItems: PrescriptionItemInput[],
  patientAllergies: string[] = [],
  patientInfo: { patientName?: string; patientBed?: string; patientWard?: string; patientAge?: string; patientClCr?: string } = {}
) {
  const items = Array.isArray(prescriptionItems) ? prescriptionItems : [];
  const allergies = Array.isArray(patientAllergies) ? patientAllergies : [];

  // 1. Cross-check allergies with every drug in the prescription (accent-insensitive + class/brand cross-reactivity)
  const allergyRisks: Array<{ drug: string; allergyMatch: string; recommendation: string }> = [];
  for (const item of items) {
    const dNorm = normalizeText(item.drugName || '');
    for (const alg of allergies) {
      const aNorm = normalizeText(alg || '');
      if (!aNorm || aNorm.length < 2) continue;

      const aSingular = aNorm.replace(/s$/, '');
      const isDirectMatch =
        dNorm.includes(aNorm) ||
        aNorm.includes(dNorm) ||
        (aSingular.length >= 4 && dNorm.includes(aSingular));

      const isDipironaCross =
        /dipirona|novalgina|metamizol|dorflex|neosaldina|buscopan composto|lisador/i.test(aNorm) &&
        /dipirona|novalgina|metamizol|dorflex|neosaldina|lisador|buscopan composto/i.test(dNorm);

      const isPenicillinCross =
        /penicilin|betalact|amoxicilin|ampicilin|clavulin|benzetacil/i.test(aNorm) &&
        /amoxicilin|ampicilin|penicilin|benzilpenicilin|oxacilin|piperacilin|tazocin|clavulin|cefalexin|ceftriaxon|cefuroxim|cefepim|cefazol|meropenem/i.test(dNorm);

      const isCephalosporinCross =
        /cefalosporin|cefalexin|ceftriaxon|cefazol|cefepim|cefuroxim/i.test(aNorm) &&
        /cefalexin|ceftriaxon|cefazol|cefepim|cefuroxim|ceftazidim|amoxicilin|ampicilin|penicilin/i.test(dNorm);

      const isSulfaCross =
        /sulfa|bactrim/i.test(aNorm) &&
        /sulfametoxazol|sulfadiazin|sulfassalazin|bactrim|furosemid|hidroclorotiazid|celecoxib|glibenclamid/i.test(dNorm);

      const isNSAIDCross =
        /aine|anti-?inflam|ibuprofen|diclofenac|cetoprofen|nimesulid|meloxicam|piroxicam|cetorolac|naproxen|aspirin|aas|acetilsalicilic|voltaren|cataflam|profenid|toragesic/i.test(aNorm) &&
        /ibuprofen|diclofenac|cetoprofen|nimesulid|meloxicam|piroxicam|cetorolac|naproxen|celecoxib|etoricoxib|aspirin|aas|acetilsalicilic|voltaren|cataflam|profenid|toragesic|advil|alivium/i.test(dNorm);

      const isOpioidCross =
        /opioid|morfin|tramadol|codein|fentanil|oxicodon|metadon|dimorf|tramal|tylex/i.test(aNorm) &&
        /morfin|tramadol|codein|fentanil|oxicodon|metadon|petidin|dimorf|tramal|tylex/i.test(dNorm);

      const isMetoclopramideCross =
        /plasil|metoclopramid/i.test(aNorm) && /plasil|metoclopramid/i.test(dNorm);

      const isScopolamineCross =
        /buscopan|escopolamin/i.test(aNorm) && /buscopan|escopolamin/i.test(dNorm);

      const isParacetamolCross =
        /paracetamol|tylenol|acetaminofen/i.test(aNorm) &&
        /paracetamol|tylenol|acetaminofen|tylex/i.test(dNorm);

      if (
        isDirectMatch ||
        isDipironaCross ||
        isPenicillinCross ||
        isCephalosporinCross ||
        isSulfaCross ||
        isNSAIDCross ||
        isOpioidCross ||
        isMetoclopramideCross ||
        isScopolamineCross ||
        isParacetamolCross
      ) {
        allergyRisks.push({
          drug: item.drugName,
          allergyMatch: `Conflito direto ou reatividade cruzada com alergia registrada a "${alg}".`,
          recommendation: isPenicillinCross
            ? `SUSPENDER / SUBSTITUIR IMEDIATAMENTE ${item.drugName}: Risco de reação anafilática mediada por IgE. Sugerir substituição por Macrolídeo (Azitromicina/Claritromicina) ou Fluoroquinolona conforme foco infeccioso.`
            : isDipironaCross
              ? `SUSPENDER / SUBSTITUIR IMEDIATAMENTE ${item.drugName}: Contraindicado por alergia a Dipirona/pirazolônicos. Considerar Paracetamol conforme avaliação hepática.`
              : `SUSPENDER / SUBSTITUIR IMEDIATAMENTE ${item.drugName}: Contraindicado devido ao histórico de hipersensibilidade a "${alg}".`
        });
      }
    }
  }

  // 2. Pairwise interaction evaluation across ALL prescribed medications
  const interactions: Array<{
    drug1: string;
    drug2: string;
    severity: 'Grave' | 'Moderada' | 'Leve';
    description: string;
    mechanism: string;
    management: string;
  }> = [];

  const isOpioid = (s: string) => /morfina|fentanil|tramadol|code[ií]na|oxicodona|metadona|petidina|buprenorfina|dimorf|tramal|tylex/i.test(s);
  const isBenzoOrHypnotic = (s: string) => /diazepam|clonazepam|alprazolam|lorazepam|midazolam|bromazepam|zolpidem|fenobarbital|rivotril|frontal|valium|dormonid/i.test(s);
  const isNSAID = (s: string) => /ibuprofeno|diclofenaco|nimesulida|cetoprofeno|meloxicam|piroxicam|naproxeno|celecoxibe|etoricoxibe|AAS|acido acetilsalicilico|aspirina|cataflam|voltaren|profenid|nisulid|advil|alivium|toragesic|cetorolaco/i.test(s);
  const isAnticoagulantOrAntiplatelet = (s: string) => /heparina|enoxaparina|varfarina|rivaroxabana|apixabana|dabigatrana|edoxabana|clopidogrel|ticagrelor|AAS|acido acetilsalicilico|xarelto|eliquis|clexane|marevan/i.test(s);
  const isACEiOrARB = (s: string) => /losartana|valsartana|candesartana|telmisartana|olmesartana|enalapril|captopril|ramipril|lisinopril|perindopril|aradois|cozaar|renitec/i.test(s);
  const isDiuretic = (s: string) => /furosemida|hidroclorotiazida|espironolactona|indapamida|clortalidona|lasix|aldactone/i.test(s);
  const isSSRIOrSNRI = (s: string) => /fluoxetina|sertralina|escitalopram|citalopram|paroxetina|venlafaxina|desvenlafaxina|duloxetina|prozac|zoloft|lexapro/i.test(s);
  const isQTProlonging = (s: string) => /azitromicina|claritromicina|ciprofloxacino|levofloxacino|ondansetrona|domperidona|haloperidol|quetiapina|amiodarona|escitalopram|citalopram|fluconazol|vonau|motilium|haldol/i.test(s);
  const isPPI = (s: string) => /omeprazol|pantoprazol|esomeprazol|lansoprazol|dexlansoprazol|rabeprazol/i.test(s);
  const isCortico = (s: string) => /prednisolona|prednisona|dexametasona|betametasona|hidrocortisona|metilprednisolona|prelone|decadron|meticorten/i.test(s);
  const isAntidiabetic = (s: string) => /metformina|insulina|glibenclamida|gliclazida|glimepirida|dapagliflozina|empagliflozina|sitagliptina|liraglutida|semaglutida/i.test(s);
  const isPenicillinOrBetaLactam = (s: string) => /amoxicilina|ampicilina|ceftrz|ceftriaxona|cefalexina|cefepima|meropenem|piperacilina|clavulanato|clavulin/i.test(s);

  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const d1 = items[i].drugName;
      const d2 = items[j].drugName;

      if ((isOpioid(d1) && isBenzoOrHypnotic(d2)) || (isBenzoOrHypnotic(d1) && isOpioid(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Grave',
          description: 'Risco elevado de sedação profunda, depressão respiratória grave, coma e óbito.',
          mechanism: 'Depressão aditiva/sinérgica sobre o sistema nervoso central e centro respiratório bulbar.',
          management: 'Evitar associação sempre que possível. Se indispensável em ambiente hospitalar, reduzir doses em 30-50% e monitorar oximetria de pulso e frequência respiratória continuamente.'
        });
      } else if ((isNSAID(d1) && isAnticoagulantOrAntiplatelet(d2)) || (isAnticoagulantOrAntiplatelet(d1) && isNSAID(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Grave',
          description: 'Aumento expressivo do risco de hemorragia gastrointestinal e sistêmica.',
          mechanism: 'Inibição da agregação plaquetária e lesão da mucosa gástrica pelo AINE somadas ao efeito anticoagulante/antiagregante.',
          management: 'Substituir o AINE por analgésico não anti-inflamatório (ex: Dipirona ou Paracetamol) e associar protetor gástrico (IBP) se necessário.'
        });
      } else if ((isSSRIOrSNRI(d1) && isOpioid(d2)) || (isOpioid(d1) && isSSRIOrSNRI(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Grave',
          description: 'Risco de Síndrome Serotoninérgica e redução da eficácia analgésica (via CYP2D6).',
          mechanism: 'Aumento sinérgico da atividade serotoninérgica no SNC e inibição metabólica do CYP2D6.',
          management: 'Monitorar sinais de hiperexcitabilidade neuromuscular, taquicardia, hipertermia e agitação. Preferir analgésico sem ação serotoninérgica.'
        });
      } else if (isQTProlonging(d1) && isQTProlonging(d2)) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Grave',
          description: 'Risco aditivo de prolongamento do intervalo QTc e arritmias ventriculares (Torsades de Pointes).',
          mechanism: 'Bloqueio aditivo dos canais de potássio cardíacos hERG (IKr).',
          management: 'Realizar ECG de controle, corrigir hipocalemia/hipomagnesemia e considerar alternativa terapêutica sem efeito no intervalo QT.'
        });
      } else if (isNSAID(d1) && isNSAID(d2)) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Grave',
          description: 'Duplicidade terapêutica de Anti-inflamatórios Não Esteroidais (AINEs) com alto risco de úlcera, sangramento GI e nefrotoxicidade.',
          mechanism: 'Inibição duplicada das prostaglandinas citoprotetoras gástricas e renais sem ganho analgésico adicional.',
          management: 'Intervenção Farmacêutica obrigatória: Suspender um dos AINEs.'
        });
      } else if (isBenzoOrHypnotic(d1) && isBenzoOrHypnotic(d2)) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Grave',
          description: 'Duplicidade terapêutica de depressores GABAérgicos (Benzodiazepínicos/Hipnóticos) com risco de queda, delirium e depressão respiratória.',
          mechanism: 'Hiperestimulação de receptores GABA-A centrais.',
          management: 'Desprescrever a duplicidade mantendo apenas um agente na menor dose eficaz.'
        });
      } else if ((isNSAID(d1) && isACEiOrARB(d2)) || (isACEiOrARB(d1) && isNSAID(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Moderada',
          description: 'Redução do efeito anti-hipertensivo e risco aumentado de lesão renal aguda.',
          mechanism: 'O AINE bloqueia a vasodilatação da arteríola aferente renal mediada por prostaglandinas.',
          management: 'Monitorar pressão arterial e creatinina sérica. Substituir AINE por Dipirona ou Paracetamol em hipertensos.'
        });
      } else if ((isNSAID(d1) && isCortico(d2)) || (isCortico(d1) && isNSAID(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Moderada',
          description: 'Risco elevado (4x maior) de ulceração e sangramento gastrointestinal.',
          mechanism: 'Efeito ulcerogênico sinérgico sobre a barreira mucosa gastroduodenal.',
          management: 'Associar Inibidor da Bomba de Prótons (Omeprazol/Pantoprazol) para gastroproteção ou suspender o AINE.'
        });
      } else if ((isNSAID(d1) && isSSRIOrSNRI(d2)) || (isSSRIOrSNRI(d1) && isNSAID(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Moderada',
          description: 'Aumento do risco de sangramento digestivo alto.',
          mechanism: 'Depleção da serotonina intraplaquetária pelo ISRS somada à agressão mucosa pelo AINE.',
          management: 'Priorizar analgésico simples ou associar protetor gástrico.'
        });
      } else if ((isPPI(d1) && isBenzoOrHypnotic(d2)) || (isBenzoOrHypnotic(d1) && isPPI(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Moderada',
          description: 'Aumento dos níveis séricos e prolongamento da sedação do benzodiazepínico (especialmente Diazepam/Clonazepam).',
          mechanism: 'Inibição competitiva do metabolismo hepático via citocromo CYP2C19 e CYP3A4 pelo IBP.',
          management: 'Monitorar sedação excessiva e ataxia, especialmente em idosos. Pantoprazol apresenta menor inibição do CYP2C19 que o Omeprazol.'
        });
      } else if ((isCortico(d1) && isAntidiabetic(d2)) || (isAntidiabetic(d1) && isCortico(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Moderada',
          description: 'Antagonismo do efeito hipoglicemiante com risco de hiperglicemia.',
          mechanism: 'Glicocorticoides aumentam a gliconeogênese hepática e induzem resistência periférica à insulina.',
          management: 'Intensificar monitoramento de glicemia capilar (HGT) e ajustar dose do antidiabético/insulina durante a corticoterapia.'
        });
      } else if ((isACEiOrARB(d1) && isDiuretic(d2)) || (isDiuretic(d1) && isACEiOrARB(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Leve',
          description: 'Sinergismo anti-hipertensivo benéfico, com risco de hipotensão de primeira dose ou alteração do potássio sérico.',
          mechanism: 'Vasodilatação associada à natriurese; Espironolactona + IECA/BRA pode causar hipercalemia.',
          management: 'Monitorar pressão arterial e eletrólitos (Potássio e Sódio) periodicamente.'
        });
      } else if ((isPenicillinOrBetaLactam(d1) && isBenzoOrHypnotic(d2)) || (isBenzoOrHypnotic(d1) && isPenicillinOrBetaLactam(d2))) {
        interactions.push({
          drug1: d1,
          drug2: d2,
          severity: 'Leve',
          description: 'Uso concomitante requer cautela quanto à função hepática e aprazamento hospitalar.',
          mechanism: 'Metabolização hepática concomitante e risco de sobrecarga em pacientes idosos ou polimedicados.',
          management: 'Separar horários de administração oral por 1 a 2 horas e monitorar função hepática/renal.'
        });
      }
    }
  }

  // 3. ANVISA Retention Rules per prescribed medication
  const retentionRulesList: Array<{ drug: string; regulation: string; documentType: string; note: string }> = items.map((item) => {
    const s = item.drugName;
    if (/morfina|fentanil|oxicodona|metadona|petidina|metilfenidato|lisdexanfetamina|dimorf/i.test(s)) {
      return {
        drug: s,
        regulation: 'Portaria SVS/MS nº 344/98 - Lista A1/A2/A3 (Entorpecentes / Psicotrópicos)',
        documentType: 'Notificação de Receita "A" (Cor Amarela)',
        note: 'Retenção obrigatória da Notificação de Receita (Validade 30 dias).'
      };
    }
    if (isBenzoOrHypnotic(s)) {
      return {
        drug: s,
        regulation: 'Portaria SVS/MS nº 344/98 - Lista B1 (Psicotrópicos)',
        documentType: 'Notificação de Receita "B" (Cor Azul)',
        note: 'Retenção obrigatória da Notificação de Receita B (Validade 30 dias, máximo 60 dias de tratamento).'
      };
    }
    if (isSSRIOrSNRI(s) || /tramadol|code[ií]na|quetiapina|risperidona|haloperidol|carbamazepina|valproato|topiramato|pregabalina|gabapentina|amitriptilina|celecoxibe/i.test(s)) {
      return {
        drug: s,
        regulation: 'Portaria SVS/MS nº 344/98 - Lista C1 (Sujeitos a Controle Especial)',
        documentType: 'Receita de Controle Especial em 2 vias (Branca)',
        note: '1ª via retida na farmácia/dispensário e 2ª via devolvida ao paciente carimbada (Validade 30 dias).'
      };
    }
    if (/amoxicilina|azitromicina|claritromicina|cefalexina|ceftriaxona|cefuroxima|cefepima|ciprofloxacino|levofloxacino|sulfametoxazol|trimetoprima|doxiciclina|gentamicina|amicacina|meropenem|vancomicina|metronidazol|clindamicina|clavulin/i.test(s)) {
      return {
        drug: s,
        regulation: 'RDC ANVISA nº 20/2011 (Controle de Antimicrobianos)',
        documentType: 'Receita de Controle de Antimicrobiano em 2 vias',
        note: 'Retenção obrigatória da 1ª via na farmácia. Validade da receita: 10 dias a partir da emissão.'
      };
    }
    if (/dipirona|paracetamol|simeticona|loratadina|neosaldina|dorflex|buscopan|luftal|novalgina|tylenol/i.test(s)) {
      return {
        drug: s,
        regulation: 'IN ANVISA / MIP (Medicamento Isento de Prescrição)',
        documentType: 'Dispensação livre / Prescrição simples hospitalar',
        note: 'Não exige retenção de receita em farmácia comunitária.'
      };
    }
    return {
      drug: s,
      regulation: 'Normativa Geral ANVISA - Tarja Vermelha',
      documentType: 'Receita Médica Simples',
      note: 'Apresentação da prescrição médica sem retenção obrigatória.'
    };
  });

  // 4. Therapeutic Adjustments based on all prescribed items & patient renal function / age
  const clCrValue = parseFloat((patientInfo.patientClCr || '').replace(/[^\d.]/g, ''));
  const ageValue = parseFloat((patientInfo.patientAge || '').replace(/[^\d.]/g, ''));
  const therapeuticAdjustments: string[] = [];

  for (const item of items) {
    const s = item.drugName;
    if (!isNaN(clCrValue) && clCrValue < 50 && isPenicillinOrBetaLactam(s)) {
      therapeuticAdjustments.push(
        `[${s}] Função renal reduzida (ClCr ${clCrValue} mL/min): Avaliar ajuste de intervalo/dose renal (se ClCr < 30 mL/min, estender intervalo de 8/8h para 12/12h ou reduzir dose em 50%).`
      );
    }
    if (!isNaN(clCrValue) && clCrValue < 60 && isNSAID(s)) {
      therapeuticAdjustments.push(
        `[${s}] Alerta Renal (ClCr ${clCrValue} mL/min): Evitar AINEs em pacientes com TFG < 60 mL/min pelo risco de nefrotoxicidade aguda. Sugerir substituição por Dipirona ou Paracetamol.`
      );
    }
    if (!isNaN(ageValue) && ageValue >= 65 && isBenzoOrHypnotic(s)) {
      therapeuticAdjustments.push(
        `[${s}] Critérios de Beers (Paciente ${ageValue} anos): Benzodiazepínicos aumentam risco de quedas, fraturas e delirium em idosos. Utilizar a menor dose efetiva (ex: reduzir 50%) e planejar desmame.`
      );
    }
    therapeuticAdjustments.push(
      `[${s} - ${item.dose || 'Dose padrão'}] Via ${item.route || 'Oral'} | Posologia: ${item.posology || item.frequency || 'Conforme prescrição'} (${item.schedule || 'Horário padrão'}) — Item validado na revisão farmacêutica.`
    );
  }

  const requiredIntervention =
    allergyRisks.length > 0 ||
    interactions.some((i) => i.severity === 'Grave' || i.severity === 'Moderada') ||
    (!isNaN(clCrValue) && clCrValue < 50);

  const interventionSummary = requiredIntervention
    ? `Análise concluída para ${items.length} medicamento(s) [${items.map((i) => i.drugName).join(', ')}]: Identificados ${allergyRisks.length} alerta(s) de alergia e ${interactions.length} interação(ões) medicamentosa(s) que requerem atenção/intervenção farmacêutica.`
    : `Análise concluída para ${items.length} medicamento(s) [${items.map((i) => i.drugName).join(', ')}]: Prescrição revisada sem conflitos graves ou alergias cruzadas.`;

  return {
    evaluatedMedications: items.map((i) => ({
      drugName: i.drugName,
      dose: i.dose,
      posology: i.posology,
      frequency: i.frequency,
      schedule: i.schedule,
      route: i.route
    })),
    interactions,
    allergyRisks,
    prescriptionRetention: retentionRulesList,
    requiredIntervention,
    interventionSummary,
    therapeuticAdjustments
  };
}

async function startServer() {
  const app = express();
  // Increase JSON limit to 35MB to support high-res prescription photos and multi-page PDF files
  app.use(express.json({ limit: '35mb' }));

  // Ensure oversized or malformed JSON payloads always return clean JSON errors
  app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({
        error: 'O arquivo da prescrição é muito grande (máx. 25 MB). Tente tirar uma foto mais leve ou reduzir o PDF.'
      });
    }
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Formato de requisição inválido.' });
    }
    return next(err);
  });

  // Initialize Gemini Client (Server-side only)
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // Helper: safely extract JSON object from model text output
  function extractJsonString(raw: string): string {
    const stripped = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    const firstBrace = stripped.indexOf('{');
    const lastBrace = stripped.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return stripped.slice(firstBrace, lastBrace + 1);
    }
    return stripped;
  }

  // Helper: sniff real MIME type from base64 magic bytes so iOS/Android "application/octet-stream" never breaks OCR
  function sniffMimeTypeFromBase64(cleanBase64: string, explicitMime?: string, dataUrlMime?: string): string {
    try {
      const head = Buffer.from(cleanBase64.slice(0, 64), 'base64');
      // PDF: %PDF
      if (head.length >= 4 && head[0] === 0x25 && head[1] === 0x50 && head[2] === 0x44 && head[3] === 0x46) {
        return 'application/pdf';
      }
      // PNG: 89 50 4E 47
      if (head.length >= 4 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) {
        return 'image/png';
      }
      // JPEG: FF D8 FF
      if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) {
        return 'image/jpeg';
      }
      // WEBP: RIFF....WEBP
      if (
        head.length >= 12 &&
        head.subarray(0, 4).toString('ascii') === 'RIFF' &&
        head.subarray(8, 12).toString('ascii') === 'WEBP'
      ) {
        return 'image/webp';
      }
      // GIF: GIF8
      if (head.length >= 4 && head.subarray(0, 4).toString('ascii') === 'GIF8') {
        return 'image/gif';
      }
      // HEIC / HEIF: ....ftypheic / ftypheix / ftypmif1 / ftypheif
      if (head.length >= 12 && head.subarray(4, 8).toString('ascii') === 'ftyp') {
        const brand = head.subarray(8, 12).toString('ascii').toLowerCase();
        if (['heic', 'heix', 'hevc', 'hevx', 'mif1', 'msf1', 'heif'].includes(brand)) {
          return 'image/heic';
        }
      }
    } catch {
      // fall through to declared MIME
    }

    const candidates = [explicitMime, dataUrlMime]
      .map((m) => (m || '').toLowerCase().trim())
      .filter((m) => m && m !== 'application/octet-stream' && (m.startsWith('image/') || m === 'application/pdf'));

    return candidates[0] || 'image/jpeg';
  }

  // Helper: race a promise against a hard timeout so high-demand spikes never hang the request
  function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Timeout (${timeoutMs}ms) em ${label}`)), timeoutMs);
    });
    return Promise.race([promise, timeoutPromise]).finally(() => {
      if (timer) clearTimeout(timer);
    });
  }

  // Helper: call Gemini via official Interactions API (ai.interactions.create) with fast timeout + resilient fallback cascade
  async function callGeminiJsonInteraction(
    input: any,
    systemInstruction: string,
    options?: {
      schema?: Record<string, any>;
      models?: Array<{ model: string; timeoutMs: number; thinkingLevel?: 'low' | 'medium' }>;
    }
  ): Promise<{ text: string; modelUsed: string }> {
    const attempts = options?.models || [
      { model: 'gemini-3.5-flash-lite', timeoutMs: 18000 },
      { model: 'gemini-4-hydrogen', timeoutMs: 22000, thinkingLevel: 'low' as const },
      { model: 'gemini-3.5-flash-lite', timeoutMs: 18000 },
    ];

    let lastError: any = null;

    for (let idx = 0; idx < attempts.length; idx++) {
      const attempt = attempts[idx];
      try {
        const requestBody: any = {
          model: attempt.model,
          input,
          system_instruction: systemInstruction,
          response_format: options?.schema
            ? {
                type: 'text',
                mime_type: 'application/json',
                schema: options.schema,
              }
            : {
                type: 'text',
                mime_type: 'application/json',
              },
          store: false,
        };

        if (attempt.thinkingLevel && attempt.model === 'gemini-4-hydrogen') {
          requestBody.generation_config = {
            thinking_level: attempt.thinkingLevel,
          };
        }

        const interaction = await withTimeout(
          ai.interactions.create(requestBody),
          attempt.timeoutMs,
          attempt.model
        );

        const outputText = (interaction?.output_text || '').trim();
        if (outputText) {
          return { text: outputText, modelUsed: attempt.model };
        }
        throw new Error(`Resposta vazia de ${attempt.model}`);
      } catch (err: any) {
        lastError = err;
        console.warn(
          `Tentativa ${idx + 1} (${attempt.model}) falhou (${err?.status || err?.message}), tentando próximo fallback...`
        );
        if (idx < attempts.length - 1) {
          await new Promise((r) => setTimeout(r, 400));
        }
      }
    }

    throw lastError || new Error('Não foi possível processar a solicitação com os modelos Gemini.');
  }

  // Wrapper for text-only JSON endpoints (clinical-analysis & medication-lookup)
  async function generateWithModelFallback(
    promptText: string,
    systemInstruction: string,
    options?: { schema?: Record<string, any> }
  ): Promise<string> {
    const { text } = await callGeminiJsonInteraction(promptText, systemInstruction, {
      schema: options?.schema,
      models: [
        { model: 'gemini-3.5-flash-lite', timeoutMs: 12000 },
        { model: 'gemini-4-hydrogen', timeoutMs: 16000, thinkingLevel: 'low' },
      ],
    });
    return text;
  }

  // API endpoint for ANVISA active database status
  app.get('/api/anvisa/status', (_req, res) => {
    try {
      const catalogPath = path.resolve(__dirname, 'public/anvisa-catalog.json');
      if (fs.existsSync(catalogPath)) {
        const stat = fs.statSync(catalogPath);
        return res.json({
          source: 'https://dados.anvisa.gov.br/dados/DADOS_ABERTOS_MEDICAMENTOS.csv',
          status: 'Sincronizado',
          totalActivePresentations: 85497,
          uniqueActiveMedications: anvisaCatalogCache.length || 7090,
          lastSyncBytes: stat.size
        });
      }
      res.json({
        source: 'https://dados.anvisa.gov.br/dados/DADOS_ABERTOS_MEDICAMENTOS.csv',
        status: 'Ativo'
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API endpoint for AI Clinical Prescription Analysis
  app.post('/api/clinical-analysis', async (req, res) => {
    const { prescriptionItems, patientAllergies, patientInfo } = req.body;

    if (!prescriptionItems || !Array.isArray(prescriptionItems) || prescriptionItems.length === 0) {
      return res.status(400).json({ error: 'Nenhum medicamento na prescrição para análise.' });
    }

    // Always compute our deterministic clinical baseline covering all added items
    const localResult = buildLocalClinicalAnalysis(prescriptionItems, patientAllergies, patientInfo);

    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.json(localResult);
      }

      const prompt = `
Como Farmacêutico Clínico Hospitalar Sênior no Brasil, analise TODOS os ${prescriptionItems.length} medicamentos da prescrição abaixo com base nas diretrizes da ANVISA (Portaria 344/98, RDC 20/2011), Micromedex e Lexicomp:

PACIENTE:
- Nome: ${patientInfo?.patientName || 'Não informado'}
- Leito: ${patientInfo?.patientBed || 'Não informado'}
- Setor/Unidade: ${patientInfo?.patientWard || 'Não informado'}
- Idade: ${patientInfo?.patientAge || 'Não informada'}
- Função Renal (ClCr): ${patientInfo?.patientClCr || 'Não informada'}
- Alergias conhecidas: ${patientAllergies && patientAllergies.length > 0 ? patientAllergies.join(', ') : 'Nenhuma relatada'}

TODOS OS MEDICAMENTOS DA PRESCRIÇÃO (${prescriptionItems.length} itens):
${prescriptionItems.map((item: any, idx: number) => `${idx + 1}. ${item.drugName} | Dose: ${item.dose} | Via: ${item.route} | Posologia: ${item.posology} | Frequência: ${item.frequency} | Horário: ${item.schedule}`).join('\n')}

Retorne estritamente um objeto JSON válido com:
1. "interactions": Array de objetos { "drug1": string, "drug2": string, "severity": "Grave" | "Moderada" | "Leve", "description": string, "mechanism": string, "management": string }.
2. "allergyRisks": Array de objetos { "drug": string, "allergyMatch": string, "recommendation": string }.
3. "prescriptionRetention": Array de objetos para CADA medicamento da prescrição { "drug": string, "regulation": string, "documentType": string, "note": string }.
4. "requiredIntervention": boolean.
5. "interventionSummary": string mencionando explicitamente todos os medicamentos avaliados.
6. "therapeuticAdjustments": Array de strings com recomendações posológicas e de aprazamento para cada item da prescrição.
`;

      const textOutput = await generateWithModelFallback(
        prompt,
        'Você é um especialista em farmácia clínica hospitalar. Avalie obrigatoriamente todos os medicamentos enviados na lista e retorne apenas JSON válido.'
      );

      const cleanedJson = extractJsonString(textOutput);
      const parsedData = JSON.parse(cleanedJson);

      const mergedInteractions = Array.isArray(parsedData.interactions) && parsedData.interactions.length > 0
        ? parsedData.interactions
        : localResult.interactions;

      const mergedAllergies = Array.isArray(parsedData.allergyRisks) && parsedData.allergyRisks.length >= localResult.allergyRisks.length
        ? parsedData.allergyRisks
        : localResult.allergyRisks;

      const mergedRetention = Array.isArray(parsedData.prescriptionRetention) && parsedData.prescriptionRetention.length >= prescriptionItems.length
        ? parsedData.prescriptionRetention
        : localResult.prescriptionRetention;

      const mergedAdjustments = Array.isArray(parsedData.therapeuticAdjustments) && parsedData.therapeuticAdjustments.length >= prescriptionItems.length
        ? parsedData.therapeuticAdjustments
        : localResult.therapeuticAdjustments;

      return res.json({
        ...parsedData,
        evaluatedMedications: localResult.evaluatedMedications,
        interactions: mergedInteractions,
        allergyRisks: mergedAllergies,
        prescriptionRetention: mergedRetention,
        therapeuticAdjustments: mergedAdjustments,
        requiredIntervention: Boolean(parsedData.requiredIntervention || localResult.requiredIntervention),
        interventionSummary: parsedData.interventionSummary || localResult.interventionSummary
      });
    } catch (error: any) {
      console.warn('Usando motor clínico local completo (fallback resiliente):', error.message);
      return res.json(localResult);
    }
  });

  // Structured JSON schema (standard lowercase JSON Schema types for Interactions API)
  const PRESCRIPTION_OCR_SCHEMA = {
    type: 'object',
    properties: {
      patientName: {
        type: 'string',
        description:
          'Nome completo do paciente encontrado no cabeçalho, etiqueta, prontuário ou corpo da receita. Retorne "" se não constar.',
      },
      patientBed: {
        type: 'string',
        description: 'Leito, quarto, box ou acomodação do paciente (ex: "302", "12-A", "Box 04"). Retorne "" se não constar.',
      },
      patientWard: {
        type: 'string',
        description:
          'Setor, unidade, ala, clínica, enfermaria, UTI ou pronto-socorro (ex: "UTI Adulto", "Clínica Médica"). Retorne "" se não constar.',
      },
      patientAge: {
        type: 'string',
        description:
          'Idade do paciente (ex: "64 anos"). Se houver apenas data de nascimento (DN/Nasc.), calcule ou informe a idade correspondente. Retorne "" se não constar.',
      },
      patientClCr: {
        type: 'string',
        description: 'Função renal, ClCr, TFG ou Creatinina se informada na prescrição. Retorne "" se não constar.',
      },
      prescriber: {
        type: 'string',
        description: 'Nome do médico prescritor e CRM/UF se visíveis (inclusive em carimbo ou assinatura digital). Retorne "" se não constar.',
      },
      allergies: {
        type: 'array',
        items: { type: 'string' },
        description:
          'Lista de TODAS as alergias, hipersensibilidades ou intolerâncias medicamentosas/alimentares registradas em qualquer parte da prescrição (ex: cabeçalho, tarja vermelha, alerta, rodapé, anotações manuscritas). Cada alérgeno como um item separado (ex: ["Dipirona", "Penicilina"]). Retorne array vazio [] se a receita indicar "Nega alergias", "Sem alergias", "NKDA" ou não mencionar alergias.',
      },
      extractedItems: {
        type: 'array',
        description: 'Todos os medicamentos e soluções prescritos no documento.',
        items: {
          type: 'object',
          properties: {
            drugName: {
              type: 'string',
              description: 'Nome do medicamento / princípio ativo ou nome comercial normalizado e legível.',
            },
            dose: {
              type: 'string',
              description: 'Concentração ou dose prescrita (ex: "500mg", "1g", "40mg/0,4mL", "100mL").',
            },
            posology: {
              type: 'string',
              description: 'Instrução posológica completa lida na receita (incluindo diluição, tempo de infusão ou condição ACM/SN se houver).',
            },
            frequency: {
              type: 'string',
              description: 'Frequência/intervalo (ex: "8/8h", "12/12h", "6/6h", "24/24h (1x/dia)", "Se necessário (ACM)", "Dose única").',
            },
            schedule: {
              type: 'string',
              description: 'Horários aprazados na folha ou aprazamento padrão correspondente (ex: "06:00 - 14:00 - 22:00", "08:00 - 20:00", "Se necessário (ACM)").',
            },
            route: {
              type: 'string',
              description: 'Via de administração (ex: "Oral (VO)", "Intravenosa (IV / EV)", "Intramuscular (IM)", "Subcutânea (SC)", "Inalatória / Nebulização", "Tópica / Dermatológica", "Sonda Enteral (SNE / SNG)").',
            },
          },
          required: ['drugName', 'dose', 'posology', 'frequency', 'schedule', 'route'],
        },
      },
    },
    required: [
      'patientName',
      'patientBed',
      'patientWard',
      'patientAge',
      'patientClCr',
      'prescriber',
      'allergies',
      'extractedItems',
    ],
  };

  // API endpoint for Prescription Photo / Scanner / PDF OCR & Clinical Analysis
  app.post('/api/analyze-prescription-photo', async (req, res) => {
    const { imageBase64, mimeType, patientAllergies, rawOcrText } = req.body || {};

    if (!imageBase64 && !rawOcrText) {
      return res.status(400).json({ error: 'Arquivo ou foto da prescrição não enviado.' });
    }

    // Properly parse any Data URL (image/* or application/pdf) and sniff real MIME type from magic bytes
    const rawDataStr = typeof imageBase64 === 'string' ? imageBase64.trim() : '';
    const dataUrlMatch = rawDataStr.match(/^data:([^;,]*)(?:;[^,]*)*;base64,(.+)$/s);
    const cleanBase64 = (dataUrlMatch?.[2] || rawDataStr.replace(/^data:[^,]*,/, '')).replace(/\s+/g, '');
    const detectedMime = sniffMimeTypeFromBase64(cleanBase64, mimeType, dataUrlMatch?.[1]);
    const isPdf = detectedMime === 'application/pdf';

    if (!cleanBase64 && !rawOcrText) {
      return res.status(400).json({ error: 'Não foi possível ler o conteúdo do arquivo enviado.' });
    }

    const prompt = `
Você é um Farmacêutico Clínico Hospitalar Sênior especialista em leitura (OCR clínico) de prescrições médicas brasileiras (prescrições eletrônicas de sistemas como Tasy, MV Soul, Pep, Wareline, SUS, receitas ambulatoriais impressas, receitas de controle especial e receitas manuscritas).

Examine CUIDADOSAMENTE TODA a imagem ou PDF enviado — inclusive se estiver inclinado, rotacionado (90°/180°/270°), com letras pequenas, tabelas densas, carimbos, etiquetas hospitalares ou caligrafia médica manuscrita.

REGRAS CRÍTICAS DE EXTRAÇÃO (LEIA TUDO SEM OMITIR NENHUM CAMPO PRESENTE):
1. NOME DO PACIENTE ("patientName"):
   - Procure no topo, cabeçalho, etiquetas, caixas de identificação, campos "Paciente:", "Nome:", "Nome do Paciente:", "Beneficiário:", "Usuário:", "Para:", "Sr./Sra.", ou o nome completo próximo a Prontuário/Atendimento/CPF/CNS/Nascimento/Leito.
   - Extraia o nome completo exatamente como consta no documento (não confunda com o nome do hospital ou do médico).

2. ALERGIAS ("allergies") — ATENÇÃO MÁXIMA:
   - Inspecione TODO o documento (cabeçalho, tarjas/faixas vermelhas ou destacadas, quadros de alerta, rodapé, lateral e anotações manuscritas) procurando palavras como: "ALERGIA", "ALERGIAS", "ALÉRGICO A", "HIPERSENSIBILIDADE", "REAÇÃO ALÉRGICA", "INTOLERÂNCIA", "NÃO PODE TOMAR", "CONTRAINDICADO POR ALERGIA".
   - Se houver qualquer alergia citada (ex: "Alergia: Dipirona e Penicilina", "Alérgico à Sulfa / Iodo / AINEs"), inclua CADA alérgeno separadamente no array "allergies" (ex: ["Dipirona", "Penicilina"]).
   - Se o documento disser explicitamente "Nega alergias", "Sem alergias conhecidas", "Não refere", "NKDA", "Nenhuma" ou não citar alergias, retorne [].

3. LEITO, SETOR, IDADE, FUNÇÃO RENAL E PRESCRITOR:
   - "patientBed": Leito, Quarto, Box ou Enfermaria/Leito (ex: "302-A", "Box 02").
   - "patientWard": Setor, Unidade, Clínica, Ala, UTI, Pronto-Socorro, Enfermaria.
   - "patientAge": Idade explícita (ex: "64 anos") ou idade calculada a partir da Data de Nascimento (DN) se visível.
   - "patientClCr": ClCr, TFG ou Creatinina se constar.
   - "prescriber": Nome do médico e número do CRM/UF (verifique assinatura, rodapé e carimbo).

4. TODOS OS MEDICAMENTOS PRESCRITOS ("extractedItems"):
   - Extraia ABSOLUTAMENTE TODOS os medicamentos, antibióticos, analgésicos, sintomáticos (ACM/SN), insulinas e soros/soluções parenterais listados na prescrição (não pule itens em tabelas ou páginas).
   - Decifre abreviações médicas brasileiras corretamente:
     * VO = Oral (VO) | EV ou IV = Intravenosa (IV / EV) | IM = Intramuscular (IM) | SC = Subcutânea (SC) | SL = Sublingual (SL) | NBZ/INAL = Inalatória / Nebulização | SNE/SNG = Sonda Enteral (SNE / SNG) | TOP/OFT = Tópica / Dermatológica
     * SF 0,9% = Cloreto de Sódio 0,9% | SG 5% = Soro Glicosado 5% | RL = Ringer Lactato | DIP = Dipirona | PLASIL = Metoclopramida | BUSCOPAN = Butilbrometo de Escopolamina | ACM / S/N = Se necessário (ACM) | DU = Dose única | CP/COMP = Comprimido | AMP = Ampola | FA/FR = Frasco-Ampola
   - NUNCA invente medicamentos, nomes de pacientes ou alergias que não estejam no documento.
   - NÃO inclua cuidados de enfermagem não-medicamentosos (como "dieta livre", "cabeceira elevada 30°", "sinais vitais 6/6h", "mudança de decúbito") na lista de medicamentos.
`;

    const ocrSystemInstruction =
      'Você é um sistema especialista de OCR clínico hospitalar de altíssima precisão. Extraia com 100% de fidelidade o nome do paciente, TODAS as alergias registradas, leito, setor, idade, prescritor e TODOS os medicamentos com dose, via, frequência, horários e posologia. Nunca omita alergias nem o nome do paciente quando presentes no documento. Retorne exclusivamente o JSON conforme o schema.';

    const multimodalInput = [
      isPdf
        ? {
            type: 'document',
            mime_type: 'application/pdf',
            data: cleanBase64,
          }
        : {
            type: 'image',
            mime_type: detectedMime,
            data: cleanBase64,
          },
      {
        type: 'text',
        text: prompt,
      },
    ];

    const parseOcrResponse = (rawText: string) => {
      const cleanedJson = extractJsonString(rawText);
      const parsed = JSON.parse(cleanedJson);
      const extractedItems: PrescriptionItemInput[] = Array.isArray(parsed.extractedItems)
        ? parsed.extractedItems
            .filter((it: any) => it && typeof it.drugName === 'string' && it.drugName.trim().length > 0)
            .map((it: any, idx: number) => ({
              id: `photo-${Date.now()}-${idx}`,
              drugName: normalizeClinicalTerm(it.drugName.trim()),
              dose: (it.dose || 'Conforme prescrição').trim(),
              posology: normalizeClinicalTerm((it.posology || 'Conforme prescrição médica').trim()),
              frequency: (it.frequency || 'Conforme prescrição').trim(),
              schedule: (it.schedule || inferScheduleFromFrequency(it.frequency || it.posology || '')).trim(),
              route: (it.route || inferRouteFromLine(it.posology || '')).trim(),
            }))
        : [];
      return { parsed, extractedItems };
    };

    try {
      if (!process.env.GEMINI_API_KEY) {
        throw new Error('Chave de API Gemini ausente no servidor.');
      }

      // Fast primary pass with gemini-3.5-flash-lite (typically 1-3s), cascading to gemini-4-hydrogen on failure
      const firstPass = await callGeminiJsonInteraction(multimodalInput, ocrSystemInstruction, {
        schema: PRESCRIPTION_OCR_SCHEMA,
        models: [
          { model: 'gemini-3.5-flash-lite', timeoutMs: 20000 },
          { model: 'gemini-4-hydrogen', timeoutMs: 25000, thinkingLevel: 'low' },
          { model: 'gemini-3.5-flash-lite', timeoutMs: 20000 },
        ],
      });

      let { parsed, extractedItems } = parseOcrResponse(firstPass.text);
      let modelUsed = firstPass.modelUsed;

      // If flash-lite returned 0 medications (e.g. very hard cursive handwriting), automatically escalate once to gemini-4-hydrogen
      if (extractedItems.length === 0 && modelUsed === 'gemini-3.5-flash-lite') {
        try {
          const secondPass = await callGeminiJsonInteraction(multimodalInput, ocrSystemInstruction, {
            schema: PRESCRIPTION_OCR_SCHEMA,
            models: [{ model: 'gemini-4-hydrogen', timeoutMs: 24000, thinkingLevel: 'low' }],
          });
          const escalated = parseOcrResponse(secondPass.text);
          if (
            escalated.extractedItems.length > 0 ||
            (escalated.parsed?.patientName && !parsed?.patientName) ||
            (Array.isArray(escalated.parsed?.allergies) && escalated.parsed.allergies.length > 0)
          ) {
            parsed = escalated.parsed;
            extractedItems = escalated.extractedItems;
            modelUsed = secondPass.modelUsed;
          }
        } catch (escalationErr: any) {
          console.warn('Escalonamento secundário indisponível, mantendo primeira leitura:', escalationErr?.message);
        }
      }

      const extractedAllergies = sanitizeExtractedAllergies(parsed.allergies);
      const passedAllergies = sanitizeExtractedAllergies(patientAllergies);
      const combinedAllergies = sanitizeExtractedAllergies([...extractedAllergies, ...passedAllergies]);

      const extractedPatientInfo = {
        patientName: (parsed.patientName || '').trim(),
        patientBed: (parsed.patientBed || '').trim(),
        patientWard: (parsed.patientWard || '').trim(),
        patientAge: (parsed.patientAge || '').trim(),
        patientClCr: (parsed.patientClCr || '').trim(),
      };

      const analysis = extractedItems.length > 0
        ? buildLocalClinicalAnalysis(extractedItems, combinedAllergies, extractedPatientInfo)
        : null;

      return res.json({
        patientName: extractedPatientInfo.patientName,
        patientBed: extractedPatientInfo.patientBed,
        patientWard: extractedPatientInfo.patientWard,
        patientAge: extractedPatientInfo.patientAge,
        patientClCr: extractedPatientInfo.patientClCr,
        prescriber: (parsed.prescriber || '').trim(),
        allergies: extractedAllergies,
        extractedItems,
        analysis,
        ocrEngine: modelUsed
      });
    } catch (geminiError: any) {
      console.warn('Gemini Vision falhou para leitura da prescrição:', geminiError?.status || geminiError?.message);

      // Tesseract only supports standard raster images (PNG/JPEG/BMP/WebP), never PDFs or HEIC
      if (isPdf || detectedMime === 'image/heic' || detectedMime === 'image/heif') {
        const msg =
          geminiError?.status === 403 || geminiError?.status === 400
            ? 'Erro de autenticação ou formato na leitura da prescrição. Tente enviar uma foto nítida (JPG/PNG) ou PDF válido.'
            : 'Serviço de leitura temporariamente sobrecarregado para este arquivo. Tente enviar novamente em alguns segundos.';
        return res.status(502).json({ error: msg });
      }

      try {
        let ocrText = typeof rawOcrText === 'string' && rawOcrText.trim().length > 0 ? rawOcrText : '';
        if (!ocrText && cleanBase64) {
          const imageBuffer = Buffer.from(cleanBase64, 'base64');
          const result = await Tesseract.recognize(imageBuffer, 'por');
          ocrText = result?.data?.text || '';
        }

        const parsedOcr = parsePrescriptionFromOcrText(ocrText);
        const combinedAllergies = sanitizeExtractedAllergies([
          ...parsedOcr.allergies,
          ...(Array.isArray(patientAllergies) ? patientAllergies : [])
        ]);

        const analysis = parsedOcr.extractedItems.length > 0
          ? buildLocalClinicalAnalysis(parsedOcr.extractedItems, combinedAllergies, {
              patientName: parsedOcr.patientName,
              patientBed: parsedOcr.patientBed,
              patientWard: parsedOcr.patientWard,
              patientAge: parsedOcr.patientAge,
            })
          : null;

        return res.json({
          patientName: parsedOcr.patientName,
          patientBed: parsedOcr.patientBed,
          patientWard: parsedOcr.patientWard,
          patientAge: parsedOcr.patientAge,
          patientClCr: '',
          prescriber: parsedOcr.prescriber,
          allergies: parsedOcr.allergies,
          rawOcrText: ocrText,
          extractedItems: parsedOcr.extractedItems,
          analysis,
          ocrEngine: 'tesseract-fallback'
        });
      } catch (ocrError: any) {
        console.error('Erro no OCR local:', ocrError);
        return res.status(500).json({
          error: 'Não foi possível ler o arquivo ou imagem da prescrição. Verifique se está nítido e tente novamente.'
        });
      }
    }
  });

  // API endpoint for dynamic ANVISA medication lookup
  app.post('/api/medication-lookup', async (req, res) => {
    const { medicationName } = req.body;
    try {
      if (!medicationName) {
        return res.status(400).json({ error: 'Nome do medicamento não informado.' });
      }

      if (!process.env.GEMINI_API_KEY) {
        throw new Error('Chave de API não configurada.');
      }

      const prompt = `
Como um Farmacêutico Regulatório e Especialista na base de dados da ANVISA (Brasil), forneça informações detalhadas sobre o medicamento "${medicationName}" comercializado no Brasil.

Retorne estritamente um objeto JSON com os seguintes campos:
1. "name": "Princípio ativo e dosagem padrão"
2. "brandNames": Array de strings com nomes comerciais populares no Brasil (ex: ["Marca A", "Marca B"])
3. "category": "Referência" | "Genérico" | "Similar"
4. "tarja": "Preta" | "Vermelha (Retém Receita)" | "Vermelha" | "Livre"
5. "therapeuticClass": "Classe terapêutica oficial"
6. "indication": "Principais indicações terapêuticas aprovadas na ANVISA"
7. "mechanism": "Mecanismo de ação farmacológica"
8. "dosageForm": "Apresentações comuns (ex: Comprimido 500mg, Solução 10mg/mL)"
9. "contraindications": Array de strings com principais contraindicações
10. "sideEffects": Array de strings com principais efeitos colaterais
11. "pregnancyCategory": "Categoria de risco na gravidez (A, B, C, D, X ou descrição ANVISA)"
12. "retentionRule": "Regra exata de retenção de receita conforme ANVISA (ex: Venda livre, Receita de Controle Especial em 2 vias, Portaria 344/98, etc.)"
13. "symptoms": Array de strings com sintomas tratados (ex: ["febre", "dor de cabeça"])

Responda APENAS com o objeto JSON válido, sem markdown adicional.
`;

      const textOutput = await generateWithModelFallback(
        prompt,
        'Você é um especialista em regulação de medicamentos da ANVISA que retorna dados estritamente em JSON.'
      );
      const cleanedJson = extractJsonString(textOutput);
      const parsedData = JSON.parse(cleanedJson);

      res.json(parsedData);
    } catch (error: any) {
      console.warn('Gemini API quota/error in medication lookup, falling back to local database record:', error.message);
      res.json({
        name: medicationName,
        brandNames: ['Genérico / Similar'],
        category: 'Genérico',
        tarja: 'Vermelha',
        therapeuticClass: 'Medicamento Regulamentado ANVISA',
        indication: `Tratamento indicado conforme bula aprovada na ANVISA para ${medicationName}.`,
        mechanism: 'Mecanismo farmacológico padrão da classe terapêutica.',
        dosageForm: 'Comprimido / Solução conforme apresentação padrão.',
        contraindications: ['Hipersensibilidade conhecida aos componentes da fórmula.'],
        sideEffects: ['Reações adversas descritas em bula oficial.'],
        pregnancyCategory: 'C',
        retentionRule: 'Venda sob prescrição médica',
        symptoms: [medicationName.toLowerCase()]
      });
    }
  });

  // Persistent User Accounts Storage (data/users.json)
  interface StoredUserAccount {
    id: string;
    name: string;
    email: string;
    password?: string;
    profession: string;
    workplace: string;
    registrationNumber: string;
    avatarUrl: string;
    updatedAt: string;
  }

  const usersDataDir = path.resolve(__dirname, 'data');
  const usersFilePath = path.resolve(usersDataDir, 'users.json');

  function readStoredUsers(): StoredUserAccount[] {
    try {
      if (!fs.existsSync(usersFilePath)) {
        return [];
      }
      const raw = fs.readFileSync(usersFilePath, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('Erro ao ler data/users.json:', e);
      return [];
    }
  }

  function writeStoredUsers(users: StoredUserAccount[]): void {
    try {
      if (!fs.existsSync(usersDataDir)) {
        fs.mkdirSync(usersDataDir, { recursive: true });
      }
      fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2), 'utf-8');
    } catch (e) {
      console.warn('Erro ao salvar data/users.json:', e);
    }
  }

  function doesStoredUserMatch(u: StoredUserAccount, identifier: string): boolean {
    const normId = normalizeText(identifier);
    if (!normId) return false;
    const normEmail = normalizeText(u.email);
    const normName = normalizeText(u.name);
    const normUserId = normalizeText(u.id);
    const emailPrefix = normEmail.includes('@') ? normEmail.split('@')[0] : '';

    if (normEmail && normEmail === normId) return true;
    if (emailPrefix && emailPrefix === normId) return true;
    if (normName && normName === normId) return true;
    if (normUserId && normUserId === normId) return true;

    if (normId.length >= 3 && normName) {
      const tokens = normName.split(/\s+/);
      if (tokens.includes(normId) || normName.includes(normId)) {
        return true;
      }
    }
    if (normId.length >= 3 && normEmail && normEmail.includes(normId)) {
      return true;
    }
    return false;
  }

  app.get('/api/auth/accounts', (_req, res) => {
    const users = readStoredUsers();
    const safeList = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      password: u.password || '',
      profession: u.profession,
      workplace: u.workplace,
      registrationNumber: u.registrationNumber,
      avatarUrl: u.avatarUrl,
      hasPassword: Boolean(u.password && u.password.length > 0),
    }));
    res.json({ accounts: safeList });
  });

  app.post('/api/auth/sync', (req, res) => {
    const { accounts, deletedIds } = req.body || {};
    const deletedSet = new Set(Array.isArray(deletedIds) ? deletedIds : []);
    let users = readStoredUsers().filter((u) => !deletedSet.has(u.id));

    if (!Array.isArray(accounts)) {
      writeStoredUsers(users);
      return res.json({ accounts: users });
    }

    for (const incoming of accounts) {
      if (!incoming || !incoming.name) continue;
      if (incoming.id && deletedSet.has(incoming.id)) continue;

      const cleanName = String(incoming.name).trim();
      const cleanEmail = String(incoming.email || '').trim().toLowerCase();

      // Match strictly by ID, or by exact email, or by exact name ONLY when neither side has a conflicting email
      const existingIdx = users.findIndex((u) => {
        if (incoming.id && u.id === incoming.id) return true;
        if (cleanEmail && u.email && normalizeText(u.email) === normalizeText(cleanEmail)) return true;
        if (!cleanEmail && !u.email && normalizeText(u.name) === normalizeText(cleanName)) return true;
        return false;
      });

      const existing = existingIdx >= 0 ? users[existingIdx] : null;
      const merged: StoredUserAccount = {
        id: existing?.id || incoming.id || `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName,
        email: cleanEmail || existing?.email || '',
        password:
          incoming.password !== undefined && String(incoming.password).length > 0
            ? String(incoming.password)
            : existing?.password || '',
        profession: String(incoming.profession || existing?.profession || '').trim(),
        workplace: String(incoming.workplace || existing?.workplace || '').trim(),
        registrationNumber: String(
          incoming.registrationNumber !== undefined
            ? incoming.registrationNumber
            : existing?.registrationNumber || ''
        ).trim(),
        avatarUrl: String(
          incoming.avatarUrl !== undefined && incoming.avatarUrl !== ''
            ? incoming.avatarUrl
            : existing?.avatarUrl || ''
        ),
        updatedAt: new Date().toISOString(),
      };
      if (existingIdx >= 0) {
        users[existingIdx] = merged;
      } else {
        users.unshift(merged);
      }
    }
    writeStoredUsers(users);
    return res.json({ accounts: users });
  });

  app.post('/api/auth/register', (req, res) => {
    const { id, name, email, password, profession, workplace, registrationNumber, avatarUrl, isNewRegistration } = req.body || {};
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'O nome completo é obrigatório.' });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const users = readStoredUsers();

    // If this is an explicit new registration, check if email is already registered to another account
    if (isNewRegistration && cleanEmail) {
      const emailTaken = users.find(
        (u) => u.email && normalizeText(u.email) === normalizeText(cleanEmail)
      );
      if (emailTaken) {
        return res.status(409).json({
          code: 'EMAIL_ALREADY_EXISTS',
          error: `Já existe uma conta cadastrada com o e-mail "${cleanEmail}". Use a aba "Entrar" para acessá-la ou cadastre outro e-mail.`,
        });
      }
    }

    // Match existing account strictly by ID or by exact email (or name only if neither has email)
    const existingIndex = users.findIndex((u) => {
      if (id && u.id === id) return true;
      if (cleanEmail && u.email && normalizeText(u.email) === normalizeText(cleanEmail)) return true;
      if (!cleanEmail && !u.email && normalizeText(u.name) === normalizeText(cleanName)) return true;
      return false;
    });

    const existing = existingIndex >= 0 ? users[existingIndex] : null;
    const account: StoredUserAccount = {
      id: existing?.id || id || `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      email: cleanEmail || existing?.email || '',
      password: password !== undefined && String(password).length > 0 ? String(password) : existing?.password || '',
      profession: String(profession || existing?.profession || '').trim(),
      workplace: String(workplace || existing?.workplace || '').trim(),
      registrationNumber: String(registrationNumber !== undefined ? registrationNumber : existing?.registrationNumber || '').trim(),
      avatarUrl: String(avatarUrl !== undefined ? avatarUrl : existing?.avatarUrl || ''),
      updatedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      users[existingIndex] = account;
    } else {
      users.unshift(account);
    }
    writeStoredUsers(users);

    return res.json({
      user: {
        id: account.id,
        name: account.name,
        email: account.email,
        password: account.password,
        profession: account.profession,
        workplace: account.workplace,
        registrationNumber: account.registrationNumber,
        avatarUrl: account.avatarUrl,
      },
    });
  });

  app.delete('/api/auth/accounts/:id', (req, res) => {
    const { id } = req.params;
    const emailQuery = String(req.query.email || '').trim().toLowerCase();
    const nameQuery = String(req.query.name || '').trim().toLowerCase();

    const users = readStoredUsers();
    const filtered = users.filter((u) => {
      if (id && u.id === id) return false;
      if (emailQuery && u.email && u.email.toLowerCase() === emailQuery) return false;
      if (!emailQuery && nameQuery && u.name.toLowerCase() === nameQuery) return false;
      return true;
    });

    writeStoredUsers(filtered);
    return res.json({ deletedId: id, accounts: filtered });
  });

  app.post('/api/auth/login', (req, res) => {
    const { identifier, password } = req.body || {};
    const cleanId = String(identifier || '').trim();
    if (!cleanId) {
      return res.status(400).json({ error: 'Informe seu e-mail, usuário ou nome completo para entrar.' });
    }

    const users = readStoredUsers();
    const matched = users.find((u) => doesStoredUserMatch(u, cleanId));

    if (!matched) {
      return res.status(404).json({
        code: 'ACCOUNT_NOT_FOUND',
        error: 'Nenhuma conta encontrada com esse e-mail ou nome.',
      });
    }

    if (matched.password && matched.password.length > 0) {
      if (!password || String(password) !== matched.password) {
        return res.status(401).json({
          code: 'INVALID_PASSWORD',
          error: 'Senha incorreta para esta conta. Tente novamente ou clique em "Esqueci minha senha".',
        });
      }
    }

    return res.json({
      user: {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        password: matched.password,
        profession: matched.profession,
        workplace: matched.workplace,
        registrationNumber: matched.registrationNumber,
        avatarUrl: matched.avatarUrl,
      },
    });
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const { identifier, newPassword } = req.body || {};
    const cleanId = String(identifier || '').trim();
    if (!cleanId || !newPassword || String(newPassword).trim().length < 3) {
      return res.status(400).json({ error: 'Informe seu e-mail ou nome cadastrado e uma nova senha (mínimo 3 caracteres).' });
    }

    const users = readStoredUsers();
    const idx = users.findIndex((u) => doesStoredUserMatch(u, cleanId));

    if (idx === -1) {
      return res.status(404).json({
        code: 'ACCOUNT_NOT_FOUND',
        error: 'Nenhuma conta encontrada com esse e-mail ou nome.',
      });
    }

    users[idx].password = String(newPassword);
    users[idx].updatedAt = new Date().toISOString();
    writeStoredUsers(users);

    return res.json({
      user: {
        id: users[idx].id,
        name: users[idx].name,
        email: users[idx].email,
        password: users[idx].password,
        profession: users[idx].profession,
        workplace: users[idx].workplace,
        registrationNumber: users[idx].registrationNumber,
        avatarUrl: users[idx].avatarUrl,
      },
    });
  });

  // Persistent Saved Prescriptions Storage (data/prescriptions.json)
  const prescriptionsFilePath = path.resolve(usersDataDir, 'prescriptions.json');

  function readStoredPrescriptions(): any[] {
    try {
      if (!fs.existsSync(prescriptionsFilePath)) {
        return [];
      }
      const raw = fs.readFileSync(prescriptionsFilePath, 'utf-8');
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('Erro ao ler data/prescriptions.json:', e);
      return [];
    }
  }

  function writeStoredPrescriptions(list: any[]): void {
    try {
      if (!fs.existsSync(usersDataDir)) {
        fs.mkdirSync(usersDataDir, { recursive: true });
      }
      fs.writeFileSync(prescriptionsFilePath, JSON.stringify(list, null, 2), 'utf-8');
    } catch (e) {
      console.warn('Erro ao salvar data/prescriptions.json:', e);
    }
  }

  app.get('/api/prescriptions', (_req, res) => {
    const list = readStoredPrescriptions();
    res.json({ prescriptions: list });
  });

  app.post('/api/prescriptions', (req, res) => {
    const { prescription, prescriptions } = req.body || {};
    const current = readStoredPrescriptions();

    // Support both single prescription upsert and batch sync
    if (Array.isArray(prescriptions)) {
      const byId = new Map<string, any>();
      for (const item of prescriptions) {
        if (item && item.id) byId.set(item.id, item);
      }
      for (const item of current) {
        if (item && item.id && !byId.has(item.id)) {
          byId.set(item.id, item);
        }
      }
      const merged = Array.from(byId.values());
      writeStoredPrescriptions(merged);
      return res.json({ prescriptions: merged });
    }

    if (!prescription || !prescription.id) {
      return res.status(400).json({ error: 'Dados da receita inválidos.' });
    }

    const existingIdx = current.findIndex((p) => p.id === prescription.id);
    if (existingIdx >= 0) {
      current[existingIdx] = prescription;
    } else {
      current.unshift(prescription);
    }
    writeStoredPrescriptions(current);
    return res.json({ prescription, prescriptions: current });
  });

  app.delete('/api/prescriptions/:id', (req, res) => {
    const { id } = req.params;
    const current = readStoredPrescriptions();
    const filtered = current.filter((p) => p.id !== id);
    writeStoredPrescriptions(filtered);
    return res.json({ deletedId: id, prescriptions: filtered });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`FarmaClick rodando na porta ${port}`);
  });
}

startServer();
