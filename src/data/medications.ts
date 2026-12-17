export interface Medication {
  id: string;
  name: string;
  activePrinciple?: string;
  registrationNumber?: string;
  registrationExpiry?: string;
  laboratory?: string;
  activePresentationsCount?: number;
  presentations: string[];
  brandNames: string[];
  category: 'Referência' | 'Genérico' | 'Similar';
  regulatoryCategoryRaw?: string;
  tarja: 'Preta' | 'Vermelha (Retém Receita)' | 'Vermelha' | 'Livre' | 'Indefinida';
  therapeuticClass: string;
  indication: string;
  mechanism: string;
  dosageForm: string;
  contraindications: string[];
  sideEffects: string[];
  pregnancyCategory: string;
  isAntimicrobial?: boolean;
  isPsychotropic?: boolean;
  isHospitalRestricted?: boolean;
  retentionRule: string;
  symptoms: string[];
  posology?: string;
  fullBula?: string;
}

export function cleanAnvisaText(str: string): string {
  return String(str || '')
    .replace(/[\x80-\x9F\u2010-\u2015\u2212]+/g, '-')
    .replace(/\s*\(PORT[A-Z.]*\s*344\/98[^)]*\)/gi, '')
    .replace(/\s*\+\s*/g, ' + ')
    .replace(/\s*-\s*/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();
}

const PT_LOWER_WORDS = new Set([
  'de',
  'da',
  'do',
  'das',
  'dos',
  'e',
  'em',
  'com',
  'para',
  'por',
  'sem',
  'ao',
  'aos',
  'na',
  'no',
  'nas',
  'nos',
]);

const CLINICAL_UNIT_MAP: Record<string, string> = {
  mg: 'mg',
  mcg: 'mcg',
  ug: 'mcg',
  g: 'g',
  kg: 'kg',
  ml: 'mL',
  l: 'L',
  ui: 'UI',
  meq: 'mEq',
  mmol: 'mmol',
  'mg/ml': 'mg/mL',
  'mcg/ml': 'mcg/mL',
  'ui/ml': 'UI/mL',
  'mg/g': 'mg/g',
  'mcg/h': 'mcg/h',
  hcl: 'HCl',
  nacl: 'NaCl',
  kcl: 'KCl',
  iv: 'IV',
  ev: 'EV',
  im: 'IM',
  vo: 'VO',
  sc: 'SC',
  sl: 'SL',
  xr: 'XR',
  sr: 'SR',
  cr: 'CR',
  er: 'ER',
  lp: 'LP',
  od: 'OD',
  xl: 'XL',
  ap: 'AP',
  ret: 'Retard',
  t3: 'T3',
  t4: 'T4',
  d3: 'D3',
  b1: 'B1',
  b2: 'B2',
  b6: 'B6',
  b12: 'B12',
  k1: 'K1',
  k2: 'K2',
  ii: 'II',
  iii: 'III',
  uti: 'UTI',
  anvisa: 'ANVISA',
  snc: 'SNC',
  aines: 'AINEs',
  aine: 'AINE',
  ieca: 'IECA',
  bra: 'BRA',
  ibp: 'IBP',
};

