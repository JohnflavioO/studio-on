import { supabase } from "@/integrations/supabase/client";
import {
  ApiRow,
  createProposal,
  deleteProposal,
  fetchStudioOnApi,
  formatMoneyText,
  parseMoneyText,
  updateProposal,
  normalizeTimestamp,
  sortByCreatedAtDesc,
  STUDIO_ON_API_FALLBACK_MESSAGE,
} from "@/lib/studioOnApi";

export interface ProposalItem {
  id: string;
  text: string;
  included: boolean;
}

export interface Proposal {
  id: string;
  company_id: string;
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
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuário não autenticado");

  // Get current user's company_id
  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single();

  if (!profile?.company_id) throw new Error("Usuário não possui empresa vinculada");

  // Grava só na API AWS. Se ela falhar, o erro sobe e nada é salvo.
  // id e created_at são da API; valores vão como número, como a API guarda.
  const { id, created_at: _createdAt, ...fields } = proposal;
  const proposalData: ApiRow = {
    ...fields,
    company_id: profile.company_id,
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
  // Preenchido quando a API AWS falhou e os dados vieram do Supabase.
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

const getProposalsFromSupabase = async (companyId: string) => {
  const { data, error } = await supabase
    .from('proposals')
    .select('*')
    .eq('company_id', companyId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data as unknown as Proposal[];
};

// Lê da API AWS; se ela falhar, lê do Supabase e devolve a mensagem de erro.
// companyId limita a lista à empresa do usuário, como o Supabase fazia.
export const getProposals = async (companyId: string): Promise<ProposalsResult> => {
  try {
    const rows = await fetchStudioOnApi<ApiRow[]>('/proposals');
    if (!Array.isArray(rows)) throw new Error('Resposta inválida da API AWS');
    const data = sortByCreatedAtDesc(
      rows.filter(row => row.company_id === companyId).map(normalizeApiProposal)
    );
    return { data, apiError: null };
  } catch (err) {
    console.error('Erro ao ler propostas da API AWS, usando Supabase:', err);
    const data = await getProposalsFromSupabase(companyId);
    return { data, apiError: STUDIO_ON_API_FALLBACK_MESSAGE };
  }
};

const sameSlug = (a: unknown, b: string) =>
  typeof a === 'string' && a.normalize('NFC') === b.normalize('NFC');

// Página pública: lê da API AWS. A API não busca por slug, então a lista é lida
// e a proposta é achada pelo slug. Devolve null se não existir.
// Se a API falhar, lê do Supabase (só serve para propostas antigas).
export const getProposalBySlug = async (slug: string): Promise<Proposal | null> => {
  try {
    const rows = await fetchStudioOnApi<ApiRow[]>('/proposals');
    if (!Array.isArray(rows)) throw new Error('Resposta inválida da API AWS');
    const row = rows.find(r => sameSlug(r.slug, slug));
    return row ? normalizeApiProposal(row) : null;
  } catch (err) {
    console.error('Erro ao ler proposta da API AWS, usando Supabase:', err);
    const { data, error } = await supabase
      .from('proposals')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) throw error;
    return data as unknown as Proposal;
  }
};

export const trackProposalView = async (proposalId: string) => {
  const { error } = await supabase
    .from('proposal_views')
    .insert({ proposal_id: proposalId });

  if (error) console.error('Error tracking view:', error);
};

export const trackProposalEvent = async (proposalId: string, eventType: string) => {
  const { error } = await supabase
    .from('proposal_events')
    .insert({ proposal_id: proposalId, event_type: eventType });

  if (error) console.error('Error tracking event:', error);
};
