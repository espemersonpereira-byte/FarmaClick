import { Medication, getPregnancySafetyInfo } from './medications';

export interface PatientProblemShortcut {
  id: string;
  label: string;
  description: string;
  keywords: string[];
  accentBg: string;
  accentText: string;
}

export const PATIENT_PROBLEM_SHORTCUTS: PatientProblemShortcut[] = [
  {
    id: 'pressao',
    label: 'Pressão',
    description: 'Controle da pressão arterial',
    keywords: ['losartana', 'enalapril', 'anlodipino', 'hidroclorotiazida', 'atenolol', 'captopril', 'valsartana', 'hipertens', 'anti-hipertens', 'pressão'],
    accentBg: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200/80 dark:border-rose-900',
    accentText: 'text-rose-700 dark:text-rose-300',
  },
  {
    id: 'diabetes',
    label: 'Diabetes',
    description: 'Controle do açúcar no sangue',
    keywords: ['metformina', 'glifage', 'insulina', 'glibenclamida', 'gliclazida', 'dapagliflozina', 'empagliflozina', 'semaglutida', 'diabetes', 'glicemia', 'hipoglicemiante'],
    accentBg: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200/80 dark:border-sky-900',
    accentText: 'text-sky-700 dark:text-sky-300',
  },
  {
    id: 'coracao',
    label: 'Coração',
    description: 'Circulação e ritmo cardíaco',
    keywords: ['aas', 'aspirina', 'clopidogrel', 'amiodarona', 'carvedilol', 'bisoprolol', 'espironolactona', 'furosemida', 'digoxina', 'cardio', 'coração', 'anticoagulante', 'rivaroxabana', 'apixabana'],
    accentBg: 'bg-red-50 dark:bg-red-950/50 border-red-200/80 dark:border-red-900',
    accentText: 'text-red-700 dark:text-red-300',
  },
  {
    id: 'dor',
    label: 'Dor',
    description: 'Dores no corpo, cabeça e febre',
    keywords: ['dipirona', 'paracetamol', 'ibuprofeno', 'diclofenaco', 'nimesulida', 'dorflex', 'neosaldina', 'analgesic', 'anti-inflam', 'dor', 'febre', 'enxaqueca'],
    accentBg: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/80 dark:border-amber-900',
    accentText: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'colesterol',
    label: 'Colesterol',
    description: 'Gorduras no sangue',
    keywords: ['sinvastatina', 'atorvastatina', 'rosuvastatina', 'ezetimiba', 'fenofibrato', 'ciprofibrato', 'colesterol', 'antilipemic', 'hipolipemiante', 'triglicer'],
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/80 dark:border-emerald-900',
    accentText: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'ansiedade',
    label: 'Ansiedade',
    description: 'Calmantes, humor e sono',
    keywords: ['sertralina', 'escitalopram', 'fluoxetina', 'clonazepam', 'rivotril', 'alprazolam', 'zolpidem', 'diazepam', 'ansiolit', 'antidepress', 'ansiedade', 'insonia'],
    accentBg: 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-200/80 dark:border-indigo-900',
    accentText: 'text-indigo-700 dark:text-indigo-300',
  },
  {
    id: 'estomago',
    label: 'Estômago',
    description: 'Azia, refluxo, gastrite e enjoo',
    keywords: ['omeprazol', 'pantoprazol', 'esomeprazol', 'domperidona', 'ondansetrona', 'simeticona', 'luftal', 'metoclopramida', 'azia', 'refluxo', 'gastrite', 'estomago', 'antiacido', 'antiulcer'],
    accentBg: 'bg-teal-50 dark:bg-teal-950/50 border-teal-200/80 dark:border-teal-900',
    accentText: 'text-teal-700 dark:text-teal-300',
  },
];

export interface PatientClassCategory {
  id: string;
  label: string;
  keywords: string[];
}