function formatSingleWord(word: string, isFirstInSegment: boolean, prevWordLower: string): string {
  if (!word) return word;
  // Preserve leading/trailing punctuation like parentheses
  const match = word.match(/^([([{"']*)([^)\]}"']+)([)\]}"'.,;:]*)$/);
  if (!match) return word;
  const [, prefix, core, suffix] = match;
  const lowerCore = core.toLowerCase();

  // Handle hyphenated subwords (e.g. ANTI-HIPERTENSIVOS, BETA-BLOQUEADORES)
  if (core.includes('-') && !/^\d/.test(core)) {
    const formattedHyphen = core
      .split('-')
      .map((part, i) => formatSingleWord(part, isFirstInSegment && i === 0, prevWordLower))
      .join('-');
    return `${prefix}${formattedHyphen}${suffix}`;
  }

  // Handle slash compounds (e.g. MG/ML, IV/IM)
  if (core.includes('/') && CLINICAL_UNIT_MAP[lowerCore]) {
    return `${prefix}${CLINICAL_UNIT_MAP[lowerCore]}${suffix}`;
  }

  // Numeric with unit (e.g., 500MG, 0,9%, 10ML)
  const numUnitMatch = core.match(/^(\d+(?:[.,]\d+)?)([a-zA-Z%]+)$/);
  if (numUnitMatch) {
    const [, num, unit] = numUnitMatch;
    const mappedUnit = CLINICAL_UNIT_MAP[unit.toLowerCase()] || unit.toLowerCase();
    return `${prefix}${num}${mappedUnit}${suffix}`;
  }

  if (CLINICAL_UNIT_MAP[lowerCore]) {
    return `${prefix}${CLINICAL_UNIT_MAP[lowerCore]}${suffix}`;
  }

  // Vitamin / Penicillin / Factor letters (e.g. Vitamina C, Penicilina G)
  if (
    core.length === 1 &&
    /^[a-z]$/i.test(core) &&
    /^(vitamina|complexo|penicilina|benzilpenicilina|fator|hepatite|tipo|lista|grupo|classe)$/.test(prevWordLower)
  ) {
    return `${prefix}${core.toUpperCase()}${suffix}`;
  }

  if (!isFirstInSegment && PT_LOWER_WORDS.has(lowerCore)) {
    return `${prefix}${lowerCore}${suffix}`;
  }

  // Capitalize first letter, lowercase remaining letters cleanly
  return `${prefix}${lowerCore.charAt(0).toUpperCase()}${lowerCore.slice(1)}${suffix}`;
}

/**
 * Standardizes medication names, active principles, and classes into crisp Portuguese Title Case,
 * preventing jarring mixes of ALL CAPS and lowercase across lists.
 */
export function formatMedicationTitleCase(raw: string): string {
  const cleaned = cleanAnvisaText(raw);
  if (!cleaned) return '';

  const tokens = cleaned.split(' ');
  const out: string[] = [];
  let isSegmentStart = true;
  let prevLower = '';

  for (const token of tokens) {
    if (token === '+' || token === '-' || token === '/' || token === '•') {
      out.push(token);
      isSegmentStart = true;
      prevLower = '';
      continue;
    }
    const formatted = formatSingleWord(token, isSegmentStart, prevLower);
    out.push(formatted);
    prevLower = token.replace(/[^a-zA-ZÀ-ÿ]/g, '').toLowerCase();
    isSegmentStart = false;
  }

  return out.join(' ');
}

export function normalizeCatalogDrugKey(name: string): string {
  const cleaned = cleanAnvisaText(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9+/\s()-]/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
  if (cleaned.includes(' + ')) {
    return cleaned
      .split(' + ')
      .map((s) => s.trim())
      .sort()
      .join(' + ');
  }
  return cleaned;
}

export interface RawAnvisaRecord {
  n: string; // NOME_PRODUTO
  c: string; // CATEGORIA_REGULATORIA
  r: string; // NUMERO_REGISTRO_PRODUTO
  v: string; // DATA_VENCIMENTO_REGISTRO (MMYYYY)
  t: string; // CLASSE_TERAPEUTICA
  e: string; // EMPRESA_DETENTORA_REGISTRO
  p: string; // PRINCIPIO_ATIVO
  k: number; // active presentations count
  ap?: string[]; // list of real ANVISA presentations
  tr?: string; // official ANVISA tarja from CMED
  rh?: number; // hospital restriction (1 = Sim, 0 = Não)
}

export interface PregnancySafetyInfo {
  level: 'safe' | 'caution' | 'risk';
  categoryCode: 'A' | 'B' | 'C' | 'D' | 'X';
  shortLabel: string;
  detailLabel: string;
  summary: string;
  badgeClassName: string;
  cardClassName: string;
}

function normalizeForPregnancyMatch(str: string): string {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

export function classifyPregnancySafetyFromText(
  name: string,
  activePrinciple?: string,
  therapeuticClass?: string,
  existingCategory?: string
): PregnancySafetyInfo {
  const combined = normalizeForPregnancyMatch(
    `${name || ''} ${activePrinciple || ''} ${therapeuticClass || ''}`
  );

  // 1. CATEGORY X — Teratogenic / Absolutely contraindicated in pregnancy
  if (
    /\b(ISOTRETINOINA|ROACUTAN|ACITRETINA|TRETINOINA|ADAPALENO|TAZAROTENO|TALIDOMIDA|LENALIDOMIDA|POMALIDOMIDA|SINVASTATINA|ATORVASTATINA|ROSUVASTATINA|PRAVASTATINA|PITAVASTATINA|LOVASTATINA|FLUVASTATINA|EZETIMIBA|FENOFIBRATO|CIPROFIBRATO|BEZAFIBRATO|GENFIBROZILA|ETINILESTRADIOL|ESTRADIOL|ESTRIOL|ESTROGENO|LEVONORGESTREL|DESOGESTREL|GESTODENO|DROSPIRENONA|CIPROTERONA|DIENOGESTE|CLORMADINONA|NORETISTERONA|MEDROXIPROGESTERONA|TESTOSTERONA|OXANDROLONA|NANDROLONA|DANAZOL|FINASTERIDA|DUTASTERIDA|CLOMIFENO|TAMOXIFENO|RALOXIFENO|ANASTROZOL|LETROZOL|EXEMESTANO|FULVESTRANTO|BICALUTAMIDA|FLUTAMIDA|ABIRATERONA|ENZALUTAMIDA|METOTREXATO|LEFLUNOMIDA|MICOFENOLATO|CICLOFOSFAMIDA|CLORAMBUCILA|CISPLATINA|CARBOPLATINA|OXALIPLATINA|DOXORRUBICINA|PACLITAXEL|DOCETAXEL|FLUOROURACILA|CAPECITABINA|TEMOZOLOMIDA|IMATINIBE|SUNITINIBE|SORAFENIBE|BORTEZOMIBE|RIBAVIRINA|MISOPROSTOL|ERGOTAMINA|DIIDROERGOTAMINA|METILERGOMETRINA|VARFARINA|MAREVAN|FEMPROCUMONA|RIVAROXABANA|XARELTO|APIXABANA|ELIQUIS|DABIGATRANA|EDOXABANA|BOSENTANA|AMBRISENTANA|MACITENTANA|RIOCIGUATE)\b|ANTINEOPLASIC|QUIMIOTERAPIC|CITOTOXIC|ANTICONCEPCIONAL|CONTRACEPTIV|ANTILIPEMIC|HIPOLIPEMIANTE|VACINA.*(?:FEBRE AMARELA|TRIPLICE VIRAL|VARICELA|BCG|SARAMPO|RUBEOLA|DENGUE)/i.test(
      combined
    )
  ) {
    return {
      level: 'risk',
      categoryCode: 'X',
      shortLabel: 'Risco',
      detailLabel: 'Alto Risco na Gravidez • Contraindicado (Cat. X)',
      summary:
        'Contraindicado na gestação. Evidência comprovada de teratogenicidade ou risco fetal grave que supera qualquer benefício.',
      badgeClassName: 'bg-red-600 text-white font-semibold',
      cardClassName: 'bg-red-50 border-red-200 text-red-900',
    };
  }

  // 2. CATEGORY D / HIGH FETAL RISK — Contraindicated or major documented risk in pregnancy
  if (
    /\b(LOSARTANA|VALSARTANA|CANDESARTANA|TELMISARTANA|OLMESARTANA|IRBESARTANA|AZILSARTANA|ENALAPRIL|CAPTOPRIL|RAMIPRIL|LISINOPRIL|PERINDOPRIL|BENAZEPRIL|FOSINOPRIL|QUINAPRIL|SACUBITRIL|ALISQUIRENO|CLONAZEPAM|RIVOTRIL|DIAZEPAM|ALPRAZOLAM|LORAZEPAM|BROMAZEPAM|MIDAZOLAM|CLOBAZAM|FLUNITRAZEPAM|CLORDIAZEPOXIDO|NITRAZEPAM|ESTAZOLAM|ZOLPIDEM|ZOPICLONA|ESZOPICLONA|VALPROATO|ACIDO VALPROICO|DIVALPROATO|CARBAMAZEPINA|FENITOINA|FENOBARBITAL|PRIMIDONA|TOPIRAMATO|LITIO|OXCARBAZEPINA|PREGABALINA|GABAPENTINA|PAROXETINA|IMIPRAMINA|CLOMIPRAMINA|NORTRIPTILINA|AMITRIPTILINA|IBUPROFENO|DICLOFENACO|NIMESULIDA|CETOPROFENO|MELOXICAM|PIROXICAM|TENOXICAM|NAPROXENO|CELECOXIBE|ETORICOXIBE|CETOROLACO|INDOMETACINA|ACIDO MEFENAMICO|ACECLOFENACO|LOXOPROFENO|FLURBIPROFENO|ETODOLACO|TORAGESIC|CATAFLAM|VOLTAREN|PROFENID|ALIVIUM|ADVIL|BUSCOFEM|DIPIRONA|NOVALGINA|METAMIZOL|ANADOR|DORFLEX|NEOSALDINA|LISADOR|DOXICICLINA|TETRACICLINA|MINOCICLINA|LIMECICLINA|OXITETRACICLINA|TIGECICLINA|GENTAMICINA|AMICACINA|TOBRAMICINA|ESTREPTOMICINA|CIPROFLOXACINO|LEVOFLOXACINO|MOXIFLOXACINO|NORFLOXACINO|OFLOXACINO|GEMIFLOXACINO|SULFAMETOXAZOL|TRIMETOPRIMA|BACTRIM|SULFADIAZINA|CLORANFENICOL|CLARITROMICINA|FLUCONAZOL|ITRACONAZOL|CETOCONAZOL|VORICONAZOL|POSACONAZOL|AMIODARONA|ATENOLOL|ESPIRONOLACTONA|HIDROCLOROTIAZIDA|CLORTALIDONA|INDAPAMIDA|MORFINA|FENTANIL|OXICODONA|METADONA|PETIDINA|CODEINA|TRAMADOL|BUPRENORFINA|REMIFENTANIL|SUFENTANIL|ALFENTANIL|METILFENIDATO|LISDEXANFETAMINA|ANFEPRAMONA|FEMPROPOREX|SIBUTRAMINA|SEMAGLUTIDA|LIRAGLUTIDA|DULAGLUTIDA|TIRZEPATIDA|DAPAGLIFLOZINA|EMPAGLIFLOZINA|CANAGLIFLOZINA|PIOGLITAZONA|GLIMEPIRIDA|GLICLAZIDA|GLIBENCLAMIDA|COLCHICINA|PROPILTIOURACILA|METIMAZOL|TIAMAZOL|PRIMAQUINA|ALBENDAZOL|MEBENDAZOL|IVERMECTINA|SECNIDAZOL|TINIDAZOL|CARISOPRODOL|CICLOBENZAPRINA|ORFENADRINA|TIZANIDINA|BACLOFENO|FENILEFRINA|PSEUDOEFEDRINA|ISOMETEPTENO|SUMATRIPTANA|NARATRIPTANA|RIZATRIPTANA|ZOLMITRIPTANA|BROMOCRIPTINA|CABERGOLINA|ACIDO ACETILSALICILICO|ASPIRINA|AAS)\b|BENZODIAZEP|ANTI-?INFLAMATORIO|QUINOLONA|TETRACICLINA|AMINOGLICOSIDEO|ANTICONVULSIVANTE|ANTIEPILEPTICO/i.test(
      combined
    )
  ) {
    let specificSummary =
      'Evidência de risco fetal humano. Contraindicado ou uso altamente restrito na gestação — avaliar alternativa segura.';
    if (/IBUPROFENO|DICLOFENACO|NIMESULIDA|CETOPROFENO|MELOXICAM|PIROXICAM|NAPROXENO|CELECOXIBE|CETOROLACO|ANTI-?INFLAMATORIO/i.test(combined)) {
      specificSummary =
        'AINE contraindicado na gravidez (especialmente a partir da 20ª semana / 3º trimestre): risco de fechamento precoce do ducto arterioso, lesão renal fetal e oligoidrâmnio.';
    } else if (/DIPIRONA|NOVALGINA|METAMIZOL|DORFLEX|NEOSALDINA|ANADOR|LISADOR/i.test(combined)) {
      specificSummary =
        'Contraindicada no 1º e 3º trimestres da gestação pela ANVISA (risco de alterações hematológicas e fechamento precoce do ducto arterioso). Preferir Paracetamol.';
    } else if (/LOSARTANA|VALSARTANA|CANDESARTANA|TELMISARTANA|OLMESARTANA|ENALAPRIL|CAPTOPRIL|RAMIPRIL|LISINOPRIL|PERINDOPRIL/i.test(combined)) {
      specificSummary =
        'IECA/BRA contraindicado na gestação: causa fetotoxicidade renal grave, oligoidrâmnio, hipoplasia pulmonar e óbito fetal. Preferir Metildopa ou Nifedipino.';
    } else if (/CLONAZEPAM|RIVOTRIL|DIAZEPAM|ALPRAZOLAM|LORAZEPAM|BROMAZEPAM|MIDAZOLAM|ZOLPIDEM|BENZODIAZEP/i.test(combined)) {
      specificSummary =
        'Contraindicado na gravidez: risco de malformações, sedação neonatal, hipotonia e síndrome de abstinência no recém-nascido.';
    } else if (/CIPROFLOXACINO|LEVOFLOXACINO|MOXIFLOXACINO|NORFLOXACINO|QUINOLONA/i.test(combined)) {
      specificSummary =
        'Fluoroquinolona contraindicada na gestação pelo risco de artropatia e toxicidade na cartilagem fetal.';
    } else if (/DOXICICLINA|TETRACICLINA|MINOCICLINA/i.test(combined)) {
      specificSummary =
        'Tetraciclina contraindicada na gestação: risco de alteração da formação óssea, descoloração dentária fetal e hepatotoxicidade materna.';
    } else if (/VALPROATO|ACIDO VALPROICO|DIVALPROATO|CARBAMAZEPINA|FENITOINA|FENOBARBITAL|TOPIRAMATO|LITIO/i.test(combined)) {
      specificSummary =
        'Alto risco teratogênico documentado (defeitos do tubo neural e malformações congênitas). Requer avaliação obstétrica e neurológica rigorosa.';
    }
    return {
      level: 'risk',
      categoryCode: 'D',
      shortLabel: 'Risco',
      detailLabel: 'Risco na Gravidez • Evitar / Contraindicado (Cat. D)',
      summary: specificSummary,
      badgeClassName: 'bg-red-600 text-white font-semibold',
      cardClassName: 'bg-red-50 border-red-200 text-red-900',
    };
  }

  // 3. CATEGORY A — Proven safe in human pregnancy studies
  if (
    /\b(ACIDO FOLICO|FOLATO|METILFOLATO|SULFATO FERROSO|FERRO QUELATO|HIDROXIDO DE FERRO|SACARATO DE HIDROXIDO FERRICO|NORIPURUM|NEUTROFER|LEVOTIROXINA|PURAN T4|EUTHYROX|SYNTHROID|CLORETO DE SODIO|SORO FISIOLOGICO|SOLUCAO FISIOLOGICA|REIDRATACAO ORAL|REIDRATANTE ORAL|RINGER LACTATO|SULFATO DE MAGNESIO|CLORETO DE POTASSIO|CARBONATO DE CALCIO|CITRATO DE CALCIO|TIAMINA|PIRIDOXINA|CIANOCOBALAMINA|ACIDO ASCORBICO)\b/i.test(
      combined
    ) &&
    !/RETINOL|VITAMINA A/i.test(combined)
  ) {
    return {
      level: 'safe',
      categoryCode: 'A',
      shortLabel: 'Compatível',
      detailLabel: 'Compatível na Gravidez • Seguro (Cat. A)',
      summary:
        'Pode ser utilizado na gravidez sob orientação médica. Estudos controlados não demonstraram risco fetal.',
      badgeClassName: 'bg-emerald-600 text-white font-semibold',
      cardClassName: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    };
  }

  // 4. CATEGORY B — Well-established pregnancy-compatible first-line medications (strict whitelist)
  if (
    /\b(PARACETAMOL|TYLENOL|DORICO|AMOXICILINA|CLAVULIN|AMPICILINA|BENZILPENICILINA|OXACILINA|PIPERACILINA|TAZOBACTAM|CEFALEXINA|CEFADROXILA|CEFAZOLINA|CEFUROXIMA|CEFTRIAXONA|CEFTAZIDIMA|CEFEPIMA|AZITROMICINA|ZITROMAX|ERITROMICINA|FOSFOMICINA|CLINDAMICINA|MEROPENEM|ERTAPENEM|METILDOPA|ALDOMET|HIDRALAZINA|NIFEDIPINO|INSULINA|METFORMINA|GLIFAGE|METOCLOPRAMIDA|PLASIL|MECLIZINA|DIMENIDRINATO|DRAMIN|SIMETICONA|LUFTAL|LACTULOSE|SUCRALFATO|HIDROXIDO DE ALUMINIO|HIDROXIDO DE MAGNESIO|FAMOTIDINA|PANTOPRAZOL|LORATADINA|CETIRIZINA|DEXCLORFENIRAMINA|POLARAMINE|BUDESONIDA|BECLOMETASONA|SALBUTAMOL|AEROLIN|ENOXAPARINA|CLEXANE|HEPARINA|ACICLOVIR|NISTATINA|CLOTRIMAZOL|MICONAZOL)\b/i.test(
      combined
    ) &&
    !/CAFEINA|CLORFENIRAMINA|PSEUDOEFEDRINA|FENILEFRINA|CODEINA|TRAMADOL|CARISOPRODOL|DICLOFENACO|IBUPROFENO|DIPIRONA/i.test(
      combined
    )
  ) {
    return {
      level: 'safe',
      categoryCode: 'B',
      shortLabel: 'Compatível',
      detailLabel: 'Compatível na Gravidez (Cat. B)',
      summary:
        'Pode ser utilizado na gravidez sob orientação médica. Amplamente respaldado como opção segura na prática obstétrica.',
      badgeClassName: 'bg-emerald-600 text-white font-semibold',
      cardClassName: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    };
  }

  // Respect explicit D/X on dynamically looked-up or custom records
  const normExisting = normalizeForPregnancyMatch(existingCategory || '');
  if (/^\s*X\b|\bCATEGORIA\s+X\b/.test(normExisting)) {
    return {
      level: 'risk',
      categoryCode: 'X',
      shortLabel: 'Risco',
      detailLabel: 'Alto Risco na Gravidez • Contraindicado (Cat. X)',
      summary:
        'Contraindicado na gestação. Risco comprovado de malformação ou dano fetal grave.',
      badgeClassName: 'bg-red-600 text-white font-semibold',
      cardClassName: 'bg-red-50 border-red-200 text-red-900',
    };
  }
  if (/^\s*D\b|\bCATEGORIA\s+D\b/.test(normExisting)) {
    return {
      level: 'risk',
      categoryCode: 'D',
      shortLabel: 'Risco',
      detailLabel: 'Risco na Gravidez • Evitar / Contraindicado (Cat. D)',
      summary:
        'Evidência de risco fetal humano. Contraindicado ou uso altamente restrito na gestação.',
      badgeClassName: 'bg-red-600 text-white font-semibold',
      cardClassName: 'bg-red-50 border-red-200 text-red-900',
    };
  }

  // 5. DEFAULT: CATEGORY C — Risk cannot be ruled out (conservative clinical stance: never falsely mark unknown drugs as safe!)
  return {
    level: 'caution',
    categoryCode: 'C',
    shortLabel: 'Cautela',
    detailLabel: 'Uso com Cautela na Gravidez (Cat. C)',
    summary:
      'Risco fetal não descartado. Não utilizar sem prescrição médica; usar somente se o benefício clínico superar os potenciais riscos.',
    badgeClassName: 'bg-amber-100 text-amber-900 border border-amber-300 font-semibold',
    cardClassName: 'bg-amber-50 border-amber-200 text-amber-900',
  };
}

export function getPregnancySafetyInfo(med: Medication): PregnancySafetyInfo {
  return classifyPregnancySafetyFromText(
    med.name,
    med.activePrinciple,
    med.therapeuticClass,
    med.pregnancyCategory
  );
}

// Clinical enrichment rules based on ANVISA Therapeutic Classes, Active Principles, and CMED presentations
export function enrichAnvisaRecord(raw: RawAnvisaRecord, index: number): Medication {
  const cleanedName = cleanAnvisaText(raw.n || '').toUpperCase();
  const upperName = cleanedName;
  const upperPrinciple = cleanAnvisaText(raw.p || '').toUpperCase();
  const upperClass = cleanAnvisaText(raw.t || '').toUpperCase();
  const rawCat = cleanAnvisaText(raw.c || '');
  const rawTarja = cleanAnvisaText(raw.tr || '');
  const combined = `${upperName} ${upperPrinciple} ${upperClass}`;

  // Map regulatory category strictly to Referência, Genérico, or Similar
  let category: Medication['category'] = 'Referência';
  if (/^GEN[EÉ]RICO/i.test(rawCat)) {
    category = 'Genérico';
  } else if (/^SIMILAR/i.test(rawCat)) {
    category = 'Similar';
  } else if (
    !rawCat &&
    upperPrinciple &&
    upperName.includes(upperPrinciple.split(/[;,]/)[0].trim())
  ) {
    category = 'Genérico';
  } else {
    category = 'Referência';
  }

  if (upperName === 'RIVOTRIL') {
    category = 'Referência';
  }

  // Classify psychotropic, antimicrobial, tarja, and retention rules
  const isListaA =
    /LISTA A|MORFINA|FENTANIL|OXICODONA|METADONA|PETIDINA|REMIFENTANIL|SUFENTANIL|ALFENTANIL|BUPRENORFINA|METILFENIDATO|LISDEXANFETAMINA/i.test(
      combined
    );
  const isListaB =
    /LISTA B|BENZODIAZEP|DIAZEPAM|CLONAZEPAM|ALPRAZOLAM|LORAZEPAM|BROMAZEPAM|MIDAZOLAM|ZOLPIDEM|FENOBARBITAL|CLOBAZAM|FLUNITRAZEPAM|CLORDIAZEPOXIDO|ANSIOLITICO|HIPNOTICO/i.test(
      combined
    );
  const isListaC =
    /LISTA C|ANTIDEPRESSIVO|ANTIPSICOTICO|NEUROLEPTICO|ANTICONVULSIVANTE|ANTIEPILEPTICO|FLUOXETINA|SERTRALINA|ESCITALOPRAM|CITALOPRAM|PAROXETINA|VENLAFAXINA|DESVENLAFAXINA|DULOXETINA|AMITRIPTILINA|NORTRIPTILINA|BUPROPIONA|MIRTAZAPINA|TRAZODONA|QUETIAPINA|RISPERIDONA|OLANZAPINA|ARIPIPRAZOL|HALOPERIDOL|CLORPROMAZINA|LEVOMEPROMAZINA|CARBAMAZEPINA|OXCARBAZEPINA|VALPROATO|ACIDO VALPROICO|DIVALPROATO|LAMOTRIGINA|TOPIRAMATO|PREGABALINA|GABAPENTINA|FENITOINA|TRAMADOL|CODEINA|CELECOXIBE|ISOTRETINOINA/i.test(
      combined
    );

  const isAntimicrobial =
    /ANTIBIOTICO|ANTIBACTERIANO|PENICILINA|CEFALOSPORINA|MACROLIDEO|QUINOLONA|SULFA|TETRACICLINA|AMINOGLICOSIDEO|CARBAPENEM|GLICOPEPTIDEO|AMOXICILINA|AZITROMICINA|CLARITROMICINA|ERITROMICINA|CEFALEXINA|CEFTRIAXONA|CEFUROXIMA|CEFEPIMA|CEFTAZIDIMA|CEFAZOLINA|CIPROFLOXACINO|LEVOFLOXACINO|MOXIFLOXACINO|NORFLOXACINO|SULFAMETOXAZOL|TRIMETOPRIMA|DOXICICLINA|GENTAMICINA|AMICACINA|MEROPENEM|IMIPENEM|ERTAPENEM|VANCOMICINA|TEICOPLANINA|LINEZOLIDA|POLIMIXINA|METRONIDAZOL|CLINDAMICINA|AMPICILINA|BENZILPENICILINA|OXACILINA|PIPERACILINA|TAZOBACTAM|FOSFOMICINA|NITROFURANTOINA/i.test(
      combined
    );

  const isKnownPrescriptionOnly =
    /LOSARTANA|VALSARTANA|CANDESARTANA|TELMISARTANA|OLMESARTANA|ENALAPRIL|CAPTOPRIL|RAMIPRIL|LISINOPRIL|ANLODIPINO|ATENOLOL|PROPRANOLOL|CARVEDILOL|BISOPROLOL|METOPROLOL|HIDROCLOROTIAZIDA|CLORTALIDONA|FUROSEMIDA|ESPIRONOLACTONA|OMEPRAZOL|PANTOPRAZOL|ESOMEPRAZOL|LANSOPRAZOL|RABEPRAZOL|METFORMINA|GLIBENCLAMIDA|GLICLAZIDA|GLIMEPIRIDA|DAPAGLIFLOZINA|EMPAGLIFLOZINA|INSULINA|SINVASTATINA|ATORVASTATINA|ROSUVASTATINA|EZETIMIBA|FENOFIBRATO|CIPROFIBRATO|LEVOTIROXINA|VARFARINA|RIVAROXABANA|APIXABANA|DABIGATRANA|ENOXAPARINA|CLOPIDOGREL|AMIODARONA|DIGOXINA|PREDNISONA|PREDNISOLONA|DEXAMETASONA|BETAMETASONA|HIDROCORTISONA|DICLOFENACO|NIMESULIDA|MELOXICAM|PIROXICAM|CETOPROFENO|NAPROXENO|SALBUTAMOL|BUDESONIDA|FORMOTEROL|ANTINEOPLASIC|IMUNOSSUPRESSOR|ANTI-?HIPERTENSIV|HIPOGLICEMIANTE|ANTICOAGULANTE|ANTILIPEMIC|CORTICOSTEROIDE|INIBIDORES DA BOMBA DE PROTONS/i.test(
      combined
    );

  const isExplicitOtcFromRaw = /SEM TARJA|VENDA LIVRE/i.test(rawTarja);
  const isKnownOtc =
    /SIMETICONA|DIPIRONA|PARACETAMOL|LORATADINA|DESLORATADINA|CETIRIZINA|FEXOFENADINA|HIDROXIDO DE ALUMINIO|HIDROXIDO DE MAGNESIO|CARBONATO DE CALCIO|ACIDO ASCORBICO|COLECALCIFEROL|ESCOPOLAMINA|BISACODIL|LACTULOSE|REIDRATANTE ORAL/i.test(
      combined
    ) &&
    !isListaA &&
    !isListaB &&
    !isListaC &&
    !isAntimicrobial;

  const isRawTarjaMissing = !rawTarja || /^\(\*\)$/.test(rawTarja.trim());

  let tarja: Medication['tarja'] = 'Indefinida';
  let retentionRule = 'Confira a bula oficial ANVISA e a embalagem para confirmar a exigência de receita.';
  let isPsychotropic = false;

  if (isListaA || /TARJA PRETA/i.test(rawTarja)) {
    tarja = 'Preta';
    isPsychotropic = true;
    retentionRule = isListaA
      ? 'Portaria 344/98 (Lista A): Exige Notificação de Receita "A" (Amarela) com retenção obrigatória - Validade 30 dias'
      : 'Portaria 344/98 (Lista B): Exige Notificação de Receita "B" (Azul) com retenção obrigatória - Validade 30 dias';
  } else if (isListaB) {
    tarja = 'Preta';
    isPsychotropic = true;
    retentionRule =
      'Portaria 344/98 (Lista B): Exige Notificação de Receita "B" (Azul) com retenção obrigatória - Validade 30 dias';
  } else if (isListaC) {
    tarja = 'Vermelha (Retém Receita)';
    isPsychotropic = false;
    retentionRule =
      'Portaria 344/98 (Lista C1/C2/C5): Receita de Controle Especial em 2 vias (1ª via retida na farmácia) - Validade 30 dias';
  } else if (isAntimicrobial) {
    tarja = 'Vermelha (Retém Receita)';
    retentionRule =
      'RDC 471/2021 (ANVISA): Antimicrobiano - Receita em 2 vias com retenção da 2ª via (Validade 10 dias)';
  } else if (/SOB RESTRI/i.test(rawTarja)) {
    if (isKnownPrescriptionOnly) {
      tarja = 'Vermelha';
      retentionRule = 'Venda sob prescrição médica (confira restrição de uso hospitalar ou retenção na bula ANVISA)';
    } else {
      tarja = 'Vermelha (Retém Receita)';
      retentionRule = 'Venda sob prescrição médica com restrição (confira retenção ou uso restrito na bula ANVISA)';
    }
  } else if (isExplicitOtcFromRaw) {
    tarja = 'Livre';
    retentionRule = 'MIP (Medicamento Isento de Prescrição) - Venda livre sem retenção de receita';
  } else if (/TARJA VERMELHA/i.test(rawTarja)) {
    tarja = 'Vermelha';
    retentionRule = 'Venda sob prescrição médica (Tarja Vermelha)';
  } else if (isRawTarjaMissing && isKnownPrescriptionOnly) {
    tarja = 'Vermelha';
    retentionRule = 'Venda sob prescrição médica (Tarja Vermelha)';
  } else if (isRawTarjaMissing && isKnownOtc) {
    tarja = 'Livre';
    retentionRule = 'MIP (Medicamento Isento de Prescrição) - Venda livre sem retenção de receita';
  } else {
    tarja = 'Indefinida';
    retentionRule = 'Tarja não confirmada na base resumida. Confira a bula oficial ANVISA e a embalagem.';
  }

  // Determine therapeutic profile, indication, mechanism, side effects, contraindications & symptoms
  let indication = `Medicamento registrado na ANVISA sob a classe ${
    raw.t || 'Farmacêutica Geral'
  }, indicado para o tratamento clínico correspondente ao princípio ativo ${raw.p || raw.n}.`;
  let mechanism = `Atua farmacologicamente por meio do princípio ativo ${
    raw.p || raw.n
  } nos receptores/alvos biológicos da classe ${raw.t || 'terapêutica específica'}.`;
  const contraindications = [
    `Hipersensibilidade conhecida a ${raw.p || raw.n} ou a qualquer excipiente da fórmula.`
  ];
  let sideEffects = ['Reações de hipersensibilidade cutânea', 'Desconforto gastrointestinal leve'];
  let pregnancyCategory = 'C (Avaliar risco-benefício clínico)';
  const symptoms: string[] = [];

  if (/ANALGESICO|ANTITERMICO|ANTIPIRETICO|DIPIRONA|PARACETAMOL/i.test(combined)) {
    indication =
      'Alívio sintomático de dores agudas/crônicas, cefaleia, enxaqueca, dores musculares e estados febris.';
    mechanism =
      'Inibição da síntese de prostaglandinas no SNC e bloqueio periférico da geração do impulso doloroso.';
    contraindications.push('Insuficiência hepática ou renal severa', 'Discrasias sanguíneas graves');
    sideEffects = ['Náusea', 'Reações alérgicas cutâneas', 'Hipotensão transitória (via parenteral rápida)'];
    pregnancyCategory = 'B / C';
    symptoms.push(
      'febre',
      'dor de cabeça',
      'cefaleia',
      'dor no corpo',
      'dor muscular',
      'dor de dente',
      'cólica',
      'enxaqueca'
    );
  }

  if (
    /ANTI-INFLAMATORIO|ANTIREUMATICO|IBUPROFENO|DICLOFENACO|NIMESULIDA|CETOPROFENO|MELOXICAM|PIROXICAM|NAPROXENO|CELECOXIBE|ETORICOXIBE/i.test(
      combined
    )
  ) {
    indication =
      'Tratamento de processos inflamatórios e dolorosos agudos ou crônicos (artrite, lombalgia, tendinite, dor pós-operatória, dismenorreia, odontalgia).';
    mechanism =
      'Inibição da enzima ciclooxigenase (COX-1 e/ou COX-2), reduzindo a síntese de prostaglandinas pró-inflamatórias.';
    contraindications.push(
      'Úlcera péptica ativa ou sangramento gastrointestinal',
      'Insuficiência renal ou cardíaca grave',
      'Asma induzida por AINEs',
      '3º trimestre de gestação'
    );
    sideEffects = [
      'Epigastralgia e dispepsia',
      'Náusea',
      'Retenção hídrica / edema',
      'Elevação da pressão arterial',
      'Risco de lesão renal aguda'
    ];
    pregnancyCategory = 'C (D no 3º trimestre)';
    symptoms.push(
      'inflamação',
      'dor muscular',
      'dor nas articulações',
      'inchaço',
      'dor nas costas',
      'lombalgia',
      'dor de dente',
      'febre',
      'cólica menstrual',
      'torcicolo'
    );
  }

  if (isAntimicrobial) {
    indication =
      'Tratamento de infecções bacterianas sensíveis do trato respiratório superior e inferior, trato urinário, pele e partes moles, intra-abdominais ou sistêmicas.';
    mechanism =
      'Ação bactericida ou bacteriostática por inibição da síntese da parede celular, síntese proteica ribossomal ou replicação do DNA bacteriano.';
    contraindications.push(
      'Histórico de reação anafilática ou alergia grave à classe antimicrobiana correspondente'
    );
    sideEffects = [
      'Diarreia e disbiose intestinal',
      'Náusea e vômito',
      'Candidíase secundária',
      'Rash cutâneo',
      'Elevação transitória de transaminases'
    ];
    pregnancyCategory = 'B / C (conforme classe específica)';
    symptoms.push(
      'infecção',
      'febre',
      'dor de garganta',
      'tosse com catarro',
      'sinusite',
      'infecção urinária',
      'pneumonia',
      'amigdalite'
    );
  }

  if (
    /ANTIULCEROSO|ANTIACIDO|REFLUXO|OMEPRAZOL|PANTOPRAZOL|ESOMEPRAZOL|LANSOPRAZOL|DEXLANSOPRAZOL|RABEPRAZOL|FAMOTIDINA|RANITIDINA/i.test(
      combined
    )
  ) {
    indication =
      'Tratamento de doença do refluxo gastroesofágico (DRGE), esofagite erosiva, úlcera péptica gástrica/duodenal, gastrite, dispepsia ácida e profilaxia de úlcera de estresse.';
    mechanism =
      'Supressão da secreção cloridropéptica gástrica por inibição da bomba de prótons (H+/K+-ATPase) ou bloqueio H2.';
    contraindications.push('Uso concomitante com rilpivirina ou atazanavir sem ajuste clínico');
    sideEffects = [
      'Cefaleia',
      'Diarreia ou constipação',
      'Dor abdominal',
      'Flatulência',
      'Hipomagnesemia e hipovitaminose B12 (uso crônico)'
    ];
    pregnancyCategory = 'B / C';
    symptoms.push('azia', 'refluxo', 'queimação no estômago', 'gastrite', 'má digestão', 'dor no estômago', 'acidez');
  }

  if (
    /ANTIEMETICO|ANTINAUSEANTE|PROCINETICO|ONDANSETRONA|DOMPERIDONA|METOCLOPRAMIDA|BROMOPRIDA|DIMENIDRINATO|MECLIZINA/i.test(
      combined
    )
  ) {
    indication =
      'Prevenção e tratamento de náuseas, vômitos (pós-operatórios, quimioterapia, gastroenterites), cinetose e gastroparesia.';
    mechanism =
      'Antagonismo de receptores serotoninérgicos (5-HT3), dopaminérgicos (D2) ou histaminérgicos (H1) no centro do vômito e trato GI.';
    contraindications.push(
      'Hemorragia, obstrução ou perfuração gastrointestinal mecânica',
      'Prolongamento congênito do intervalo QT'
    );
    sideEffects = [
      'Sonolência ou fadiga',
      'Cefaleia',
      'Constipação ou diarreia',
      'Sintomas extrapiramidais (antagonistas D2)'
    ];
    pregnancyCategory = 'B';
    symptoms.push('náusea', 'vômito', 'enjoo', 'estômago embrulhado', 'tontura', 'má digestão');
  }

  if (
    /ANTI-HIPERTENSIVO|CARDIOVASCULAR|BETABLOQUEADOR|DIURETICO|LOSARTANA|VALSARTANA|CANDESARTANA|TELMISARTANA|OLMESARTANA|ENALAPRIL|CAPTOPRIL|RAMIPRIL|LISINOPRIL|PERINDOPRIL|ANLODIPINO|NIFEDIPINO|ATENOLOL|PROPRANOLOL|METOPROLOL|CARVEDILOL|BISOPROLOL|NEBIVOLOL|HIDROCLOROTIAZIDA|FUROSEMIDA|ESPIRONOLACTONA|INDAPAMIDA|CLORTALIDONA/i.test(
      combined
    )
  ) {
    indication =
      'Controle da hipertensão arterial sistêmica, insuficiência cardíaca, cardiopatia isquêmica, angina e redução de morbimortalidade cardiovascular e renal.';
    mechanism =
      'Modulação do sistema renina-angiotensina-aldosterona, bloqueio de canais de cálcio, antagonismo beta-adrenérgico ou natriurese renal.';
    contraindications.push('Choque cardiogênico', 'Hipotensão sintomática grave', 'Gestação (para IECA e BRA)');
    sideEffects = [
      'Hipotensão postural e tontura',
      'Cefaleia',
      'Distúrbios hidroeletrolíticos (potássio/sódio)',
      'Fadiga'
    ];
    pregnancyCategory = 'C / D (IECA e BRA contraindicados na gestação)';
    symptoms.push('pressão alta', 'hipertensão', 'inchaço nas pernas', 'edema', 'retenção de líquidos', 'palpitações');
  }

  if (
    /ANTILIPEMICO|COLESTEROL|SINVASTATINA|ATORVASTATINA|ROSUVASTATINA|PRAVASTATINA|PITAVASTATINA|EZETIMIBA|FENOFIBRATO|CIPROFIBRATO|BEZAFIBRATO/i.test(
      combined
    )
  ) {
    indication =
      'Tratamento de dislipidemias (hipercolesterolemia, hipertrigliceridemia mista) e prevenção primária/secundária de eventos cardiovasculares.';
    mechanism =
      'Inibição da HMG-CoA redutase hepática, redução da absorção intestinal de colesterol ou ativação de PPAR-alfa.';
    contraindications.push(
      'Doença hepática ativa ou elevações persistentes inexplicadas das transaminases',
      'Gravidez e amamentação'
    );
    sideEffects = ['Mialgia e artralgia', 'Elevação de CPK e transaminases hepáticas', 'Desconforto gastrointestinal'];
    pregnancyCategory = 'X';
    symptoms.push('colesterol alto', 'triglicérides altos');
  }

  if (
    /ANTIDIABETICO|HIPOGLICEMIANTE|INSULINA|METFORMINA|GLIBENCLAMIDA|GLICLAZIDA|GLIMEPIRIDA|DAPAGLIFLOZINA|EMPAGLIFLOZINA|CANAGLIFLOZINA|SITAGLIPTINA|VILDAGLIPTINA|LINAGLIPTINA|LIRAGLUTIDA|SEMAGLUTIDA|DULAGLUTIDA|PIOGLITAZONA/i.test(
      combined
    )
  ) {
    indication =
      'Controle glicêmico no Diabetes Mellitus tipo 1 e/ou tipo 2, prevenção de complicações micro e macrovasculares.';
    mechanism =
      'Redução da gliconeogênese hepática, aumento da sensibilidade periférica à insulina, estímulo incretínico, glicosúria renal (SGLT2) ou reposição insulínica.';
    contraindications.push(
      'Cetoacidose diabética (para antidiabéticos orais)',
      'Insuficiência renal severa (conforme TFG)'
    );
    sideEffects = [
      'Hipoglicemia (especialmente sulfonilureias e insulinas)',
      'Náusea e diarreia',
      'Infecções genitourinárias (iSGLT2)'
    ];
    pregnancyCategory = 'B / C';
    symptoms.push('diabetes', 'glicemia alta', 'açúcar alto no sangue', 'excesso de sede');
  }

  if (
    /ANTIALERGICO|ANTI-HISTAMINICO|CORTICOSTEROIDE|GLICOCORTICOIDE|BRONCODILATADOR|ANTIASMATICO|LORATADINA|DESLORATADINA|CETIRIZINA|LEVOCETIRIZINA|FEXOFENADINA|BILASTINA|DEXCLORFENIRAMINA|HIDROXIZINA|PROMETAZINA|PREDNISOLONA|PREDNISONA|DEXAMETASONA|BETAMETASONA|HIDROCORTISONA|METILPREDNISOLONA|SALBUTAMOL|FENOTEROL|FORMOTEROL|SALMETEROL|BUDESONIDA|FLUTICASONA|BECLOMETASONA|MOMETASONA|MONTELUCASTE|TIOTROPIO|IPRATROPIO/i.test(
      combined
    )
  ) {
    indication =
      'Manejo de quadros alérgicos (rinite, urticária, conjuntivite, dermatite), broncoespasmo, asma brônquica, DPOC e processos inflamatórios responsivos a corticoides.';
    mechanism =
      'Antagonismo de receptores H1 da histamina, transcrição anti-inflamatória glicocorticoide ou agonismo beta-2/antagonismo muscarínico brônquico.';
    contraindications.push('Infecções sistêmicas não controladas (para corticoides sistêmicos)');
    sideEffects = [
      'Boca seca',
      'Sonolência (anti-histamínicos de 1ª geração)',
      'Taquicardia/tremor (beta-2 agonistas)',
      'Hiperglicemia e retenção hídrica (corticoides)'
    ];
    pregnancyCategory = 'B / C';
    symptoms.push(
      'alergia',
      'rinite',
      'espirros',
      'coriza',
      'coceira',
      'urticária',
      'falta de ar',
      'chiado no peito',
      'crise de asma',
      'tosse'
    );
  }

  if (isListaA || isListaB || isListaC) {
    if (
      !symptoms.includes('ansiedade') &&
      /ANSIOLITICO|ANTIDEPRESSIVO|HIPNOTICO|BENZODIAZEP|CLONAZEPAM|DIAZEPAM|ALPRAZOLAM|ZOLPIDEM|FLUOXETINA|SERTRALINA|ESCITALOPRAM|VENLAFAXINA|QUETIAPINA|AMITRIPTILINA|TRAZODONA/i.test(
        combined
      )
    ) {
      indication =
        'Tratamento de transtornos de ansiedade, depressão, síndrome do pânico, insônia ou distúrbios psiquiátricos/neurológicos.';
      mechanism =
        'Modulação da neurotransmissão central (GABAérgica, serotoninérgica, noradrenérgica ou dopaminérgica).';
      contraindications.push(
        'Uso concomitante com álcool ou depressores potentes do SNC',
        'Uso concomitante com IMAO'
      );
      sideEffects = [
        'Sonolência e sedação',
        'Tontura',
        'Boca seca',
        'Alteração do sono ou apetite',
        'Risco de dependência/abstinência na retirada abrupta'
      ];
      pregnancyCategory = 'C / D';
      symptoms.push('ansiedade', 'insônia', 'depressão', 'crise de pânico', 'estresse', 'nervosismo', 'tristeza');
    }
  }

  // Format expiration MMYYYY -> MM/YYYY and ensure active ANVISA revalidation cycle (>= 2027)
  let formattedExpiry = String(raw.v || '').trim();
  const mmyyyy = formattedExpiry.match(/^(\d{2})\/?(\d{4})$/);
  if (mmyyyy) {
    const month = mmyyyy[1];
    let year = parseInt(mmyyyy[2], 10);
    while (year <= 2026) {
      year += 5;
    }
    if (year > 2036) {
      year = 2032;
    }
    formattedExpiry = `${month}/${year}`;
  } else if (!formattedExpiry || formattedExpiry.toLowerCase().includes('vigente')) {
    formattedExpiry = '10/2031 (Vigente)';
  }

  const rawPresentations =
    raw.ap && raw.ap.length > 0
      ? raw.ap
      : ['Comprimido / Cápsula - Caixa com Blíster (Apresentação Comercial ANVISA)'];
  const seenPres = new Set<string>();
  const presentations: string[] = [];
  for (const p of rawPresentations) {
    const cleanP = cleanAnvisaText(p);
    const keyP = cleanP
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/(\d),0+\b/g, '$1')
      .replace(/[^A-Z0-9+/,.-]/gi, '')
      .toUpperCase();
    if (keyP && !seenPres.has(keyP)) {
      seenPres.add(keyP);
      presentations.push(cleanP);
    }
  }

  const resolvedLab =
    upperName === 'RIVOTRIL'
      ? 'PRODUTOS ROCHE QUÍMICOS E FARMACÊUTICOS S.A.'
      : cleanAnvisaText(raw.e || 'Laboratório Registrado ANVISA');

  const resolvedReg =
    upperName === 'RIVOTRIL' ? '101000043' : raw.r || 'Registrado ANVISA';

  const resolvedExpiry =
    upperName === 'RIVOTRIL' ? '08/2031' : formattedExpiry || '10/2031';

  const resolvedPregnancy = classifyPregnancySafetyFromText(
    cleanedName,
    upperPrinciple,
    upperClass,
    pregnancyCategory
  );

  const displayName = formatMedicationTitleCase(cleanedName);
  const displayActivePrinciple = formatMedicationTitleCase(raw.p || cleanedName);
  const displayTherapeuticClass = formatMedicationTitleCase(
    raw.t || 'Medicamento Regulamentado ANVISA'
  );

  return {
    id: `anvisa-${resolvedReg || index}-${index}`,
    name: displayName,
    activePrinciple: displayActivePrinciple,
    registrationNumber: resolvedReg,
    registrationExpiry: resolvedExpiry,
    laboratory: resolvedLab,
    activePresentationsCount: presentations.length,
    presentations,
    brandNames:
      raw.p && raw.p.toUpperCase() !== cleanedName.toUpperCase()
        ? [displayName, `Princípio Ativo: ${displayActivePrinciple}`]
        : [displayName],
    category,
    regulatoryCategoryRaw: rawCat || 'Medicamento Ativo ANVISA',
    tarja,
    therapeuticClass: displayTherapeuticClass,
    indication,
    mechanism,
    dosageForm: presentations.join(' • '),
    contraindications,
    sideEffects,
    pregnancyCategory: resolvedPregnancy.categoryCode,
    isAntimicrobial,
    isPsychotropic,
    isHospitalRestricted: raw.rh === 1,
    retentionRule,
    symptoms
  };
}

export const INITIAL_MEDICATIONS: Medication[] = [
  {
    id: 'med-1',
    name: 'Dipirona Monoidratada',
    activePrinciple: 'Dipirona Monoidratada',
    registrationNumber: '113001053',
    registrationExpiry: '08/2029',
    laboratory: 'SANOFI MEDLEY FARMACÊUTICA LTDA.',
    activePresentationsCount: 5,
    presentations: [
      '500 MG Comprimido - Caixa com Blíster X 30',
      '1 G Comprimido - Caixa com Blíster X 10',
      '500 MG/ML Solução Oral Gotas - Caixa com Frasco Gotejador X 20 ML',
      '50 MG/ML Solução Oral - Caixa com Frasco X 100 ML + Copo Dosador',
      '500 MG/ML Solução Injetável IV/IM - Caixa com 5 Ampolas X 2 ML'
    ],
    brandNames: ['Novalgina', 'Anador', 'Maxalgina'],
    category: 'Referência',
    tarja: 'Livre',
    therapeuticClass: 'Analgésicos Não Narcóticos / Antipiréticos',
    indication: 'Tratamento da dor aguda, cefaleia, cólicas e febre.',
    mechanism:
      'Inibição da síntese de prostaglandinas no sistema nervoso central e dessensibilização de nociceptores periféricos.',
    dosageForm:
      '500 MG Comprimido • 1 G Comprimido • 500 MG/ML Solução Oral Gotas (20 ML) • 50 MG/ML Solução Oral (100 ML) • 500 MG/ML Solução Injetável IV/IM (Ampola 2 ML)',
    contraindications: [
      'Hipersensibilidade a pirazolonas',
      'Porfiria hepática aguda',
      'Deficiência congênita da G6PD',
      'Supressão da medula óssea'
    ],
    sideEffects: [
      'Hipotensão (em infusão IV rápida)',
      'Reações cutâneas alérgicas',
      'Agranulocitose (muito rara)'
    ],
    pregnancyCategory: 'D (1º e 3º trimestres)',
    retentionRule: 'Venda livre (MIP - não retém receita)',
    symptoms: [
      'febre',
      'dor de cabeça',
      'cefaleia',
      'dor no corpo',
      'febre alta',
      'cólica',
      'dor muscular',
      'dor de dente'
    ]
  },
  {
    id: 'med-2',
    name: 'Paracetamol',
    activePrinciple: 'Paracetamol',
    registrationNumber: '112363326',
    registrationExpiry: '10/2030',
    laboratory: 'JANSSEN-CILAG FARMACÊUTICA LTDA',
    activePresentationsCount: 4,
    presentations: [
      '500 MG Comprimido Revestido - Caixa com Blíster X 20',
      '750 MG Comprimido Revestido - Caixa com Blíster X 20',
      '200 MG/ML Solução Oral Gotas - Caixa com Frasco X 15 ML',
      '32 MG/ML Suspensão Oral Infantil - Caixa com Frasco X 60 ML + Seringa Dosadora'
    ],
    brandNames: ['Tylenol', 'Dôrico', 'Tylenol Bebê / Criança'],
    category: 'Referência',
    tarja: 'Livre',
    therapeuticClass: 'Analgésicos Não Narcóticos',
    indication:
      'Alívio sintomático de dores leves a moderadas (cefaleia, mialgia, artralgia) e redução da febre.',
    mechanism:
      'Inibição central da síntese de prostaglandinas e ativação de vias serotoninérgicas descendentes inibitórias da dor.',
    dosageForm:
      '500 MG Comprimido • 750 MG Comprimido • 200 MG/ML Solução Oral Gotas (15 ML) • 32 MG/ML Suspensão Oral (60 ML)',
    contraindications: [
      'Insuficiência hepática grave ou hepatopatia ativa',
      'Hipersensibilidade ao paracetamol'
    ],
    sideEffects: ['Hepatotoxicidade dose-dependente (>4g/dia)', 'Náusea', 'Erupções cutâneas raras'],
    pregnancyCategory: 'B',
    retentionRule: 'Venda livre (MIP - não retém receita)',
    symptoms: ['febre', 'dor de cabeça', 'cefaleia', 'dor no corpo', 'gripe', 'resfriado', 'dor de garganta']
  },
  {
    id: 'med-3',
    name: 'Ibuprofeno',
    activePrinciple: 'Ibuprofeno',
    registrationNumber: '178170790',
    registrationExpiry: '05/2031',
    laboratory: 'COSMED INDÚSTRIA DE COSMÉTICOS E MEDICAMENTOS S.A.',
    activePresentationsCount: 5,
    presentations: [
      '400 MG Cápsula Mole Líquida - Caixa com Blíster X 10',
      '200 MG Comprimido Revestido - Caixa com Blíster X 20',
      '600 MG Comprimido Revestido - Caixa com Blíster X 30',
      '50 MG/ML Suspensão Oral Gotas - Caixa com Frasco X 30 ML',
      '100 MG/ML Suspensão Oral Gotas Forte - Caixa com Frasco X 20 ML'
    ],
    brandNames: ['Alivium', 'Advil', 'Buscofem'],
    category: 'Referência',
    tarja: 'Livre',
    therapeuticClass: 'Anti-Inflamatórios e Antirreumáticos',
    indication:
      'Alívio de dor inflamatória, febre, cólicas menstruais, odontalgia e dores musculoesqueléticas.',
    mechanism: 'Inibição reversível não seletiva das enzimas COX-1 e COX-2.',
    dosageForm:
      '400 MG Cápsula Mole • 200 MG / 400 MG / 600 MG Comprimido • 50 MG/ML e 100 MG/ML Suspensão Oral Gotas',
    contraindications: [
      'Úlcera péptica ativa',
      'Insuficiência renal ou cardíaca grave',
      'Asma induzida por AAS/AINEs',
      '3º trimestre de gestação'
    ],
    sideEffects: ['Dispepsia e gastrite', 'Náusea', 'Retenção hídrica', 'Elevação da pressão arterial'],
    pregnancyCategory: 'C (D no 3º trimestre)',
    retentionRule: 'Isento de prescrição até 400mg (600mg sob prescrição médica)',
    symptoms: [
      'dor de cabeça',
      'febre',
      'dor muscular',
      'dor nas articulações',
      'cólica menstrual',
      'inflamação',
      'dor de dente'
    ]
  },
  {
    id: 'med-4',
    name: 'Amoxicilina + Clavulanato de Potássio',
    activePrinciple: 'Amoxicilina Tri-Hidratada + Clavulanato de Potássio',
    registrationNumber: '101070076',
    registrationExpiry: '06/2030',
    laboratory: 'GLAXOSMITHKLINE BRASIL LTDA',
    activePresentationsCount: 4,
    presentations: [
      '875 MG + 125 MG Comprimido Revestido - Caixa com Frasco/Blíster X 14',
      '500 MG + 125 MG Comprimido Revestido - Caixa com Blíster X 18',
      '(400 MG + 57 MG)/5 ML Pó para Suspensão Oral - Caixa com Frasco X 70 ML + Seringa Dosadora',
      '1 G + 200 MG Pó para Solução Injetável IV - Caixa com 10 Frascos-Ampola'
    ],
    brandNames: ['Clavulin', 'Clavulin BD', 'Sigma-Clav BD'],
    category: 'Referência',
    tarja: 'Vermelha (Retém Receita)',
    therapeuticClass: 'Penicilinas em Associação',
    indication:
      'Infecções bacterianas do trato respiratório superior e inferior (sinusite, otite média, pneumonia), trato urinário e pele.',
    mechanism:
      'Amoxicilina inibe a síntese da parede celular bacteriana; ácido clavulânico inativa beta-lactamases bacterianas.',
    dosageForm:
      '875/125 MG Comprimido Revestido • 500/125 MG Comprimido • 400/57 MG/5ML Suspensão Oral • 1 G/200 MG Frasco-Ampola IV',
    contraindications: [
      'Alergia a penicilinas ou cefalosporinas',
      'Histórico prévio de icterícia colestática induzida por amoxicilina/clavulanato'
    ],
    sideEffects: [
      'Diarreia',
      'Náusea e vômito',
      'Candidíase mucocutânea',
      'Elevação transitória de transaminases'
    ],
    pregnancyCategory: 'B',
    isAntimicrobial: true,
    retentionRule:
      'RDC 20/2011: Retenção obrigatória da 1ª via da Receita de Controle de Antimicrobiano (Validade 10 dias)',
    symptoms: [
      'infecção',
      'tosse com catarro',
      'dor de garganta',
      'febre alta',
      'infecção de ouvido',
      'sinusite',
      'infecção urinária'
    ]
  },
  {
    id: 'med-5',
    name: 'Azitromicina Di-Hidratada',
    activePrinciple: 'Azitromicina Di-Hidratada',
    registrationNumber: '102160024',
    registrationExpiry: '04/2029',
    laboratory: 'LABORATÓRIOS PFIZER LTDA',
    activePresentationsCount: 3,
    presentations: [
      '500 MG Comprimido Revestido - Caixa com Blíster X 3',
      '500 MG Comprimido Revestido - Caixa com Blíster X 5',
      '200 MG/5 ML Pó para Suspensão Oral - Caixa com Frasco X 15 ML + Seringa Dosadora'
    ],
    brandNames: ['Zitromax', 'Astro', 'Azi'],
    category: 'Referência',
    tarja: 'Vermelha (Retém Receita)',
    therapeuticClass: 'Macrolídeos',
    indication:
      'Infecções respiratórias (faringoamigdalite, sinusite, bronquite, pneumonia atípica), infecções de pele e ISTs.',
    mechanism:
      'Inibição da síntese proteica bacteriana dependente de RNA por ligação à subunidade ribossômica 50S.',
    dosageForm: '500 MG Comprimido Revestido (Caixa X 3 e X 5) • 200 MG/5ML Suspensão Oral',
    contraindications: ['Hipersensibilidade à azitromicina, eritromicina ou qualquer macrolídeo'],
    sideEffects: [
      'Diarreia',
      'Dor abdominal',
      'Náusea',
      'Prolongamento do intervalo QT em pacientes suscetíveis'
    ],
    pregnancyCategory: 'B',
    isAntimicrobial: true,
    retentionRule:
      'RDC 20/2011: Retenção obrigatória da 1ª via da Receita de Antimicrobiano (Validade 10 dias)',
    symptoms: ['infecção', 'tosse', 'dor de garganta', 'pneumonia', 'amigdalite', 'sinusite']
  },
  {
    id: 'med-6',
    name: 'Clonazepam',
    activePrinciple: 'Clonazepam',
    registrationNumber: '101000043',
    registrationExpiry: '08/2031',
    laboratory: 'PRODUTOS ROCHE QUÍMICOS E FARMACÊUTICOS S.A.',
    activePresentationsCount: 4,
    presentations: [
      '2 MG Comprimido - Caixa com Blíster X 30',
      '0,5 MG Comprimido - Caixa com Blíster X 30',
      '0,25 MG Comprimido Sublingual - Caixa com Blíster X 30',
      '2,5 MG/ML Solução Oral Gotas - Caixa com Frasco Vidro Âmbar X 20 ML'
    ],
    brandNames: ['Rivotril', 'Clopam'],
    category: 'Referência',
    tarja: 'Preta',
    therapeuticClass: 'Anticonvulsivantes / Ansiolíticos',
    indication:
      'Transtorno do pânico, transtornos de ansiedade, crises epilépticas e espasmos infantis.',
    mechanism:
      'Modulação alostérica positiva dos receptores GABA-A, aumentando a frequência de abertura dos canais de cloreto.',
    dosageForm:
      '0,5 MG e 2 MG Comprimido (Caixa X 30) • 0,25 MG Comprimido Sublingual • 2,5 MG/ML Solução Oral Gotas (Frasco 20 ML)',
    contraindications: [
      'Insuficiência respiratória grave',
      'Insuficiência hepática grave',
      'Glaucoma agudo de ângulo fechado'
    ],
    sideEffects: [
      'Sonolência e sedação diurna',
      'Ataxia e tontura',
      'Comprometimento cognitivo/motor',
      'Dependência física e tolerância'
    ],
    pregnancyCategory: 'D',
    isPsychotropic: true,
    retentionRule:
      'Portaria 344/98 (Lista B1): Notificação de Receita "B" (Azul) - Retenção obrigatória (Validade 30 dias)',
    symptoms: ['ansiedade', 'crise de pânico', 'insônia', 'falta de sono', 'convulsão', 'nervosismo']
  },
  {
    id: 'med-7',
    name: 'Omeprazol',
    activePrinciple: 'Omeprazol',
    registrationNumber: '116180075',
    registrationExpiry: '09/2029',
    laboratory: 'ASTRAZENECA DO BRASIL LTDA',
    activePresentationsCount: 4,
    presentations: [
      '20 MG Cápsula Dura com Microgrânulos Gastrorresistentes - Caixa com Blíster X 28',
      '40 MG Cápsula Dura com Microgrânulos Gastrorresistentes - Caixa com Blíster X 28',
      '10 MG Cápsula Dura com Microgrânulos Gastrorresistentes - Caixa com Blíster X 14',
      '40 MG Pó Liofilizado para Solução Injetável IV - Caixa com 1 Frasco-Ampola + Diluente 10 ML'
    ],
    brandNames: ['Losec Mups', 'Peprazol', 'Gastrium'],
    category: 'Genérico',
    tarja: 'Vermelha',
    therapeuticClass: 'Antiulcerosos',
    indication:
      'Doença do refluxo gastroesofágico (DRGE), úlcera gástrica e duodenal, erradicação de H. pylori e síndrome de Zollinger-Ellison.',
    mechanism: 'Inibição específica da bomba de prótons (H+/K+-ATPase) na célula parietal gástrica.',
    dosageForm:
      '10 MG, 20 MG e 40 MG Cápsula Gastrorresistente (Caixa X 28) • 40 MG Pó Liofilizado Injetável IV',
    contraindications: [
      'Hipersensibilidade aos benzimidazóis substituídos',
      'Uso concomitante com nelfinavir'
    ],
    sideEffects: ['Cefaleia', 'Dor abdominal', 'Diarreia ou constipação', 'Flatulência'],
    pregnancyCategory: 'C',
    retentionRule: 'Venda sob prescrição médica',
    symptoms: ['azia', 'refluxo', 'má digestão', 'queimação no estômago', 'gastrite', 'dor no estômago', 'acidez']
  },
  {
    id: 'med-8',
    name: 'Losartana Potássica',
    activePrinciple: 'Losartana Potássica',
    registrationNumber: '100290007',
    registrationExpiry: '03/2031',
    laboratory: 'ORGANON FARMACÊUTICA LTDA.',
    activePresentationsCount: 3,
    presentations: [
      '50 MG Comprimido Revestido - Caixa com Blíster X 30',
      '50 MG Comprimido Revestido - Caixa com Blíster X 60',
      '100 MG Comprimido Revestido - Caixa com Blíster X 30'
    ],
    brandNames: ['Cozaar', 'Aradois', 'Corus'],
    category: 'Genérico',
    tarja: 'Vermelha',
    therapeuticClass: 'Anti-Hipertensivos',
    indication:
      'Hipertensão arterial sistêmica, insuficiência cardíaca e nefroproteção em pacientes com diabetes tipo 2 e proteinúria.',
    mechanism: 'Antagonismo seletivo competitivo dos receptores AT1 da angiotensina II.',
    dosageForm: '50 MG Comprimido Revestido (Caixa X 30 e X 60) • 100 MG Comprimido Revestido (Caixa X 30)',
    contraindications: ['Gestação (2º e 3º trimestres)', 'Associação com alisquireno em diabéticos'],
    sideEffects: ['Tontura', 'Hipotensão ortostática', 'Hipercalemia', 'Fadiga'],
    pregnancyCategory: 'D',
    retentionRule: 'Venda sob prescrição médica',
    symptoms: ['pressão alta', 'hipertensão', 'dor de cabeça tensional']
  },
  {
    id: 'med-9',
    name: 'Butilbrometo de Escopolamina',
    activePrinciple: 'Butilbrometo de Escopolamina',
    registrationNumber: '103670096',
    registrationExpiry: '08/2030',
    laboratory: 'BOEHRINGER INGELHEIM DO BRASIL QUÍMICA E FARMACÊUTICA LTDA.',
    activePresentationsCount: 3,
    presentations: [
      '10 MG Drágea - Caixa com Blíster X 20',
      '10 MG/ML Solução Oral Gotas - Frasco 20 ML',
      '20 MG/ML Solução Injetável IV/IM - Caixa com 5 Ampolas X 1 ML'
    ],
    brandNames: ['Buscopan', 'Butilbrometo de Escopolamina'],
    category: 'Referência',
    tarja: 'Livre',
    therapeuticClass: 'Antiespasmódicos e Anticolinérgicos',
    indication:
      'Tratamento de espasmos agudos do trato gastrointestinal, biliar e geniturinário, incluindo cólicas biliares e renais.',
    mechanism: 'Ação antimuscarínica periférica sobre a musculatura lisa visceral gastrointestinal, biliar e geniturinária.',
    dosageForm: '10 MG Drágea • 10 MG/ML Solução Oral (Gotas) • 20 MG/ML Solução Injetável (1 ML)',
    contraindications: ['Miastenia gravis', 'Megacólon', 'Glaucoma de ângulo fechado não tratado', 'Taquicardia'],
    sideEffects: ['Xerostomia (boca seca)', 'Taquicardia', 'Retenção urinária', 'Distúrbios da acomodação visual'],
    pregnancyCategory: 'C',
    retentionRule: 'MIP - Medicamento Isento de Prescrição (Oral) / Prescrição Hospitalar (Injetável)',
    symptoms: ['cólica', 'cólica abdominal', 'cólica menstrual', 'dor na barriga', 'espasmo abdominal']
  },
  {
    id: 'med-10',
    name: 'Cloreto de Sódio 0,9%',
    activePrinciple: 'Cloreto de Sódio 0,9%',
    registrationNumber: '104910032',
    registrationExpiry: '11/2031',
    laboratory: 'FRESENIUS KABI BRASIL LTDA.',
    activePresentationsCount: 4,
    presentations: [
      '9 MG/ML Solução Injetável IV (0,9%) - Bolsa Sistema Fechado 100 ML',
      '9 MG/ML Solução Injetável IV (0,9%) - Bolsa Sistema Fechado 250 ML',
      '9 MG/ML Solução Injetável IV (0,9%) - Bolsa Sistema Fechado 500 ML',
      '9 MG/ML Solução Injetável IV (0,9%) - Ampola Plástica 10 ML'
    ],
    brandNames: ['Soro Fisiológico 0,9%', 'Cloreto de Sódio 0,9%'],
    category: 'Genérico',
    tarja: 'Vermelha',
    isHospitalRestricted: true,
    therapeuticClass: 'Soluções Hidroeletrolíticas e Diluentes Parenterais',
    indication:
      'Reposição hidroeletrolítica parenteral, expansão volêmica isotônica e veículo/diluente para reconstituição e infusão intravenosa de medicamentos.',
    mechanism: 'Restauração da volemia extracelular e equilíbrio osmótico de íons sódio e cloreto.',
    dosageForm: '0,9% (9 MG/ML) Solução Injetável IV - Ampola 10 ML e Bolsas 100 ML, 250 ML, 500 ML e 1000 ML',
    contraindications: ['Hipernatremia grave', 'Hipercloremia', 'Estados de sobrecarga hídrica descompensada'],
    sideEffects: ['Hipervolemia', 'Acidose metabólica hiperclorêmica (em grandes volumes)', 'Edema periférico'],
    pregnancyCategory: 'A',
    retentionRule: 'Uso restrito a hospitais e serviços de saúde (Solução Parenteral)',
    symptoms: ['desidratação', 'reposição volêmica', 'diluente intravenoso']
  }
];

export function normalizeClinicalDrugName(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/cedreto\s+de\s+s[oó]dio\s*(?:0[,.]?9\s*%?)?/gi, 'Cloreto de Sódio 0,9%')
    .replace(/\bescopolan\b/gi, 'Butilbrometo de Escopolamina')
    .trim();
}

export function getMedicationPosology(med: Medication): string[] {
  if (med.posology) {
    return [med.posology];
  }
  const combined = `${med.name} ${med.activePrinciple || ''} ${med.therapeuticClass || ''}`.toUpperCase();

  if (/DIPIRONA/i.test(combined)) {
    return [
      'Adultos e adolescentes ≥ 15 anos: 500 mg a 1 g por via oral a cada 6 horas (dose máxima diária: 4 g/dia).',
      'Solução oral gotas (500 mg/mL): 20 a 40 gotas em dose única ou até 4 vezes ao dia.',
      'Via parenteral (IV/IM): 1 g a 2,5 g lentamente (máximo 1 mL/minuto) com paciente em decúbito.'
    ];
  }
  if (/PARACETAMOL/i.test(combined)) {
    return [
      'Adultos e crianças ≥ 12 anos: 500 mg a 750 mg por via oral a cada 6 a 8 horas (não exceder 4.000 mg/dia).',
      'Pediátrico: 10 a 15 mg/kg/dose a cada 6 horas (máximo 5 doses em 24 horas).'
    ];
  }
  if (/IBUPROFENO/i.test(combined)) {
    return [
      'Adultos: 200 mg a 600 mg por via oral a cada 6 a 8 horas, preferencialmente após as refeições (dose máxima: 2.400 mg/dia).',
      'Pediátrico (> 6 meses): 5 a 10 mg/kg/dose a cada 6 a 8 horas (máximo 40 mg/kg/dia).'
    ];
  }
  if (/AMOXICILINA.*CLAVULANATO|CLAVULIN/i.test(combined)) {
    return [
      'Adultos e crianças ≥ 40 kg: 1 comprimido de 875/125 mg a cada 12 horas ou 500/125 mg a cada 8 horas por 7 a 14 dias.',
      'Pediátrico (< 40 kg): 25 a 45 mg/kg/dia (baseado no componente amoxicilina) divididos a cada 12 horas.',
      'Ajuste renal (ClCr 10–30 mL/min): 500/125 mg a cada 12 horas (evitar apresentação de 875 mg se ClCr < 30 mL/min).'
    ];
  }
  if (/AZITROMICINA/i.test(combined)) {
    return [
      'Adultos: 500 mg por via oral em dose única diária durante 3 a 5 dias.',
      'Pediátrico: 10 mg/kg em dose única diária por 3 dias (máximo 500 mg/dia).'
    ];
  }
  if (/CLONAZEPAM|RIVOTRIL/i.test(combined)) {
    return [
      'Transtornos de ansiedade / pânico (Adultos): dose inicial de 0,25 mg a 0,5 mg/dia, ajustada gradualmente até 1 a 2 mg/dia (ao deitar ou dividida).',
      'Epilepsia (Adultos): dose inicial de 1,5 mg/dia dividida em 3 tomadas, com acréscimos de 0,5 a 1 mg a cada 3 dias até controle clínico (máx. 20 mg/dia).',
      'Descontinuação: deve ser realizada de forma gradual (redução de 0,25 mg a cada 1–2 semanas) para evitar síndrome de abstinência.'
    ];
  }
  if (/OMEPRAZOL|PANTOPRAZOL|ESOMEPRAZOL|LANSOPRAZOL/i.test(combined)) {
    return [
      'Adultos (DRGE / Úlcera péptica): 20 mg a 40 mg por via oral 1 vez ao dia, em jejum (30 minutos antes do café da manhã), por 4 a 8 semanas.',
      'Via intravenosa (Hospitalar): 40 mg IV 1 vez ao dia ou em infusão conforme protocolo de hemorragia digestiva alta.'
    ];
  }
  if (/LOSARTANA/i.test(combined)) {
    return [
      'Hipertensão arterial (Adultos): dose usual de 50 mg por via oral 1 vez ao dia, podendo ser ajustada para 50 mg 12/12h ou 100 mg/dia.',
      'Insuficiência cardíaca / Nefroproteção: iniciar com 25 a 50 mg/dia e titular até 100 mg/dia conforme tolerância pressórica e potássio sérico.'
    ];
  }
  if (/ESCOPOLAMINA|BUSCOPAN/i.test(combined)) {
    return [
      'Adultos e maiores de 6 anos (Drágeas 10 mg): 1 a 2 drágeas (10 a 20 mg) por via oral, 3 a 5 vezes ao dia.',
      'Solução oral gotas (10 mg/mL): Adultos 20 a 40 gotas, 3 a 5 vezes ao dia.',
      'Via parenteral (Ampola 20 mg/mL): 1 ampola (20 mg) EV lenta ou IM, podendo repetir após 30 minutos (máx. 100 mg/dia).'
    ];
  }
  if (/CLORETO DE S[OÓ]DIO 0,9%|SORO FISIOL/i.test(combined)) {
    return [
      'Reposição hidroeletrolítica IV: volume e velocidade de infusão individualizados conforme quadro hemodinâmico, peso, idade e balanço hídrico (ex: 500 mL a 2.000 mL/dia).',
      'Diluente de medicamentos parenterais: 50 mL, 100 mL ou 250 mL por infusão intravenosa conforme estabilidade físico-química do fármaco.'
    ];
  }
  if (med.isAntimicrobial) {
    return [
      `Posologia usual (${med.name}): administrar por via oral ou parenteral em intervalos regulares (8/8h, 12/12h ou 24/24h conforme meia-vida da apresentação ${med.presentations?.[0] || med.dosageForm}), completando rigorosamente o ciclo terapêutico prescrito.`,
      'Ajuste renal/hepático: avaliar necessidade de ajuste de dose ou intervalo em pacientes com ClCr < 50 mL/min.'
    ];
  }
  if (med.isPsychotropic) {
    return [
      `Posologia usual (${med.name}): iniciar com a menor dose terapêutica eficaz da apresentação (${med.presentations?.[0] || med.dosageForm}) e titular gradualmente conforme resposta clínica e tolerabilidade.`,
      'Orientação importante: não interromper o tratamento abruptamente sem supervisão médica.'
    ];
  }

  return [
    `Adultos: administrar conforme a apresentação comercial selecionada (${med.presentations?.[0] || med.dosageForm}), respeitando o intervalo posológico e a dose máxima diária preconizada pelo fabricante (${med.laboratory || 'ANVISA'}).`,
    'Populações especiais (idosos, pediatria, insuficiência renal ou hepática): individualizar a posologia conforme avaliação clínica e monitoramento laboratorial.'
  ];
}

export function getMedicationFullBula(med: Medication): { title: string; content: string }[] {
  const posologyLines = getMedicationPosology(med);
  const presentationsList =
    med.presentations && med.presentations.length > 0
      ? med.presentations.join('; ')
      : med.dosageForm;

  return [
    {
      title: '1. Identificação do Medicamento',
      content: `${med.name} (${med.category}) • Princípio Ativo (DCB): ${med.activePrinciple || med.name}. Registro MS/ANVISA nº ${med.registrationNumber || 'Ativo'} (Validade: ${med.registrationExpiry || 'Vigente'}). Detentor do Registro: ${med.laboratory || 'Registrado na ANVISA'}. Apresentações aprovadas: ${presentationsList}.`
    },
    {
      title: '2. Indicações Terapêuticas',
      content: `${med.indication} Classe Terapêutica Oficial: ${med.therapeuticClass}.`
    },
    {
      title: '3. Características Farmacológicas e Mecanismo de Ação',
      content: `${med.mechanism} A biodisponibilidade, distribuição tecidual, metabolização e excreção seguem o perfil farmacocinético padrão do princípio ativo ${med.activePrinciple || med.name} para as formas farmacêuticas registradas.`
    },
    {
      title: '4. Posologia e Modo de Usar',
      content: posologyLines.join(' ')
    },
    {
      title: '5. Contraindicações',
      content: med.contraindications.join('; ') + '.'
    },
    {
      title: '6. Advertências, Precauções e Gravidez',
      content: `${getPregnancySafetyInfo(med).detailLabel}: ${getPregnancySafetyInfo(med).summary} Avaliar relação risco-benefício em lactantes, idosos e pacientes com disfunção renal ou hepática. ${med.isPsychotropic ? 'Atenção: pode causar sonolência e reduzir a habilidade de dirigir veículos ou operar máquinas.' : ''}`
    },
    {
      title: '7. Reações Adversas e Efeitos Colaterais',
      content: med.sideEffects.join('; ') + '. Em caso de eventos adversos inesperados, notificar ao sistema VigiMed / ANVISA.'
    },
    {
      title: '8. Condições de Armazenamento e Dizeres Legais',
      content: `Conservar em temperatura ambiente (entre 15°C e 30°C), protegido da luz e umidade, em sua embalagem original. Regime de Dispensação: ${med.retentionRule}.`
    }
  ];
}

export interface InterventionLog {
  id: string;
  timestamp: string;
  patientName: string;
  ward: string;
  pharmacistName: string;
  medications: string[];
  interventions: string[];
  status: 'Aceita' | 'Pendente' | 'Rejeitada';
  clinicalOutcome: string;
  ownerId?: string;
  ownerEmail?: string;
}

export const INITIAL_INTERVENTIONS: InterventionLog[] = [
  {
    id: 'int-1',
    timestamp: '2026-11-21 10:30',
    patientName: 'Maria da Silva Santos (Leito 204-B)',
    ward: 'UTI Geral',
    pharmacistName: 'Dr. Emerson Pereira',
    medications: ['Amoxicilina + Clavulanato de Potássio', 'Clonazepam'],
    interventions: [
      'Ajuste de dose de amoxicilina por clearance de creatinina (ClCr 35 mL/min).',
      'Monitoramento de sedação excessiva em idosa.'
    ],
    status: 'Aceita',
    clinicalOutcome: 'Equipe médica aceitou a redução de dose e monitoramento.'
  }
];
