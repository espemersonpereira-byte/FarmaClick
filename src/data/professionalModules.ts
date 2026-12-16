export type ControlledColorFilter =
  | 'todas'
  | 'amarela'
  | 'azul'
  | 'branca_2_vias'
  | 'especial'
  | 'antimicrobiano';

export interface ControlledSubstanceEntry {
  id: string;
  substance: string;
  examples: string[];
  listCode: 'A1' | 'A2' | 'A3' | 'B1' | 'B2' | 'C1' | 'C2' | 'C3' | 'C5' | 'Antimicrobiano';
  colorKey: Exclude<ControlledColorFilter, 'todas'>;
  prescriptionType: string;
  prescriptionColorLabel: string;
  validityDays: string;
  retentionRule: string;
  maxQuantity: string;
  scope: string;
  checklist: string[];
}

export const PORTARIA_344_SUBSTANCES: ControlledSubstanceEntry[] = [
  {
    id: 'a1-morfina',
    substance: 'Morfina / Oxicodona / Metadona / Fentanil',
    examples: ['Dimorf', 'OxyContin', 'Mytedom', 'Durogesic'],
    listCode: 'A1',
    colorKey: 'amarela',
    prescriptionType: 'Notificação de Receita "A"',
    prescriptionColorLabel: 'Amarela',
    validityDays: '30 dias a partir da data de emissão',
    retentionRule: 'Retenção obrigatória da Notificação Amarela na farmácia + escrituração no SNGPC/livro.',
    maxQuantity: 'Máximo para 30 dias de tratamento (ou até 5 ampolas para injetáveis).',
    scope: 'Válida em todo o território nacional (receitas de outra UF exigem justificativa/apresentação conforme norma local).',
    checklist: [
      'Conferir numeração oficial da Notificação de Receita A (emitida pela Vigilância Sanitária / SNCR).',
      'Validar data de emissão dentro de 30 dias.',
      'Conferir dados do prescritor (CRM, endereço, assinatura e carimbo/ICP-Brasil).',
      'Confirmar identificação completa do paciente e do comprador (RG, CPF, endereço e telefone).',
      'Checar quantidade dispensada (máx. 30 dias ou 5 ampolas) e preencher dados no verso.',
    ],
  },
  {
    id: 'a2-codeina',
    substance: 'Codeína / Tramadol (concentrações Lista A2)',
    examples: ['Codein', 'Tylex (verificar limite de concentração)', 'Tramal (acima de 100 mg/unidade)'],
    listCode: 'A2',
    colorKey: 'amarela',
    prescriptionType: 'Notificação de Receita "A" (ou Receita Controle Especial se enquadrado em adendo C1)',
    prescriptionColorLabel: 'Amarela',
    validityDays: '30 dias',
    retentionRule: 'Retenção da Notificação Amarela (atenção aos adendos da Portaria 344 para doses menores em C1).',
    maxQuantity: 'Até 30 dias de tratamento.',
    scope: 'Nacional (com conferência de adendo de concentração na Lista A2 vs C1).',
    checklist: [
      'Verificar se a concentração por unidade posológica enquadra-se em A2 (Amarela) ou adendo C1 (Branca 2 vias).',
      'Conferir validade de 30 dias e assinatura do prescritor.',
      'Registrar dados do comprador no verso da receita.',
    ],
  },
  {
    id: 'a3-metilfenidato',
    substance: 'Metilfenidato / Lisdexanfetamina',
    examples: ['Ritalina', 'Concerta', 'Venvanse', 'Juneve'],
    listCode: 'A3',
    colorKey: 'amarela',
    prescriptionType: 'Notificação de Receita "A"',
    prescriptionColorLabel: 'Amarela',
    validityDays: '30 dias',
    retentionRule: 'Retenção obrigatória da Notificação Amarela na drogaria/farmácia.',
    maxQuantity: 'Máximo para 30 dias de tratamento.',
    scope: 'Válida em todo o território nacional.',
    checklist: [
      'Conferir Notificação Amarela numerada e dentro do prazo de 30 dias.',
      'Confirmar apenas 1 substância por Notificação de Receita A.',
      'Conferir posologia compatível com o limite máximo de 30 dias.',
      'Preencher identificação do comprador e carimbo de dispensação.',
    ],
  },
  {
    id: 'b1-benzodiazepinicos',
    substance: 'Clonazepam / Alprazolam / Diazepam / Bromazepam / Lorazepam / Zolpidem',
    examples: ['Rivotril', 'Frontal', 'Valium', 'Lexotan', 'Stilnox (qualquer concentração = B1)'],
    listCode: 'B1',
    colorKey: 'azul',
    prescriptionType: 'Notificação de Receita "B"',
    prescriptionColorLabel: 'Azul',
    validityDays: '30 dias a partir da emissão',
    retentionRule: 'Retenção obrigatória da Notificação de Receita B (Azul).',
    maxQuantity: 'Máximo para 60 dias de tratamento (ou até 5 ampolas).',
    scope: 'Válida em todo o território nacional (RDC atualizada / SNCR).',
    checklist: [
      'Confirmar que Zolpidem está em Notificação B (Azul) independentemente da dosagem.',
      'Conferir numeração da Notificação Azul e validade de 30 dias.',
      'Verificar que a quantidade não ultrapassa 60 dias de tratamento.',
      'Coletar dados completos do comprador (nome, documento, endereço e telefone).',
      'Preencher data, lote, quantidade dispensada e assinatura do farmacêutico.',
    ],
  },
  {
    id: 'b2-sibutramina',
    substance: 'Sibutramina / Anfepramona / Femproporex / Mazindol',
    examples: ['Biomag', 'Saciette', 'Sibutramina Genérico'],
    listCode: 'B2',
    colorKey: 'azul',
    prescriptionType: 'Notificação de Receita "B2" + Termo de Responsabilidade do Prescritor',
    prescriptionColorLabel: 'Azul (B2)',
    validityDays: '30 dias',
    retentionRule: 'Retenção obrigatória da Notificação B2 + 1ª via do Termo de Responsabilidade.',
    maxQuantity: 'Sibutramina: até 60 dias (RDC 50/2014). Demais anorexígenos B2: até 30 dias.',
    scope: 'Válida somente na Unidade Federativa que concedeu a numeração (verificar norma local/SNCR).',
    checklist: [
      'Exigir Notificação de Receita B2 (Azul) acompanhada do Termo de Responsabilidade preenchido e assinado.',
      'Verificar validade de 30 dias e dose diária máxima permitida (ex.: Sibutramina máx. 15 mg/dia).',
      'Conferir dados do paciente e do comprador.',
      'Reter Notificação B2 e via do Termo de Responsabilidade na farmácia.',
    ],
  },
  {
    id: 'c1-antidepressivos',
    substance: 'Sertralina / Escitalopram / Fluoxetina / Venlafaxina / Quetiapina / Pregabalina / Carbamazepina / Valproato',
    examples: ['Zoloft', 'Lexapro', 'Prozac', 'Lyrica', 'Tegretol', 'Depakote'],
    listCode: 'C1',
    colorKey: 'branca_2_vias',
    prescriptionType: 'Receita de Controle Especial em 2 vias',
    prescriptionColorLabel: 'Branca (2 vias)',
    validityDays: '30 dias',
    retentionRule: '1ª via retida na farmácia; 2ª via devolvida ao paciente com carimbo de dispensação.',
    maxQuantity: 'Até 60 dias de tratamento (até 3 substâncias C1 por receita). Anticonvulsivantes e antiparkinsonianos: até 6 meses (180 dias).',
    scope: 'Válida em todo o território nacional.',
    checklist: [
      'Conferir emissão em 2 vias (1ª via farmácia, 2ª via paciente) dentro de 30 dias.',
      'Confirmar máximo de 3 substâncias da Lista C1 por receita.',
      'Validar limite de 60 dias (ou até 180 dias exclusivamente para anticonvulsivantes/antiparkinsonianos).',
      'Preencher dados do comprador na 1ª via e carimbar a 2ª via do paciente.',
    ],
  },
  {
    id: 'c2-isotretinoina',
    substance: 'Isotretinoína / Acitretina / Tretinoína sistêmica',
    examples: ['Roacutan', 'Neotigason'],
    listCode: 'C2',
    colorKey: 'especial',
    prescriptionType: 'Notificação de Receita Especial para Retinoides (Branca) + Termo de Consentimento',
    prescriptionColorLabel: 'Especial (C2)',
    validityDays: '30 dias',
    retentionRule: 'Retenção obrigatória da Notificação Especial C2 + Termo de Consentimento Pós-Informação.',
    maxQuantity: 'Até 30 dias de tratamento.',
    scope: 'Válida na UF de emissão; exigência rigorosa de prevenção de gravidez (teratogênico Cat. X).',
    checklist: [
      'Conferir Notificação Especial de Retinoides (C2) com símbolo de advertência para gestantes.',
      'Exigir Termo de Consentimento Pós-Informação assinado pelo prescritor e paciente/responsável.',
      'Confirmar quantidade máxima para 30 dias e validade de 30 dias.',
      'Reforçar orientação sobre risco teratogênico grave e contraindicação absoluta na gestação.',
    ],
  },
  {
    id: 'c3-talidomida',
    substance: 'Talidomida',
    examples: ['Talidomida (Programa Público / Dispensação Pública Exclusiva)'],
    listCode: 'C3',
    colorKey: 'especial',
    prescriptionType: 'Notificação de Receita de Talidomida + Termo de Esclarecimento',
    prescriptionColorLabel: 'Especial (C3)',
    validityDays: '20 dias a partir da data de emissão',
    retentionRule: 'Dispensação exclusiva em Unidades Públicas Dispensadoras credenciadas (UPDM).',
    maxQuantity: 'Máximo para 30 dias de tratamento.',
    scope: 'Restrito à UF de emissão e exclusivamente no âmbito do SUS/unidades credenciadas.',
    checklist: [
      'Confirmar validade diferenciada de apenas 20 dias.',
      'Conferir Termo de Responsabilidade/Esclarecimento (RDC 11/2011).',
      'Verificar CID autorizado e teste de gravidez negativo para mulheres em idade fértil.',
    ],
  },
  {
    id: 'c5-anabolizantes',
    substance: 'Testosterona / Oxandrolona / Nandrolona',
    examples: ['Durateston', 'Nebido', 'Deposteron', 'Deca-Durabolin'],
    listCode: 'C5',
    colorKey: 'branca_2_vias',
    prescriptionType: 'Receita de Controle Especial em 2 vias (com CID e CPF)',
    prescriptionColorLabel: 'Branca (2 vias)',
    validityDays: '30 dias',
    retentionRule: '1ª via retida na farmácia; 2ª via devolvida ao paciente.',
    maxQuantity: 'Até 60 dias de tratamento.',
    scope: 'Obrigatório constar CID da doença, nome, endereço e CPF do paciente e dados completos do prescritor.',
    checklist: [
      'Confirmar presença obrigatória do código CID e CPF do paciente na receita (Lei 9.965/2000).',
      'Conferir validade de 30 dias e emissão em 2 vias.',
      'Validar assinatura, CRM e carimbo/assinatura digital ICP-Brasil do médico.',
      'Reter 1ª via com dados do comprador.',
    ],
  },
  {
    id: 'antimicrobianos-rdc471',
    substance: 'Amoxicilina / Azitromicina / Cefalexina / Ciprofloxacino / Levofloxacino / Clindamicina',
    examples: ['Clavulin', 'Zitromax', 'Keflex', 'Cipro'],
    listCode: 'Antimicrobiano',
    colorKey: 'antimicrobiano',
    prescriptionType: 'Receita Branca Simples em 2 vias (RDC 471/2021)',
    prescriptionColorLabel: 'Antimicrobiano (2 vias)',
    validityDays: '10 dias corridos a partir da emissão',
    retentionRule: '2ª via retida na farmácia; 1ª via devolvida ao paciente com anotação de dispensação.',
    maxQuantity: 'Conforme tratamento prescrito (uso prolongado: até 90 dias se especificado na receita).',
    scope: 'Válida em todo o território nacional; obrigatórios nome do paciente, idade e sexo.',
    checklist: [
      'Conferir validade estrita de 10 dias corridos a partir da data de emissão.',
      'Confirmar nome completo do paciente, idade e sexo na receita.',
      'Verificar posologia, duração do tratamento e quantidade de caixas compatível.',
      'Reter a 2ª via na farmácia e anotar lote, quantidade e data na 1ª via do paciente.',
    ],
  },
];