export const PATIENT_CLASS_CATEGORIES: PatientClassCategory[] = [
  { id: 'todos', label: 'Todos', keywords: [] },
  {
    id: 'pressao_coracao',
    label: 'Pressão e Coração',
    keywords: ['losartana', 'enalapril', 'anlodipino', 'atenolol', 'captopril', 'valsartana', 'hidroclorotiazida', 'furosemida', 'espironolactona', 'carvedilol', 'amiodarona', 'hipertens', 'cardio', 'diuretico', 'anticoagulante'],
  },
  {
    id: 'diabetes',
    label: 'Diabetes',
    keywords: ['metformina', 'insulina', 'glibenclamida', 'gliclazida', 'dapagliflozina', 'empagliflozina', 'semaglutida', 'diabetes', 'hipoglicemiante'],
  },
  {
    id: 'dor_febre',
    label: 'Dor e Febre',
    keywords: ['dipirona', 'paracetamol', 'ibuprofeno', 'diclofenaco', 'nimesulida', 'cetoprofeno', 'naproxeno', 'dorflex', 'analgesic', 'anti-inflam', 'antitermic', 'dor'],
  },
  {
    id: 'estomago',
    label: 'Estômago',
    keywords: ['omeprazol', 'pantoprazol', 'esomeprazol', 'domperidona', 'simeticona', 'ondansetrona', 'metoclopramida', 'antiulcer', 'antiacido', 'gastrite', 'refluxo'],
  },
  {
    id: 'colesterol',
    label: 'Colesterol',
    keywords: ['sinvastatina', 'atorvastatina', 'rosuvastatina', 'ezetimiba', 'fenofibrato', 'antilipemic', 'colesterol', 'hipolipemiante'],
  },
  {
    id: 'ansiedade_sono',
    label: 'Ansiedade e Sono',
    keywords: ['sertralina', 'escitalopram', 'fluoxetina', 'clonazepam', 'alprazolam', 'diazepam', 'zolpidem', 'ansiolit', 'antidepress', 'sedativo'],
  },
  {
    id: 'infeccoes',
    label: 'Infecções',
    keywords: ['amoxicilina', 'azitromicina', 'cefalexina', 'ciprofloxacino', 'levofloxacino', 'metronidazol', 'antibiot', 'antimicrob', 'antifungic', 'antiviral'],
  },
  {
    id: 'alergia_respiracao',
    label: 'Alergia e Respiração',
    keywords: ['loratadina', 'cetirizina', 'desloratadina', 'dexclorfeniramina', 'salbutamol', 'budesonida', 'prednisona', 'antialerg', 'anti-histam', 'broncodilat'],
  },
];

export function matchesPatientKeywords(med: Medication, keywords: string[]): boolean {
  if (!keywords || keywords.length === 0) return true;
  const hay = normalizeText(
    `${med.name} ${med.activePrinciple || ''} ${med.therapeuticClass} ${med.indication} ${(med.symptoms || []).join(' ')}`
  );
  return keywords.some((kw) => hay.includes(normalizeText(kw)));
}

function normalizeText(value: string): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Strips any accidental numeric dosage strings (e.g. "500mg", "10 mL", "12/12h", "2 comprimidos")
 * so Public Mode NEVER displays dose or posology instructions.
 */
