import { supabase } from "@/integrations/supabase/client";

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

  const proposalData = {
    ...proposal,
    company_id: profile.company_id
  };

  const { data, error } = await supabase
    .from('proposals')
    .upsert(proposalData as any)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const getProposals = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // Get current user's company_id
  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single();

  if (!profile?.company_id) return [];

  const { data, error } = await supabase
    .from('proposals')
    .select('*')
    .eq('company_id', profile.company_id)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
};

export const getProposalBySlug = async (slug: string) => {
  const { data, error } = await supabase
    .from('proposals')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error) throw error;
  return data;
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