export interface SncrGuideSection {
  id: string;
  title: string;
  category: 'SNCR' | 'Receita Eletrônica' | 'Validação' | 'Retenção';
  summary: string;
  bullets: string[];
}

export const SNCR_GUIDE_SECTIONS: SncrGuideSection[] = [
  {
    id: 'sncr-conceito',
    title: 'O que é o SNCR (Sistema Nacional de Controle de Receituários)',
    category: 'SNCR',
    summary: 'Plataforma nacional da ANVISA (RDC 873/2024) que unifica e rastreia a numeração de Notificações de Receita controladas em todo o Brasil.',
    bullets: [
      'Substitui gradualmente controles isolados por numeração padronizada nacionalmente pela Vigilância Sanitária.',
      'Permite rastrear talonários físicos e receitas digitais emitidas para listas A, B1, B2, C2 e C3.',
      'Reduz fraudes de numeração duplicada e facilita a verificação de receitas emitidas em outra Unidade Federativa.',
    ],
  },
  {
    id: 'receita-eletronica-validade',
    title: 'Requisitos Obrigatórios da Receita Eletrônica no Brasil',
    category: 'Receita Eletrônica',
    summary: 'Para ter validade legal na dispensação, a receita digital deve conter assinatura eletrônica qualificada com certificado ICP-Brasil.',
    bullets: [
      'Assinatura digital qualificada padrão ICP-Brasil (e-CPF / CRM/CRO digital). Imagens coladas ou PDFs apenas escaneados NÃO têm validade legal.',
      'Deve ser enviada em arquivo PDF original assinado digitalmente ou link/QR Code oficial da plataforma de prescrição.',
      'Deve conter data de emissão, identificação do prescritor (conselho/UF), identificação do paciente e posologia clara.',
    ],
  },
  {
    id: 'validacao-iti',
    title: 'Validação no Validador de Documentos Digitais (ITI / CFM / CFF)',
    category: 'Validação',
    summary: 'Antes de dispensar qualquer receita eletrônica (especialmente C1 e antimicrobianos), valide a integridade criptográfica do documento.',
    bullets: [
      'Suba o PDF original ou leia o QR Code no Validador ITI (validar.iti.gov.br) ou portal integrado do CFF/CFM.',
      'Confirme o selo "Aprovado / Assinatura Válida" e verifique se o nome no certificado corresponde ao prescritor.',
      'Verifique se a receita já não foi marcada como "Dispensada" na plataforma para impedir reutilização.',
    ],
  },
  {
    id: 'retencao-digital',
    title: 'Registro de Dispensação e Bloqueio de Reutilização',
    category: 'Retenção',
    summary: 'Na receita digital sujeita a retenção (C1, C5 e Antimicrobianos), o arquivamento eletrônico e o registro da dispensação substituem o papel.',
    bullets: [
      'Arquive o PDF original assinado em sistema da farmácia pelo prazo regulatório (2 anos para Portaria 344 e antimicrobianos).',
      'Registre imediatamente a dispensação (data, CNPJ, CRF do farmacêutico, quantidade e dados do comprador) na plataforma emissora ou sistema interno.',
      'Para Notificações A, B1, B2 e C2, observe a transição regulamentar do SNCR e aceite formato digital apenas quando oficialmente habilitado pela ANVISA/VISA.',
    ],
  },
];

