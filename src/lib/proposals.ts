import {
  ApiRow,
  createProposal,
  deleteProposal,
  fetchPublicProposal,
  fetchStudioOnApi,
  formatMoneyText,
  parseMoneyText,
  sendProposalEvent,
  updateProposal,
  normalizeTimestamp,
  sortByCreatedAtDesc,
  STUDIO_ON_API_ERROR_MESSAGE,
  StudioOnApiError,
  type ProposalEvent,
} from "@/lib/studioOnApi";

export interface ProposalItem {
  id: string;
  text: string;
  included: boolean;
}

export interface Proposal {
  id: string;
  company_id: string;
  /** Ficha do cliente. */
  client_id?: string | null;
  slug: string;
  client_name: string;
  client_company_name: string;
  service_type: string;
  description: string;
  short_summary?: string;
  project_objective?: string;
  detailed_description?: string;
  additional_notes?: string;
  project_images?: string[];
  items: ProposalItem[];
  setup_fee: string;
  monthly_fee: string;
  observations: string;
  stripe_link: string | null;
  whatsapp_link: string | null;
  status: 'draft' | 'sent' | 'accepted';
  created_at: string;
}

export const saveProposal = async (proposal: Partial<Proposal>) => {
  // Grava só na API AWS. Se ela falhar, o erro sobe e nada é salvo.
  // id e created_at são da API; valores vão como número, como a API guarda.
  // A empresa também: a API usa a do usuário logado.
  const { id, created_at: _createdAt, company_id: _companyId, ...fields } = proposal;
  const proposalData: ApiRow = {
    ...fields,
    ...('setup_fee' in fields ? { setup_fee: parseMoneyText(fields.setup_fee) } : {}),
    ...('monthly_fee' in fields ? { monthly_fee: parseMoneyText(fields.monthly_fee) } : {}),
  };

  const saved = id ? await updateProposal(id, proposalData) : await createProposal(proposalData);
  return normalizeApiProposal(saved ?? {});
};

export const removeProposal = async (id: string) => {
  await deleteProposal(id);
};

export interface ProposalsResult {
  data: Proposal[];
  // Preenchido quando a API AWS falhou.
  apiError: string | null;
}

// A API devolve setup_fee/monthly_fee como número; o painel e o formulário
// trabalham com o texto que o Supabase guardava ("199,00").
const normalizeApiProposal = (row: ApiRow): Proposal => ({
  ...row,
  items: Array.isArray(row.items) ? row.items : [],
  project_images: Array.isArray(row.project_images) ? row.project_images : [],
  setup_fee: formatMoneyText(row.setup_fee),
  monthly_fee: formatMoneyText(row.monthly_fee),
  created_at: normalizeTimestamp(row.created_at),
}) as unknown as Proposal;

// A API devolve só as propostas da empresa do usuário logado.
export const getProposals = async (): Promise<ProposalsResult> => {
  try {
    const rows = await fetchStudioOnApi<ApiRow[]>('/proposals');
    if (!Array.isArray(rows)) throw new Error('Resposta inválida da API AWS');
    return { data: sortByCreatedAtDesc(rows.map(normalizeApiProposal)), apiError: null };
  } catch (err) {
    console.error('Erro ao ler propostas da API AWS:', err);
    return { data: [], apiError: STUDIO_ON_API_ERROR_MESSAGE };
  }
};

// Página pública: a API devolve só a proposta do link, sem login. Devolve null se não existir.
export const getProposalBySlug = async (slug: string): Promise<Proposal | null> => {
  try {
    return normalizeApiProposal(await fetchPublicProposal(slug));
  } catch (err) {
    if (err instanceof StudioOnApiError && err.status === 404) return null;
    throw err;
  }
};

// Contagem de visitas e cliques: se falhar, a página do cliente segue normal.
export const trackProposalEvent = (slug: string, type: ProposalEvent) => {
  sendProposalEvent(slug, type).catch((err) => console.error("Erro ao registrar evento da proposta:", err));
};