function stripAnyDoseText(text: string): string {
  return String(text || '')
    .replace(/\b\d+(?:[.,]\d+)?\s*(?:mg|mcg|g|kg|ml|mL|UI|ui|gotas?|comprimidos?|cápsulas?|capsulas?|doses?)\b/gi, '')
    .replace(/\b(?:de\s*)?\d+\s*(?:em|\/)\s*\d+\s*h(?:oras?)?\b/gi, 'nos horários combinados com o médico')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export interface PatientCareItem {
  group: 'Grávidas e lactantes' | 'Idosos' | 'Pressão alta' | 'Diabetes' | 'Rins' | 'Fígado';
  status: 'ok' | 'cuidado' | 'risco';
  summary: string;
}

export interface PatientMedicationGuide {
  paraQueServe: string;
  comoTomar: {
    resumo: string;
    alimento: string;
    horario: string;
    dicas: string[];
  };
  oQueEvitar: {
    medicamentos: string;
    alcool: string;
    alimentos: string;
  };
  quemDeveTerCuidado: PatientCareItem[];
  efeitosComuns: string[];
  quandoProcurarAjuda: string[];
  fonteBula: string;
}

export function getPatientMedicationGuide(med: Medication): PatientMedicationGuide {
  const hay = normalizeText(`${med.name} ${med.activePrinciple || ''} ${med.therapeuticClass} ${med.indication}`);
  const preg = getPregnancySafetyInfo(med);

  // Defaults (safe, clear, plain language, zero doses)
  let paraQueServe = stripAnyDoseText(med.indication) ||
    'Este medicamento ajuda no tratamento ou alívio dos sintomas indicados pelo seu médico ou descritos na bula oficial.';

  let alimento = 'Pode ser tomado com um copo de água, seguindo a orientação da bula ou do seu médico.';
  let horario = 'Tome sempre nos mesmos horários todos os dias para manter o efeito regular.';
  let resumo = 'Siga exatamente o horário e o tempo de tratamento orientados na receita ou na bula. Não aumente nem interrompa o uso por conta própria.';
  let dicas = [
    'Engula o comprimido ou cápsula inteiro com água, sem partir ou mastigar, salvo orientação na bula.',
    'Mantenha o medicamento na embalagem original, longe de calor e umidade (evite guardar no banheiro).',
    'Em caso de esquecimento, não tome duas vezes juntas para compensar — consulte a bula ou o farmacêutico.',
  ];

  let evitarMeds = 'Avise sempre ao médico e ao farmacêutico todos os remédios, vitaminas e chás que você já usa, para evitar combinações que atrapalhem o efeito.';
  let evitarAlcool = 'Evite bebidas alcoólicas durante o tratamento, pois o álcool pode aumentar efeitos colaterais ou diminuir o resultado do remédio.';
  let evitarAlimentos = 'Mantenha uma alimentação equilibrada e consulte a bula caso note desconforto no estômago.';

  let efeitosComuns: string[] = [
    'Desconforto leve no estômago ou náusea passageira.',
    'Dor de cabeça leve ou cansaço nos primeiros dias de uso.',
    'Tontura leve ao levantar rápido.',
  ];

  let quandoProcurarAjuda: string[] = [
    'Inchaço no rosto, lábios, língua ou garganta, ou falta de ar (sinais de alergia grave).',
    'Manchas vermelhas espalhadas pela pele, coceira intensa ou bolhas.',
    'Tontura forte, desmaio, dor no peito ou piora importante dos sintomas.',
  ];

  let cuidadoIdoso: PatientCareItem = {
    group: 'Idosos',
    status: 'cuidado',
    summary: 'Pessoas mais velhas podem ser mais sensíveis a tontura, sonolência ou alterações na pressão. Faça acompanhamento regular.',
  };
  let cuidadoPressao: PatientCareItem = {
    group: 'Pressão alta',
    status: 'ok',
    summary: 'Em geral não costuma interferir diretamente, mas mantenha a pressão acompanhada se usar outros remédios contínuos.',
  };
  let cuidadoDiabetes: PatientCareItem = {
    group: 'Diabetes',
    status: 'ok',
    summary: 'Confira se versões líquidas ou xaropes contêm açúcar; no mais, siga o controle habitual da glicemia.',
  };
  let cuidadoRins: PatientCareItem = {
    group: 'Rins',
    status: 'cuidado',
    summary: 'Quem tem problema nos rins deve sempre confirmar com o médico se este medicamento é adequado.',
  };
  let cuidadoFigado: PatientCareItem = {
    group: 'Fígado',
    status: 'cuidado',
    summary: 'Quem tem alteração no fígado deve informar ao médico antes de iniciar o uso.',
  };

  // Specific patient-friendly profiles by class / active ingredient
  if (/omeprazol|pantoprazol|esomeprazol|lansoprazol|rabeprazol/.test(hay)) {
    paraQueServe = 'Reduz a acidez do estômago, ajudando a aliviar azia, queimação, refluxo e proteger a mucosa em casos de gastrite ou úlcera.';
    alimento = 'Em jejum, antes da primeira refeição (geralmente pela manhã), com um copo de água.';
    horario = 'Pela manhã, antes do café da manhã, conforme orientação da bula.';
    dicas = [
      'Engula a cápsula ou comprimido inteiro, sem abrir, mastigar ou triturar.',
      'Evite deitar logo após comer e reduza café, frituras e refrigerantes para ajudar no alívio.',
      'Não use por tempo prolongado sem acompanhamento médico.',
    ];
    evitarMeds = 'Pode alterar a absorção de alguns remédios para o coração (como clopidogrel), antifúngicos e suplementos de ferro ou cálcio.';
    evitarAlcool = 'O álcool irrita o estômago e piora a azia e a gastrite; evite durante o tratamento.';
    evitarAlimentos = 'Evite alimentos muito gordurosos, picantes, café em excesso e bebidas ácidas que pioram o refluxo.';
    efeitosComuns = ['Dor de cabeça leve.', 'Enjoo leve, gases ou prisão de ventre.', 'Desconforto abdominal passageiro.'];
    cuidadoFigado = { group: 'Fígado', status: 'cuidado', summary: 'Se tiver doença no fígado, informe ao médico para avaliar o uso contínuo.' };
  } else if (/losartana|enalapril|captopril|valsartana|anlodipino|atenolol|hidroclorotiazida|anti-hipertens/.test(hay)) {
    paraQueServe = 'Ajuda a manter a pressão arterial controlada e protege o coração, os vasos sanguíneos e os rins no dia a dia.';
    alimento = 'Pode ser tomado com ou sem alimentos, com um copo de água.';
    horario = /hidroclorotiazida|furosemida|diuret/.test(hay)
      ? 'Preferencialmente pela manhã, para evitar levantar várias vezes à noite para urinar.'
      : 'Todos os dias no mesmo horário (geralmente pela manhã), mesmo quando estiver se sentindo bem.';
    resumo = 'Remédios de pressão funcionam melhor quando tomados todos os dias sem falhar. Nunca pare de tomar sem falar com o médico.';
    dicas = [
      'Levante-se devagar da cama ou da cadeira nos primeiros dias para evitar tontura.',
      'Acompanhe sua pressão periodicamente e anote os valores para mostrar na consulta.',
      'Reduzir o sal na comida potencializa o efeito do tratamento.',
    ];
    evitarMeds = 'Anti-inflamatórios comuns (como ibuprofeno, diclofenaco e nimesulida) podem cortar o efeito do remédio de pressão e sobrecarregar os rins. Evite suplementos de potássio sem orientação.';
    evitarAlcool = 'Bebidas alcoólicas podem baixar demais a pressão e causar tontura ou desmaio.';
    evitarAlimentos = 'Evite excesso de sal e embutidos. Em alguns remédios de pressão (como losartana ou enalapril), evite exagerar em substitutos de sal ricos em potássio.';
    efeitosComuns = ['Tontura leve ao levantar.', 'Cansaço ou dor de cabeça leve.', 'Tosse seca (mais comum em remédios da família do enalapril/captopril).'];
    quandoProcurarAjuda = [
      'Tontura forte, visão escurecida ou desmaio.',
      'Inchaço repentino nos lábios, rosto, língua ou pernas.',
      'Falta de ar, dor no peito ou diminuição importante da urina.',
    ];
    cuidadoPressao = { group: 'Pressão alta', status: 'ok', summary: 'É indicado justamente para o controle da pressão. Continue medindo e não suspenda por conta própria.' };
    cuidadoRins = { group: 'Rins', status: 'risco', summary: 'Acompanhamento dos exames dos rins e potássio é importante — siga a rotina pedida pelo seu médico.' };
  } else if (/metformina|glifage|gliclazida|glibenclamida|dapagliflozina|empagliflozina|insulina|diabetes/.test(hay)) {
    paraQueServe = 'Ajuda a manter o açúcar no sangue (glicemia) em níveis equilibrados no cuidado com o diabetes.';
    alimento = /metformina|glifage/.test(hay)
      ? 'Tome junto ou logo após as refeições para proteger o estômago e diminuir enjoo ou diarreia.'
      : 'Siga a orientação da bula em relação às refeições e nunca pule refeições para evitar queda de açúcar no sangue.';
    horario = 'Mantenha uma rotina fixa todos os dias, junto com os horários das refeições.';
    evitarMeds = 'Corticoides e alguns descongestionantes podem elevar a glicemia; alguns antibióticos podem alterá-la. Avise sempre ao médico.';
    evitarAlcool = 'Evite álcool, especialmente em jejum, pois pode causar queda perigosa de açúcar no sangue (hipoglicemia) ou mal-estar intenso.';
    evitarAlimentos = 'Prefira refeições regulares com fibras e evite longos períodos sem comer ou excesso de açúcares simples.';
    efeitosComuns = ['Enjoo leve, gases ou soltura do intestino no início (muito comum com metformina).', 'Gosto metálico na boca.', 'Sinais de queda de açúcar (suor frio, tremor, fome súbita) em alguns tratamentos.'];
    quandoProcurarAjuda = [
      'Tremor forte, suor frio, confusão mental ou sensação de desmaio (sinais de hipoglicemia).',
      'Falta de ar, dor muscular intensa, sonolência fora do comum ou vômitos persistentes.',
    ];
    cuidadoDiabetes = { group: 'Diabetes', status: 'ok', summary: 'Indicado para controle do diabetes. Mantenha os exames e a monitorização da glicemia em dia.' };
    cuidadoRins = { group: 'Rins', status: 'risco', summary: 'Quem tem alteração renal precisa de avaliação médica periódica para confirmar a segurança do tratamento.' };
  } else if (/sinvastatina|atorvastatina|rosuvastatina|colesterol|antilipemic/.test(hay)) {
    paraQueServe = 'Ajuda a reduzir o colesterol ruim (LDL) e proteger as artérias do coração contra entupimentos ao longo do tempo.';
    alimento = 'Pode ser tomado com ou sem alimentos, com água.';
    horario = /sinvastatina/.test(hay)
      ? 'Preferencialmente à noite, quando o corpo produz mais colesterol.'
      : 'Pode ser tomado em qualquer horário do dia, mantendo sempre o mesmo horário.';
    evitarMeds = 'Alguns antibióticos (como claritromicina), antifúngicos e outros remédios de colesterol podem aumentar o risco de dores musculares.';
    evitarAlcool = 'Evite consumo frequente ou excessivo de álcool para proteger o fígado.';
    evitarAlimentos = 'Evite suco de toranja (grapefruit) em grande quantidade e prefira alimentação com menos gorduras saturadas.';
    efeitosComuns = ['Dores musculares leves ou cansaço.', 'Desconforto abdominal leve ou gases.', 'Dor de cabeça leve.'];
    quandoProcurarAjuda = [
      'Dor muscular forte, fraqueza inexplicada ou câimbras persistentes.',
      'Urina escura (cor de chá) ou pele e olhos amarelados.',
    ];
    cuidadoFigado = { group: 'Fígado', status: 'risco', summary: 'Exige cuidado e acompanhamento médico em quem tem doença no fígado.' };
  } else if (/dipirona|paracetamol|ibuprofeno|diclofenaco|nimesulida|cetoprofeno|naproxeno|dorflex|analgesic|anti-inflam/.test(hay)) {
    const isNsai = /ibuprofeno|diclofenaco|nimesulida|cetoprofeno|naproxeno|meloxicam|anti-inflam/.test(hay);
    paraQueServe = isNsai
      ? 'Ajuda a aliviar dores, inchaço e inflamação (como dores musculares, articulares ou de garganta) e baixar a febre.'
      : 'Ajuda a aliviar dores comuns (cabeça, corpo, garganta) e reduzir a febre.';
    alimento = isNsai
      ? 'Tome sempre após se alimentar (com comida ou leite), para diminuir irritação no estômago.'
      : 'Pode ser tomado com ou sem alimentos, acompanhado de água.';
    horario = 'Utilize apenas quando houver necessidade ou pelo período curto orientado, sem ultrapassar os limites da bula.';
    evitarMeds = isNsai
      ? 'Evite juntar com outros anti-inflamatórios, anticoagulantes ou remédios de pressão sem orientação — pode irritar o estômago e prejudicar os rins.'
      : 'Cuidado com antigripais combinados: muitos já têm paracetamol ou dipirona na fórmula, causando uso duplicado sem perceber.';
    evitarAlcool = 'Evite álcool, principalmente com paracetamol (sobrecarrega o fígado) e anti-inflamatórios (aumenta risco de gastrite e sangramento no estômago).';
    evitarAlimentos = isNsai
      ? 'Evite tomar de estômago vazio e evite café ou comidas muito ácidas se tiver sensibilidade gástrica.'
      : 'Não há restrição alimentar importante; mantenha boa hidratação.';
    efeitosComuns = isNsai
      ? ['Queimação ou dor de estômago.', 'Enjoo leve.', 'Retenção leve de líquido.']
      : ['Sonolência leve ou queda leve da pressão em pessoas sensíveis.', 'Enjoo leve (incomum).'];
    quandoProcurarAjuda = [
      'Dor forte no estômago, vômito com sangue ou fezes muito escuras.',
      'Manchas na pele, inchaço nos olhos/lábios ou falta de ar.',
      'Febre alta persistente ou dor que não melhora após alguns dias.',
    ];
    if (isNsai) {
      cuidadoPressao = { group: 'Pressão alta', status: 'risco', summary: 'Anti-inflamatórios podem elevar a pressão e diminuir o efeito dos remédios de pressão. Evite usar sem orientação.' };
      cuidadoRins = { group: 'Rins', status: 'risco', summary: 'Podem sobrecarregar os rins, especialmente em idosos, desidratados ou quem já tem doença renal.' };
      cuidadoIdoso = { group: 'Idosos', status: 'risco', summary: 'Maior risco de irritação no estômago, aumento da pressão e impacto nos rins. Prefira orientação médica.' };
    } else if (/paracetamol/.test(hay)) {
      cuidadoFigado = { group: 'Fígado', status: 'risco', summary: 'O paracetamol exige atenção especial em pessoas com problemas no fígado; nunca exceda a orientação da bula.' };
    }
  } else if (/amoxicilina|azitromicina|cefalexina|ciprofloxacino|levofloxacino|antibiot|antimicrob/.test(hay)) {
    paraQueServe = 'Combate infecções causadas por bactérias (como infecções de garganta, ouvido, pulmão, pele ou urina), sempre com receita médica.';
    alimento = /amoxicilina.*clavulan|clavulin/.test(hay)
      ? 'Tome no início de uma refeição para reduzir dor de estômago e diarreia.'
      : 'Consulte a bula: a maioria pode ser tomada com água junto ou fora das refeições.';
    horario = 'Respeite rigorosamente os horários e complete todos os dias do tratamento, mesmo que os sintomas melhorem antes.';
    resumo = 'Nunca interrompa o antibiótico antes do prazo combinado com o médico, para evitar que a infecção volte mais resistente.';
    evitarMeds = 'Alguns antiácidos, cálcio e ferro podem diminuir a absorção de certos antibióticos (como ciprofloxacino). Avise se usa anticoagulantes ou anticoncepcionais.';
    evitarAlcool = 'Evite bebidas alcoólicas durante todo o tratamento — além de atrapalhar a recuperação, alguns antibióticos causam reação forte com álcool.';
    evitarAlimentos = /ciprofloxacino|levofloxacino|doxiciclina|tetraciclina/.test(hay)
      ? 'Evite tomar junto com leite, iogurte ou queijos, pois o cálcio reduz a absorção do medicamento.'
      : 'Mantenha boa hidratação (beba bastante água) durante todo o tratamento.';
    efeitosComuns = ['Diarreia leve ou fezes amolecidas.', 'Enjoo ou desconforto abdominal.', 'Alteração temporária do paladar ou candidíase em algumas pessoas.'];
    quandoProcurarAjuda = [
      'Placas vermelhas pelo corpo, coceira forte, inchaço no rosto ou falta de ar.',
      'Diarreia intensa, líquida ou com cólicas fortes (mesmo dias após terminar o remédio).',
      'Piora da febre ou ausência de melhora após os primeiros dias.',
    ];
  } else if (/clonazepam|rivotril|alprazolam|diazepam|zolpidem|sertralina|escitalopram|fluoxetina|ansiolit|antidepress/.test(hay)) {
    const isCalmante = /clonazepam|rivotril|alprazolam|diazepam|zolpidem|lorazepam|bromazepam/.test(hay);
    paraQueServe = isCalmante
      ? 'Ajuda a acalmar crises de ansiedade, tensão intensa ou dificuldade para dormir, sempre sob acompanhamento médico.'
      : 'Ajuda a equilibrar substâncias ligadas ao humor e à ansiedade, melhorando sintomas emocionais de forma gradual.';
    alimento = 'Pode ser tomado com ou sem alimentos, com um copo de água.';
    horario = isCalmante
      ? 'Geralmente à noite ou no horário definido pelo médico, pois pode causar sono.'
      : 'Tome todos os dias no mesmo horário (manhã ou noite, conforme a orientação médica). Os benefícios aparecem gradualmente ao longo das semanas.';
    resumo = 'Nunca pare este medicamento de uma vez por conta própria, pois a interrupção brusca pode causar mal-estar e retorno dos sintomas.';
    evitarMeds = 'Evite combinar com outros remédios que dão sono (como antialérgicos antigos, relaxantes musculares ou analgésicos fortes) sem aval médico.';
    evitarAlcool = 'NÃO misture com bebidas alcoólicas: a combinação aumenta muito a sonolência, tontura e risco de acidentes.';
    evitarAlimentos = 'Reduza cafeína em excesso (café, energéticos) se estiver tratando ansiedade ou insônia.';
    efeitosComuns = ['Sonolência ou cansaço.', 'Boca seca ou tontura leve.', 'Alteração leve do apetite ou do sono nos primeiros dias.'];
    quandoProcurarAjuda = [
      'Sonolência extrema, confusão mental, dificuldade para respirar ou quedas.',
      'Agitação intensa, palpitações ou piora importante do humor.',
    ];
    cuidadoIdoso = { group: 'Idosos', status: 'risco', summary: 'Pode aumentar o risco de sonolência, tontura e quedas. Requer acompanhamento médico próximo.' };
  }

  // Pregnancy care item strictly aligned with our validated getPregnancySafetyInfo engine
  const pregCare: PatientCareItem = {
    group: 'Grávidas e lactantes',
    status: preg.level === 'safe' ? 'ok' : preg.level === 'caution' ? 'cuidado' : 'risco',
    summary:
      preg.level === 'safe'
        ? 'Geralmente considerado opção compatível na gravidez quando indicado pelo médico. Confirme sempre com seu obstetra.'
        : preg.level === 'caution'
          ? 'Uso exige cautela na gravidez e amamentação. Não utilize sem conversar antes com seu médico.'
          : 'Atenção: este medicamento apresenta risco na gravidez e costuma ser contraindicado. Não use sem avaliação médica imediata.',
  };

  return {
    paraQueServe,
    comoTomar: {
      resumo,
      alimento,
      horario,
      dicas,
    },
    oQueEvitar: {
      medicamentos: evitarMeds,
      alcool: evitarAlcool,
      alimentos: evitarAlimentos,
    },
    quemDeveTerCuidado: [
      pregCare,
      cuidadoIdoso,
      cuidadoPressao,
      cuidadoDiabetes,
      cuidadoRins,
      cuidadoFigado,
    ],
    efeitosComuns,
    quandoProcurarAjuda,
    fonteBula: `Base informativa inspirada na bula oficial ANVISA (${med.laboratory || 'Laboratório registrado'}). Conteúdo educativo — não substitui consulta médica ou farmacêutica.`,
  };
}

export interface SimplePatientInteractionResult {
  level: 'pode' | 'cuidado' | 'evite';
  badgeLabel: 'Pode' | 'Cuidado' | 'Evite';
  headline: string;
  explanation: string;
  practicalTip: string;
}

interface InteractionRule {
  groupA: RegExp;
  groupB: RegExp;
  level: 'cuidado' | 'evite';
  headline: string;
  explanation: string;
  practicalTip: string;
}

const PATIENT_INTERACTION_RULES: InteractionRule[] = [
  {
    groupA: /ibuprofeno|diclofenaco|nimesulida|cetoprofeno|naproxeno|meloxicam|aas|aspirina/,
    groupB: /varfarina|marevan|rivaroxabana|xarelto|apixabana|eliquis|dabigatrana|clopidogrel|enoxaparina/,
    level: 'evite',
    headline: 'Evite misturar sem orientação médica',
    explanation: 'Essa combinação aumenta bastante o risco de sangramentos no estômago e no corpo.',
    practicalTip: 'Converse com seu médico ou farmacêutico antes de tomar qualquer remédio para dor ou inflamação.',
  },
  {
    groupA: /clonazepam|rivotril|diazepam|alprazolam|lorazepam|bromazepam|zolpidem/,
    groupB: /tramadol|codeina|morfina|oxicodona|metadona|clonazepam|rivotril|diazepam|alprazolam|zolpidem|carisoprodol|ciclobenzaprina/,
    level: 'evite',
    headline: 'Evite combinar dois remédios que dão sono forte',
    explanation: 'Juntar esses medicamentos pode causar sonolência excessiva, tontura forte, confusão e risco de quedas ou falta de ar.',
    practicalTip: 'Não use juntos sem avaliação direta do seu médico.',
  },
  {
    groupA: /losartana|valsartana|enalapril|captopril|ramipril|lisinopril/,
    groupB: /espironolactona|cloreto de potassio/,
    level: 'evite',
    headline: 'Atenção: risco de aumentar demais o potássio no sangue',
    explanation: 'Esses dois remédios juntos podem acumular potássio no organismo, o que pode alterar o ritmo do coração.',
    practicalTip: 'Só devem ser usados juntos com acompanhamento médico próximo e exames de sangue regulares.',
  },
  {
    groupA: /sildenafila|tadalafila|vardenafila/,
    groupB: /isossorbida|nitroglicerina|monocordil|sustrate/,
    level: 'evite',
    headline: 'Combinação proibida: risco de queda grave de pressão',
    explanation: 'Misturar esses medicamentos pode derrubar a pressão de forma perigosa e causar desmaio.',
    practicalTip: 'Nunca utilize esses dois remédios juntos.',
  },
  {
    groupA: /sinvastatina|atorvastatina|rosuvastatina/,
    groupB: /claritromicina|eritromicina|cetoconazol|itraconazol|genfibrozila|ciprofibrato|fenofibrato/,
    level: 'evite',
    headline: 'Evite essa combinação sem aval médico',
    explanation: 'Essa mistura pode aumentar o efeito do remédio de colesterol e causar dores musculares intensas ou sobrecarregar o fígado.',
    practicalTip: 'Pergunte ao médico se precisa pausar ou trocar um dos medicamentos durante o tratamento.',
  },
  {
    groupA: /omeprazol|esomeprazol/,
    groupB: /clopidogrel/,
    level: 'evite',
    headline: 'Essa mistura pode enfraquecer a proteção do coração',
    explanation: 'O omeprazol pode atrapalhar o efeito do clopidogrel no sangue.',
    practicalTip: 'Converse com seu médico — muitas vezes existe outra opção para o estômago mais adequada.',
  },
  {
    groupA: /ibuprofeno|diclofenaco|nimesulida|cetoprofeno|naproxeno|meloxicam/,
    groupB: /losartana|valsartana|enalapril|captopril|ramipril|anlodipino|hidroclorotiazida|furosemida|atenolol/,
    level: 'cuidado',
    headline: 'Use com cuidado: pode atrapalhar o controle da pressão',
    explanation: 'Anti-inflamatórios podem diminuir o efeito dos remédios de pressão e sobrecarregar os rins, principalmente se usados por vários dias.',
    practicalTip: 'Prefira confirmar com o médico ou farmacêutico antes de usar anti-inflamatórios.',
  },
  {
    groupA: /ibuprofeno|diclofenaco|nimesulida|cetoprofeno|naproxeno/,
    groupB: /ibuprofeno|diclofenaco|nimesulida|cetoprofeno|naproxeno|prednisona|dexametasona/,
    level: 'evite',
    headline: 'Evite juntar dois anti-inflamatórios',
    explanation: 'Usar mais de um anti-inflamatório ao mesmo tempo aumenta muito o risco de gastrite, úlcera e irritação no estômago e rins.',
    practicalTip: 'Não combine esses medicamentos por conta própria.',
  },
  {
    groupA: /dipirona|paracetamol/,
    groupB: /dipirona|paracetamol|dorflex|neosaldina|tylenol/,
    level: 'cuidado',
    headline: 'Cuidado com repetição de ingredientes',
    explanation: 'Alguns remédios para dor ou gripe já contêm o mesmo ingrediente na fórmula. Tomar os dois juntos sem saber pode sobrecarregar o organismo.',
    practicalTip: 'Confira a embalagem com o farmacêutico para evitar duplicidade.',
  },
  {
    groupA: /ciprofloxacino|levofloxacino|norfloxacino|levotiroxina|puran/,
    groupB: /omeprazol|pantoprazol|hidroxido de aluminio|carbonato de calcio|sulfato ferroso|calcio|ferro/,
    level: 'cuidado',
    headline: 'Atenção aos horários: um pode diminuir a absorção do outro',
    explanation: 'Tomados no mesmo instante, suplementos de cálcio/ferro ou protetores de estômago podem impedir que o corpo absorva bem o medicamento.',
    practicalTip: 'Separe os horários com orientação do farmacêutico ou do médico.',
  },
  {
    groupA: /sertralina|fluoxetina|escitalopram|citalopram|venlafaxina|duloxetina/,
    groupB: /ibuprofeno|diclofenaco|nimesulida|aas|aspirina|tramadol/,
    level: 'cuidado',
    headline: 'Use com cuidado e avise ao médico',
    explanation: 'Essa combinação pode aumentar o risco de desconforto/sangramento gástrico ou efeitos indesejados como agitação e tontura.',
    practicalTip: 'Converse com seu médico antes de combinar esses medicamentos.',
  },
  {
    groupA: /metformina|gliclazida|glibenclamida|insulina/,
    groupB: /prednisona|prednisolona|dexametasona|betametasona|hidrocortisona/,
    level: 'cuidado',
    headline: 'Atenção: a glicemia pode subir durante o uso',
    explanation: 'Corticoides costumam aumentar o açúcar no sangue temporariamente, exigindo mais atenção ao controle do diabetes.',
    practicalTip: 'Meça sua glicemia com mais frequência e avise ao seu médico.',
  },
];

export function evaluateSimplePatientInteraction(
  drugA: string,
  drugB: string
): SimplePatientInteractionResult {
  const a = normalizeText(drugA);
  const b = normalizeText(drugB);

  if (a === b) {
    return {
      level: 'evite',
      badgeLabel: 'Evite',
      headline: 'Você selecionou o mesmo medicamento duas vezes',
      explanation: 'Tomar dois produtos com o mesmo princípio ativo pode causar excesso no organismo sem melhorar o resultado.',
      practicalTip: 'Escolha dois medicamentos diferentes para verificar se podem ser usados juntos.',
    };
  }

  for (const rule of PATIENT_INTERACTION_RULES) {
    const matchForward = rule.groupA.test(a) && rule.groupB.test(b);
    const matchReverse = rule.groupA.test(b) && rule.groupB.test(a);
    if (matchForward || matchReverse) {
      return {
        level: rule.level,
        badgeLabel: rule.level === 'evite' ? 'Evite' : 'Cuidado',
        headline: rule.headline,
        explanation: rule.explanation,
        practicalTip: rule.practicalTip,
      };
    }
  }

  return {
    level: 'pode',
    badgeLabel: 'Pode',
    headline: 'Não há alerta conhecido entre esses dois medicamentos',
    explanation: 'Na verificação geral, não foi identificada uma interação importante entre essas duas opções.',
    practicalTip: 'Mesmo assim, mantenha sempre seu médico ou farmacêutico informado sobre todos os remédios que você usa.',
  };
}