export const SNCR_DISPENSING_FLOW: Array<{ step: number; title: string; detail: string }> = [
  {
    step: 1,
    title: 'Receber arquivo original ou QR Code',
    detail: 'Solicite o PDF original assinado digitalmente ou o código/QR Code oficial (recuse prints de tela ou fotos de monitor).',
  },
  {
    step: 2,
    title: 'Validar assinatura ICP-Brasil (ITI)',
    detail: 'Verifique integridade da assinatura, validade do certificado do prescritor e correspondência com o CRM/CRO.',
  },
  {
    step: 3,
    title: 'Checar enquadramento (SNCR / Portaria 344 / RDC 471)',
    detail: 'Confirme tipo de lista, validade (10, 20 ou 30 dias), numeração SNCR quando aplicável e limites de quantidade.',
  },
  {
    step: 4,
    title: 'Verificar bloqueio de dispensação anterior',
    detail: 'Consulte na plataforma de origem se o documento já foi dispensado total ou parcialmente em outra farmácia.',
  },
  {
    step: 5,
    title: 'Registrar comprador, escriturar e arquivar',
    detail: 'Registre dados do comprador, realize a baixa eletrônica (bloqueando reuso) e arquive o XML/PDF conforme exigência sanitária.',
  },
];

export type HospitalSector = 'UTI' | 'Emergência' | 'Centro Cirúrgico';

export interface HospitalMedicationEntry {
  id: string;
  name: string;
  therapeuticClass: string;
  sectors: HospitalSector[];
  isHighAlert: boolean;
  referenceDose: string;
  dilutionAndInfusion: string;
  risks: string[];
  monitoring: string[];
}

