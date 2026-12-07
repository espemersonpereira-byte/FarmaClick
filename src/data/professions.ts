export interface ProfessionConfig {
  label: string;
  hasCouncil: boolean;
  councilLabel?: string;
  councilPlaceholder?: string;
  workplaceType: 'hospital' | 'drogaria';
  workplaceLabel: string;
  workplacePlaceholder: string;
}

/**
 * Lista única e unificada de profissões usada tanto no Cadastro quanto no Perfil e Cabeçalho.
 * O registro no Conselho (CRF) é obrigatório SOMENTE para Farmacêutico(a).
 */
export const PROFESSION_OPTIONS: ProfessionConfig[] = [
  {
    label: 'Farmacêutico(a) Hospitalar / Clínico(a)',
    hasCouncil: true,
    councilLabel: 'Registro no Conselho (CRF) *',
    councilPlaceholder: 'Ex: CRF-SP 48291',
    workplaceType: 'hospital',
    workplaceLabel: 'Nome do Hospital / Setor *',
    workplacePlaceholder: 'Ex: Hospital das Clínicas - Farmácia Central'
  },
  {
    label: 'Farmacêutico(a) de Drogaria / Farmácia',
    hasCouncil: true,
    councilLabel: 'Registro no Conselho (CRF) *',
    councilPlaceholder: 'Ex: CRF-SP 48291',
    workplaceType: 'drogaria',
    workplaceLabel: 'Nome da Drogaria / Farmácia *',
    workplacePlaceholder: 'Ex: Drogaria São Paulo / Farmácia Raia'
  },
  {
    label: 'Farmacêutico(a) Residente',
    hasCouncil: true,
    councilLabel: 'Registro no Conselho (CRF) *',
    councilPlaceholder: 'Ex: CRF-SP 48291',
    workplaceType: 'hospital',
    workplaceLabel: 'Hospital / Programa de Residência *',
    workplacePlaceholder: 'Ex: Hospital Universitário - Residência Multiprofissional'
  },
  {
    label: 'Técnico(a) / Auxiliar de Farmácia (Hospitalar)',
    hasCouncil: false,
    workplaceType: 'hospital',
    workplaceLabel: 'Nome do Hospital / Setor *',
    workplacePlaceholder: 'Ex: Hospital Santa Casa - Farmácia Hospitalar'
  },
  {
    label: 'Técnico(a) / Auxiliar de Farmácia (Drogaria)',
    hasCouncil: false,
    workplaceType: 'drogaria',
    workplaceLabel: 'Nome da Drogaria / Farmácia *',
    workplacePlaceholder: 'Ex: Drogaria Pacheco / Farmácia Pague Menos'
  },
  {
    label: 'Balconista de Farmácia / Drogaria',
    hasCouncil: false,
    workplaceType: 'drogaria',
    workplaceLabel: 'Nome da Drogaria / Farmácia *',
    workplacePlaceholder: 'Ex: Drogaria Raia / Farmácia São João'
  },
  {
    label: 'Atendente de Farmácia / Drogaria',
    hasCouncil: false,
    workplaceType: 'drogaria',
    workplaceLabel: 'Nome da Drogaria / Farmácia *',
    workplacePlaceholder: 'Ex: Drogaria Araújo / Farmácia Nissei'
  },
  {
    label: 'Médico(a) / Residente',
    hasCouncil: false,
    workplaceType: 'hospital',
    workplaceLabel: 'Nome do Hospital / Unidade *',
    workplacePlaceholder: 'Ex: Hospital Santa Casa - Clínica Médica'
  },
  {
    label: 'Enfermeiro(a)',
    hasCouncil: false,
    workplaceType: 'hospital',
    workplaceLabel: 'Nome do Hospital / Setor *',
    workplacePlaceholder: 'Ex: Hospital Geral - UTI Adulto'
  },
  {
    label: 'Técnico(a) / Auxiliar de Enfermagem',
    hasCouncil: false,
    workplaceType: 'hospital',
    workplaceLabel: 'Nome do Hospital / Setor *',
    workplacePlaceholder: 'Ex: Hospital Geral - Enfermaria / Pronto Socorro'
  },
  {
    label: 'Estudante / Estagiário(a) de Farmácia ou Saúde',
    hasCouncil: false,
    workplaceType: 'hospital',
    workplaceLabel: 'Instituição de Ensino / Local de Estágio *',
    workplacePlaceholder: 'Ex: Faculdade de Farmácia / Hospital Escola'
  }
];

export function getProfessionConfig(profession: string): ProfessionConfig {
  const exact = PROFESSION_OPTIONS.find((p) => p.label === profession);
  if (exact) return exact;

  const lower = (profession || '').toLowerCase();
  const isPharmacist =
    /farmac[eê]utic/i.test(lower) &&
    !/t[eé]cnic|auxiliar|balconista|atendente|estagi[aá]ri|estudante/i.test(lower);
  const isDrogaria =
    /drogaria|balconista|atendente|comunit[aá]ri|comercial/i.test(lower);

  return {
    label: profession || PROFESSION_OPTIONS[0].label,
    hasCouncil: isPharmacist,
    councilLabel: isPharmacist ? 'Registro no Conselho (CRF) *' : undefined,
    councilPlaceholder: isPharmacist ? 'Ex: CRF-SP 48291' : undefined,
    workplaceType: isDrogaria ? 'drogaria' : 'hospital',
    workplaceLabel: isDrogaria ? 'Nome da Drogaria / Farmácia *' : 'Nome do Hospital / Setor *',
    workplacePlaceholder: isDrogaria
      ? 'Ex: Drogaria São Paulo / Farmácia Pague Menos'
      : 'Ex: Hospital das Clínicas - UTI Adulto'
  };
}