export const HOSPITAL_MEDICATIONS: HospitalMedicationEntry[] = [
  {
    id: 'hosp-noradrenalina',
    name: 'Noradrenalina (Bitartarato de Norepinefrina)',
    therapeuticClass: 'Vasopressor Catecolaminérgico',
    sectors: ['UTI', 'Emergência', 'Centro Cirúrgico'],
    isHighAlert: true,
    referenceDose: '0,05 a 2 mcg/kg/min em infusão contínua IV (titular para PAM ≥ 65 mmHg).',
    dilutionAndInfusion: 'Ex. padrão: 4 ampolas (16 mg / 16 mL) em 234 mL de SG 5% (64 mcg/mL). Preferir acesso venoso central em bomba de infusão contínua.',
    risks: [
      'Extravasamento em veia periférica causa isquemia e necrose tecidual grave.',
      'Taquiarritmias, isquemia miocárdica e vasoconstrição periférica intensa.',
      'Incompatível com soluções alcalinas (ex.: bicarbonato de sódio) na mesma via.',
    ],
    monitoring: [
      'Pressão arterial invasiva (PAI) ou PNI frequente (alvo PAM ≥ 65 mmHg).',
      'Monitorização eletrocardiográfica contínua (FC e ritmo).',
      'Perfusão periférica, débito urinário, lactato sérico e inspeção do acesso venoso.',
    ],
  },
  {
    id: 'hosp-adrenalina',
    name: 'Adrenalina (Epinefrina) 1 mg/mL',
    therapeuticClass: 'Simpatomimético / Ressuscitação',
    sectors: ['Emergência', 'UTI', 'Centro Cirúrgico'],
    isHighAlert: true,
    referenceDose: 'PCR: 1 mg IV/IO a cada 3–5 min. Anafilaxia: 0,3–0,5 mg IM (vasto lateral da coxa). Infusão choque/bradicardia: 0,05–0,5 mcg/kg/min.',
    dilutionAndInfusion: 'Em PCR: administrar em bolus seguido de flush de 20 mL de SF 0,9%. Em anafilaxia: solução pura 1:1000 via IM (nunca fazer 1 mg IV bolus em anafilaxia fora de PCR).',
    risks: [
      'Erro de via (IV bolus inadvertido em anafilaxia) pode causar crise hipertensiva e arritmia fatal.',
      'Hiperglicemia, hipocalemia e acidose lática em infusão contínua.',
    ],
    monitoring: [
      'ECG contínuo, PA, SpO2 e via aérea.',
      'Lactato, potássio sérico e glicemia capilar em uso contínuo.',
    ],
  },
  {
    id: 'hosp-fentanil',
    name: 'Citrato de Fentanila (50 mcg/mL)',
    therapeuticClass: 'Analgo-sedativo Opioide Potente',
    sectors: ['UTI', 'Centro Cirúrgico', 'Emergência'],
    isHighAlert: true,
    referenceDose: 'Intubação/analgesia: 1–3 mcg/kg IV lento. Infusão contínua UTI: 0,5–2 mcg/kg/h (ou 25–150 mcg/h).',
    dilutionAndInfusion: 'Pode ser administrado puro em bomba de seringa ou diluído em SF 0,9% / SG 5% conforme protocolo institucional.',
    risks: [
      'Depressão respiratória e apneia.',
      'Rigidez torácica ("tórax lenhoso") em infusão rápida em bolus.',
      'Bradicardia, hipotensão e íleo paralítico/constipação.',
    ],
    monitoring: [
      'Frequência respiratória, capnografia/SpO2 e nível de consciência/dor (BPS/CPOT/RASS).',
      'Pressão arterial, frequência cardíaca e disponibilidade imediata de Naloxona.',
    ],
  },
  {
    id: 'hosp-propofol',
    name: 'Propofol 10 mg/mL (1%)',
    therapeuticClass: 'Anestésico Geral / Sedativo IV',
    sectors: ['Centro Cirúrgico', 'UTI', 'Emergência'],
    isHighAlert: true,
    referenceDose: 'Indução anestésica: 1,5–2,5 mg/kg IV (reduzir em idosos/instáveis). Sedação UTI: 5–50 mcg/kg/min.',
    dilutionAndInfusion: 'Emulsão lipídica branca pronta para uso; trocar frasco e equipo a cada 12h (técnica asséptica rigorosa).',
    risks: [
      'Hipotensão arterial acentuada e apneia imediata na indução.',
      'Síndrome da Infusão do Propofol (PRIS) em doses elevadas (> 4 mg/kg/h) por > 48h.',
      'Hipertrigliceridemia e risco de contaminação microbiana se manipulado sem assepsia.',
    ],
    monitoring: [
      'PA contínua, SpO2, ECG e escala RASS.',
      'Triglicerídeos séricos, CK, lactato e gasometria em infusões prolongadas.',
    ],
  },
  {
    id: 'hosp-rocuronio',
    name: 'Brometo de Rocurônio (10 mg/mL)',
    therapeuticClass: 'Bloqueador Neuromuscular Não Despolarizante',
    sectors: ['Emergência', 'Centro Cirúrgico', 'UTI'],
    isHighAlert: true,
    referenceDose: 'Sequência rápida de intubação (SRI): 1,0–1,2 mg/kg IV. Intubação eletiva: 0,6 mg/kg IV.',
    dilutionAndInfusion: 'Administração IV em bolus após sedação garantida (nunca administrar sem sedativo prévio). Reversor específico: Sugamadex.',
    risks: [
      'Paralisia respiratória total sem sedação/analgesia (consciência preservada se sedação falhar).',
      'Confusão de ampola/seringa (MPP crítico — manter etiqueta destacada de bloqueador neuromuscular).',
    ],
    monitoring: [
      'Via aérea garantida, ventilação mecânica, SpO2 e capnografia.',
      'Sequência de quatro estímulos (TOF) em uso prolongado ou centro cirúrgico.',
    ],
  },
  {
    id: 'hosp-amiodarona',
    name: 'Cloridrato de Amiodarona (150 mg/3 mL)',
    therapeuticClass: 'Antiarrítmico Classe III',
    sectors: ['Emergência', 'UTI'],
    isHighAlert: true,
    referenceDose: 'PCR (FV/TV sem pulso): 300 mg IV bolus, 2ª dose 150 mg. Taquiarritmia estável: ataque 150 mg em 10 min, seguido de 1 mg/min por 6h e 0,5 mg/min por 18h.',
    dilutionAndInfusion: 'Diluir exclusivamente em SG 5% (incompatível com SF 0,9% para infusão prolongada). Concentrações > 2 mg/mL exigem acesso central (risco de flebite).',
    risks: [
      'Hipotensão, bradicardia grave, bloqueio AV e prolongamento do intervalo QT.',
      'Flebite intensa em veia periférica.',
    ],
    monitoring: [
      'Monitorização cardíaca contínua (ECG, intervalo QTc, FC) e PA.',
      'Eletrólitos (K+ e Mg2+) e local do acesso venoso.',
    ],
  },
  {
    id: 'hosp-kcl',
    name: 'Cloreto de Potássio 19,1% (2,56 mEq/mL)',
    therapeuticClass: 'Eletrólito Concentrado (MPP Crítico)',
    sectors: ['UTI', 'Emergência'],
    isHighAlert: true,
    referenceDose: 'Reposição IV diluída: máx. 10 mEq/h em veia periférica (até 20–40 mEq/h em acesso central sob monitorização em UTI).',
    dilutionAndInfusion: 'NUNCA administrar em bolus ou sem diluição! Diluir obrigatoriamente em SF 0,9% (evitar SG em hipocalemia grave) e infundir em bomba.',
    risks: [
      'Administração IV direta ou rápida causa parada cardíaca imediata (hipercalemia aguda).',
      'Flebite e dor intensa se concentração periférica > 40 mEq/L.',
    ],
    monitoring: [
      'ECG contínuo em reposições rápidas (> 10 mEq/h).',
      'Potássio sérico, magnésio sérico e função renal/débito urinário.',
    ],
  },
  {
    id: 'hosp-tranexamico',
    name: 'Ácido Tranexâmico (250 mg/5 mL)',
    therapeuticClass: 'Antifibrinolítico',
    sectors: ['Emergência', 'Centro Cirúrgico'],
    isHighAlert: false,
    referenceDose: 'Trauma grave / hemorragia pós-parto: 1 g IV em 10 min (idealmente até 3h do início), seguido de 1 g em 8h se indicado.',
    dilutionAndInfusion: 'Diluir 1 g em 100 mL de SF 0,9% ou SG 5% e infundir em 10 minutos (infusão rápida causa hipotensão).',
    risks: [
      'NUNCA administrar por via intratecal (erro fatal por troca com anestésico local em centro cirúrgico!).',
      'Risco tromboembólico e convulsões em doses elevadas.',
    ],
    monitoring: [
      'Dupla checagem da ampola no centro cirúrgico (nunca armazenar próximo à bupivacaína).',
      'Controle do sangramento, PA e sinais de trombose.',
    ],
  },
  {
    id: 'hosp-insulina-iv',
    name: 'Insulina Regular Humana (Infusão IV)',
    therapeuticClass: 'Hipoglicemiante / Manejo de CAD e Hiperglicemia Crítica',
    sectors: ['UTI', 'Emergência'],
    isHighAlert: true,
    referenceDose: 'CAD/EHH: 0,1 UI/kg/h em bomba de infusão após verificar K+ ≥ 3,3 mEq/L. Alvo glicêmico UTI: 140–180 mg/dL.',
    dilutionAndInfusion: 'Ex. padrão: 100 UI de Insulina Regular em 100 mL de SF 0,9% (1 UI/mL). Fazer priming do equipo (desprezar primeiros 20 mL para saturar adsorção ao plástico).',
    risks: [
      'Hipoglicemia grave e neuroglicopenia.',
      'Hipocalemia aguda por desvio intracelular de potássio (risco de arritmia).',
    ],
    monitoring: [
      'Glicemia capilar de 1/1h até estabilização.',
      'Potássio sérico a cada 2–4h, gasometria venosa e ânion gap na CAD.',
    ],
  },
];

export interface ClinicalCaseItem {
  id: string;
  title: string;
  area: string;
  difficulty: 'Essencial' | 'Intermediário' | 'Avançado';
  patientSummary: string;
  prescriptionSnippet: string[];
  questions: string[];
  resolution: {
    mainProblem: string;
    clinicalRationale: string;
    suggestedIntervention: string;
    monitoringPlan: string;
  };
}

export const CLINICAL_CASES: ClinicalCaseItem[] = [
  {
    id: 'case-hipercalemia',
    title: 'Hipercalemia por Associação BRA + Poupador de Potássio na DRC',
    area: 'Farmácia Clínica / Nefrologia',
    difficulty: 'Essencial',
    patientSummary: 'Homem, 71 anos, HAS, ICFEr e DRC estágio 4 (Cr 2,4 mg/dL; ClCr 27 mL/min; K+ atual 5,6 mEq/L). Internado por dispneia.',
    prescriptionSnippet: [
      'Losartana 50 mg VO 12/12h',
      'Espironolactona 25 mg VO 1x/dia',
      'Ibuprofeno 600 mg VO 8/8h (se dor lombar)',
    ],
    questions: [
      'Quais interações e problemas relacionados a medicamentos (PRMs) estão presentes?',
      'Qual conduta farmacêutica deve ser proposta ao prescritor?',
    ],
    resolution: {
      mainProblem: 'Risco grave de hipercalemia e lesão renal aguda ("triple whammy" parcial / duplo bloqueio de retenção de K+ + AINE).',
      clinicalRationale: 'Losartana + Espironolactona somam retenção renal de potássio. O Ibuprofeno (AINE) reduz a perfusão glomerular aferente, piora a TFG (já em 27 mL/min) e agrava ainda mais a hipercalemia.',
      suggestedIntervention: 'Suspender imediatamente o Ibuprofeno (sugerir analgésico não-AINE como Paracetamol ou Dipirona), pausar Espironolactona/avaliar ajuste de Losartana e discutir medidas de controle de K+.',
      monitoringPlan: 'Reavaliar K+ sérico em 24h, ECG se K+ ≥ 5,5 mEq/L, creatinina e débito urinário diário.',
    },
  },
  {
    id: 'case-varfarina',
    title: 'Elevação Crítica do RNI após Antimicrobiano em Paciente Anticoagulado',
    area: 'Cardiologia / Anticoagulação',
    difficulty: 'Intermediário',
    patientSummary: 'Mulher, 64 anos, fibrilação atrial crônica em uso regular de Varfarina 5 mg/dia (RNI habitual 2,4). Iniciou tratamento para ITU há 4 dias e apresentou equimoses espontâneas.',
    prescriptionSnippet: [
      'Varfarina 5 mg VO 1x/dia',
      'Sulfametoxazol + Trimetoprima 800/160 mg VO 12/12h',
    ],
    questions: [
      'Qual o mecanismo da interação entre SMX-TMP e Varfarina?',
      'Como o farmacêutico pode atuar na prevenção e manejo?',
    ],
    resolution: {
      mainProblem: 'Interação medicamentosa grave com potencialização da anticoagulação e risco iminente de hemorragia.',
      clinicalRationale: 'O Sulfametoxazol inibe a CYP2C9 (principal via de metabolização da S-varfarina) e desloca a varfarina das proteínas plasmáticas, elevando abruptamente o RNI.',
      suggestedIntervention: 'Solicitar dosagem imediata de RNI, avaliar sinais de sangramento ativo e discutir com o prescritor a substituição do antimicrobiano (ex.: Fosfomicina ou Cefalosporina conforme sensibilidade) ou ajuste guiado de Varfarina.',
      monitoringPlan: 'Monitorar RNI em 48–72h após ajuste, hemoglobina e sinais de sangramento mucocutâneo/gastrointestinal.',
    },
  },
  {
    id: 'case-receita-controlada',
    title: 'Validação de Dispensação de Zolpidem e Antimicrobiano Eletrônico',
    area: 'Farmácia Comunitária / Regulatório',
    difficulty: 'Essencial',
    patientSummary: 'Paciente apresenta no balcão: (1) Receita Branca 2 vias para Zolpidem 10 mg (60 comprimidos); (2) PDF no WhatsApp de Amoxicilina + Clavulanato emitida há 12 dias com assinatura ICP-Brasil.',
    prescriptionSnippet: [
      'Receita 1: Zolpidem 10 mg — Receita Branca Controle Especial (2 vias)',
      'Receita 2: Amoxicilina + Clavulanato 875/125 mg — Receita Digital emitida há 12 dias',
    ],
    questions: [
      'Alguma das duas receitas pode ser dispensada? Por quê?',
      'Qual a orientação correta ao paciente?',
    ],
    resolution: {
      mainProblem: 'Inconformidade regulatória nas duas prescrições.',
      clinicalRationale: '1) Conforme atualização da ANVISA, o Zolpidem (independentemente da concentração) exige Notificação de Receita B (Azul), não podendo mais ser dispensado em Receita Branca C1. 2) Antimicrobianos (RDC 471/2021) têm validade estrita de 10 dias corridos — com 12 dias, a receita está vencida.',
      suggestedIntervention: 'Não dispensar nenhuma das duas receitas. Orientar o paciente com acolhimento para retornar ao prescritor e obter Notificação B (Azul) para o Zolpidem e nova receita atualizada para o antimicrobiano.',
      monitoringPlan: 'Registrar a orientação farmacêutica e orientar sobre sinais de alarme caso haja quadro infeccioso ativo aguardando nova receita.',
    },
  },
  {
    id: 'case-ajuste-renal',
    title: 'Ajuste Posológico de Antimicrobiano em Idoso com ClCr Reduzido',
    area: 'Farmácia Hospitalar / Infectologia',
    difficulty: 'Avançado',
    patientSummary: 'Paciente 78 anos, 56 kg, pneumonia comunitária, creatinina sérica 1,9 mg/dL (ClCr estimado por Cockcroft-Gault: 26 mL/min).',
    prescriptionSnippet: [
      'Levofloxacino 750 mg IV 24/24h',
      'Enoxaparina 40 mg SC 12/12h (profilaxia)',
    ],
    questions: [
      'As doses prescritas estão adequadas para um ClCr de 26 mL/min?',
      'Quais riscos clínicos existem caso não haja ajuste?',
    ],
    resolution: {
      mainProblem: 'Superdosagem renal de Levofloxacino e dose profilática inadequada de Enoxaparina (risco de toxicidade SNC/QT e sangramento).',
      clinicalRationale: 'Para ClCr entre 20–49 mL/min, o Levofloxacino 750 mg deve ter intervalo espaçado para a cada 48h (evitando neurotoxicidade, delirium e prolongamento QT). Na profilaxia de TEV com ClCr < 30 mL/min, a Enoxaparina deve ser reduzida para 20 mg SC 1x/dia (ou HNF).',
      suggestedIntervention: 'Propor ao médico ajuste do Levofloxacino para 750 mg a cada 48h e ajuste da profilaxia com Enoxaparina para 20 mg SC 24/24h (ou Heparina Não Fracionada 5000 UI SC 8/8h ou 12/12h).',
      monitoringPlan: 'Acompanhar função renal, sinais de sangramento, plaquetas e ECG (QTc).',
    },
  },
];

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const CLINICAL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Portaria 344/98',
    question: 'Qual o prazo de validade de uma receita de Antimicrobiano segundo a RDC 471/2021?',
    options: [
      '10 dias corridos a partir da data de emissão',
      '20 dias corridos a partir da data de emissão',
      '30 dias corridos a partir da data de emissão',
      '60 dias corridos para uso contínuo',
    ],
    correctIndex: 0,
    explanation: 'A RDC 471/2021 estabelece validade de 10 dias corridos a contar da data de emissão, em 2 vias, com retenção da 2ª via na farmácia.',
  },
  {
    id: 'q2',
    topic: 'Portaria 344/98',
    question: 'Atualmente, qual tipo de receituário é exigido pela ANVISA para dispensação de Zolpidem 10 mg?',
    options: [
      'Receita de Controle Especial Branca (2 vias - Lista C1)',
      'Notificação de Receita "B" (Azul - Lista B1)',
      'Notificação de Receita "A" (Amarela - Lista A3)',
      'Receita Simples sem retenção',
    ],
    correctIndex: 1,
    explanation: 'A ANVISA retirou o adendo que permitia Zolpidem até 10 mg em receita branca. Qualquer concentração de Zolpidem exige Notificação de Receita B (Azul).',
  },
  {
    id: 'q3',
    topic: 'Interações Clínicas',
    question: 'Qual combinação apresenta interação farmacocinética clinicamente relevante por inibição da CYP2C19, reduzindo a ativação do antiagregante plaquetário?',
    options: [
      'Pantoprazol + Clopidogrel',
      'Omeprazol + Clopidogrel',
      'Famotidina + AAS',
      'Simeticona + Apixabana',
    ],
    correctIndex: 1,
    explanation: 'O Omeprazol (e Esomeprazol) inibe a enzima CYP2C19, necessária para converter o pró-fármaco Clopidogrel em seu metabólito ativo. Quando necessário IBP, prefere-se Pantoprazol.',
  },
  {
    id: 'q4',
    topic: 'Receita Eletrônica / SNCR',
    question: 'Para que uma receita eletrônica de medicamento Lista C1 seja válida na dispensação, qual requisito técnico é indispensável?',
    options: [
      'Foto nítida da assinatura em papel enviada por aplicativo de mensagem',
      'Assinatura eletrônica qualificada com certificado digital ICP-Brasil validável (ex.: Validador ITI)',
      'Apenas carimbo escaneado do CRM no rodapé do PDF',
      'Impressão em papel timbrado colorido pelo próprio paciente',
    ],
    correctIndex: 1,
    explanation: 'Receitas eletrônicas exigem assinatura qualificada ICP-Brasil íntegra no arquivo original (PDF/QR Code), conferida via Validador ITI ou plataforma oficial integrada.',
  },
  {
    id: 'q5',
    topic: 'Farmácia Hospitalar / MPP',
    question: 'Sobre a administração intravenosa de Cloreto de Potássio 19,1% (KCl concentrado), qual conduta é correta?',
    options: [
      'Pode ser aplicado em bolus lento de 2 minutos em hipocalemia grave',
      'Deve ser diluído obrigatoriamente e administrado em bomba de infusão, respeitando taxa máxima segura',
      'Deve ser mantido em estoque livre nas gavetas de enfermaria geral',
      'Deve ser diluído preferencialmente em solução hipertônica de glicose 50%',
    ],
    correctIndex: 1,
    explanation: 'O KCl 19,1% é um Medicamento Potencialmente Perigoso (MPP). Jamais deve ser administrado sem diluição ou em bolus devido ao risco imediato de parada cardíaca.',
  },
  {
    id: 'q6',
    topic: 'Gestação e Teratogenicidade',
    question: 'Qual dos anti-hipertensivos abaixo é contraindicado na gravidez (Categoria D) por causar fetotoxicidade renal e oligoidrâmnio?',
    options: [
      'Metildopa',
      'Nifedipino',
      'Losartana',
      'Hidralazina',
    ],
    correctIndex: 2,
    explanation: 'IECAs e BRAs (como Losartana e Enalapril) são contraindicados na gestação por causarem lesão renal fetal, oligoidrâmnio e hipoplasia pulmonar. Metildopa e Nifedipino são opções seguras.',
  },
];

export interface ProInteractionResult {
  severity: 'Grave' | 'Moderada' | 'Leve' | 'Sem interação relevante';
  risk: string;
  effect: string;
  mechanism: string;
  management: string;
}

function norm(s: string): string {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

interface ProInteractionRule {
  a: RegExp;
  b: RegExp;
  result: ProInteractionResult;
}

const PRO_INTERACTION_RULES: ProInteractionRule[] = [
  {
    a: /losartana|valsartana|candesartana|enalapril|captopril|ramipril|lisinopril/,
    b: /espironolactona|amilorida|cloreto de potassio/,
    result: {
      severity: 'Grave',
      risk: 'Hipercalemia grave e risco de arritmia cardíaca fatal.',
      effect: 'Aumento expressivo do potássio sérico, especialmente em idosos, diabéticos ou pacientes com ClCr < 45 mL/min.',
      mechanism: 'Sinergismo farmacodinâmico: bloqueio do SRAA somado ao antagonismo da aldosterona reduz drasticamente a excreção renal de potássio.',
      management: 'Evitar associação rotineira fora de ICFEr monitorada; se indispensável, monitorar K+ e creatinina em 48–72h e periodicamente.',
    },
  },
  {
    a: /varfarina|marevan/,
    b: /sulfametoxazol|trimetoprima|bactrim|fluconazol|metronidazol|amiodarona|ciprofloxacino|ibuprofeno|diclofenaco|nimesulida|aas|aspirina/,
    result: {
      severity: 'Grave',
      risk: 'Hemorragia grave / elevação abrupta do RNI.',
      effect: 'Potencialização marcada do efeito anticoagulante com alto risco de sangramento gastrointestinal ou intracraniano.',
      mechanism: 'Inibição do metabolismo hepático (CYP2C9) da S-varfarina e/ou somatório de lesão de mucosa gástrica e antiagregação plaquetária.',
      management: 'Substituir por alternativa sem interação quando possível; se mantido, monitorar RNI em 48–72h e ajustar dose da Varfarina.',
    },
  },
  {
    a: /omeprazol|esomeprazol/,
    b: /clopidogrel/,
    result: {
      severity: 'Grave',
      risk: 'Perda de eficácia antiagregante e aumento de eventos trombóticos (IAM / trombose de stent).',
      effect: 'Redução de até 40–50% na formação do metabólito ativo do clopidogrel.',
      mechanism: 'Inibição competitiva da isoenzima CYP2C19 pelo omeprazol/esomeprazol.',
      management: 'Substituir o IBP por Pantoprazol (menor inibição de CYP2C19) ou bloqueador H2 conforme indicação clínica.',
    },
  },
  {
    a: /clonazepam|rivotril|diazepam|alprazolam|lorazepam|midazolam|zolpidem/,
    b: /morfina|fentanil|tramadol|codeina|oxicodona|metadona/,
    result: {
      severity: 'Grave',
      risk: 'Depressão respiratória grave, sedação profunda, coma e óbito.',
      effect: 'Potencialização acentuada da depressão do Sistema Nervoso Central e do drive respiratório.',
      mechanism: 'Sinergismo farmacodinâmico em receptores GABA-A e receptores opioides µ no tronco encefálico.',
      management: 'Evitar associação ambulatorial. Em ambiente hospitalar, usar menor dose efetiva sob monitorização contínua (SpO2/capnografia) e Naloxona disponível.',
    },
  },
  {
    a: /sinvastatina|atorvastatina|lovastatina/,
    b: /claritromicina|eritromicina|itraconazol|cetoconazol|ciclosporina|genfibrozila|amiodarona/,
    result: {
      severity: 'Grave',
      risk: 'Miopatia grave, rabdomiólise e lesão renal aguda.',
      effect: 'Elevação acentuada dos níveis plasmáticos da estatina com elevação de CK e mialgia intensa.',
      mechanism: 'Inibição potente da CYP3A4 e/ou transportador hepático OATP1B1.',
      management: 'Contraindicado com Sinvastatina. Suspender temporariamente a estatina durante o antibiótico/antifúngico ou migrar para Rosuvastatina/Pravastatina conforme avaliação.',
    },
  },
  {
    a: /ibuprofeno|diclofenaco|nimesulida|cetoprofeno|naproxeno|meloxicam|celecoxibe/,
    b: /losartana|valsartana|enalapril|captopril|ramipril|hidroclorotiazida|furosemida|clortalidona/,
    result: {
      severity: 'Moderada',
      risk: 'Perda do controle pressórico e risco de Lesão Renal Aguda (especialmente no "triple whammy").',
      effect: 'Elevação da pressão arterial e queda da Taxa de Filtração Glomerular.',
      mechanism: 'Inibição das prostaglandinas renais vasodilatadoras (PGE2/PGI2) reduzindo perfusão da arteríola aferente.',
      management: 'Evitar AINEs por períodos prolongados; preferir analgésicos simples e monitorar PA e creatinina sérica.',
    },
  },
  {
    a: /sertralina|fluoxetina|escitalopram|citalopram|venlafaxina|duloxetina/,
    b: /tramadol|linezolida|selegilina|sumatriptana|litio/,
    result: {
      severity: 'Grave',
      risk: 'Síndrome Serotoninérgica e redução do limiar convulsivo.',
      effect: 'Agitação, hipertermia, diaforese, hiperreflexia, clônus e instabilidade autonômica.',
      mechanism: 'Acúmulo excessivo de serotonina na fenda sináptica por duplo bloqueio de recaptação ou inibição da MAO.',
      management: 'Evitar associação; se necessário analgesia, preferir opção sem ação serotoninérgica.',
    },
  },
  {
    a: /ciprofloxacino|levofloxacino|norfloxacino|levotiroxina|doxiciclina/,
    b: /sulfato ferroso|carbonato de calcio|hidroxido de aluminio|hidroxido de magnesio|sucralfato/,
    result: {
      severity: 'Moderada',
      risk: 'Falha terapêutica por redução drástica da biodisponibilidade oral.',
      effect: 'Queda de até 50–80% na absorção intestinal do antimicrobiano ou hormônio tireoidiano.',
      mechanism: 'Formação de complexos insolúveis (quelação) com cátions divalentes/trivalentes (Fe2+, Ca2+, Al3+, Mg2+) no trato gastrointestinal.',
      management: 'Espaçar a administração em no mínimo 2 a 4 horas (Levotiroxina em jejum isolado, cátions pelo menos 4h após).',
    },
  },
  {
    a: /amiodarona|haloperidol|ondansetrona|ciprofloxacino|levofloxacino|azitromicina|escitalopram|fluconazol/,
    b: /amiodarona|haloperidol|ondansetrona|ciprofloxacino|levofloxacino|azitromicina|escitalopram|fluconazol/,
    result: {
      severity: 'Moderada',
      risk: 'Prolongamento do intervalo QTc e risco de Torsades de Pointes.',
      effect: 'Atraso aditivo na repolarização ventricular.',
      mechanism: 'Bloqueio aditivo dos canais de potássio cardíacos hERG (IKr).',
      management: 'Avaliar ECG basal (QTc), corrigir hipocalemia e hipomagnesemia e considerar alternativa terapêutica se QTc > 470–500 ms.',
    },
  },
  {
    a: /metformina|gliclazida|glibenclamida|insulina/,
    b: /prednisona|prednisolona|dexametasona|betametasona|hidrocortisona/,
    result: {
      severity: 'Leve',
      risk: 'Descompensação hiperglicêmica transitória.',
      effect: 'Aumento da glicemia pós-prandial e de jejum durante o curso do corticoide.',
      mechanism: 'Aumento da gliconeogênese hepática e resistência periférica à insulina induzidos por glicocorticoides.',
      management: 'Intensificar monitorização glicêmica e ajustar temporariamente a terapia hipoglicemiante conforme protocolo.',
    },
  },
];

export function evaluateProfessionalInteraction(drugA: string, drugB: string): ProInteractionResult {
  const a = norm(drugA);
  const b = norm(drugB);

  if (a === b) {
    return {
      severity: 'Grave',
      risk: 'Duplicidade terapêutica do mesmo fármaco.',
      effect: 'Superdosagem e risco aumentado de toxicidade dose-dependente.',
      mechanism: 'Somatório direto de dose do mesmo princípio ativo.',
      management: 'Verificar prescrição para eliminar duplicidade e selecionar dois fármacos distintos para consulta.',
    };
  }

  for (const rule of PRO_INTERACTION_RULES) {
    if ((rule.a.test(a) && rule.b.test(b)) || (rule.a.test(b) && rule.b.test(a))) {
      return rule.result;
    }
  }

  return {
    severity: 'Sem interação relevante',
    risk: 'Nenhuma interação farmacocinética ou farmacodinâmica maior identificada na base rápida.',
    effect: 'Ausência de contraindicação formal conhecida para associação habitual.',
    mechanism: 'Vias metabólicas e alvos farmacológicos sem conflito direto documentado nesta triagem rápida.',
    management: 'Confirmar sempre na bula oficial ANVISA e considerar função renal, hepática e comorbidades individuais do paciente.',
  };
}
