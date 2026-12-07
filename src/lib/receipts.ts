import { supabase } from "@/integrations/supabase/client";
import {
  ApiRow,
  fetchStudioOnApi,
  normalizeTimestamp,
  sortByCreatedAtDesc,
  STUDIO_ON_API_FALLBACK_MESSAGE,
} from "@/lib/studioOnApi";

export interface Receipt {
  id: string;
  company_id: string;
  client_name: string;
  document?: string;
  description: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  receipt_number: string;
  notes?: string;
  city?: string;
  state?: string;
  created_at: string;
  updated_at?: string;
}

export interface ReceiptsResult {
  data: Receipt[];
  // Preenchido quando a API AWS falhou e os dados vieram do Supabase.
  apiError: string | null;
}

// Lê da API AWS; se ela falhar, lê do Supabase e devolve a mensagem de erro.
export const getReceipts = async (): Promise<ReceiptsResult> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { data: [], apiError: null };

  // Get current user's company_id from profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single();

  if (!profile?.company_id) return { data: [], apiError: null };

  try {
    const rows = await fetchStudioOnApi<ApiRow[]>('/receipts');
    if (!Array.isArray(rows)) throw new Error('Resposta inválida da API AWS');
    const data = sortByCreatedAtDesc(
      rows.filter(row => row.company_id === profile.company_id).map(normalizeApiReceipt)
    );
    return { data, apiError: null };
  } catch (err) {
    console.error('Erro ao ler recibos da API AWS, usando Supabase:', err);
    const data = await getReceiptsFromSupabase(profile.company_id);
    return { data, apiError: STUDIO_ON_API_FALLBACK_MESSAGE };
  }
};

const getReceiptsFromSupabase = async (companyId: string) => {
  const { data, error } = await supabase
    .from('receipts')
    .select('*')
    .eq('company_id', companyId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching receipts:", error);
    throw error;
  }

  return data as unknown as Receipt[];
};

const normalizeApiReceipt = (row: ApiRow): Receipt => ({
  ...row,
  amount: typeof row.amount === 'number' ? row.amount : Number(row.amount) || 0,
  created_at: normalizeTimestamp(row.created_at),
  ...(row.updated_at ? { updated_at: normalizeTimestamp(row.updated_at) } : {}),
}) as unknown as Receipt;

export const saveReceipt = async (receipt: Partial<Receipt>) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuário não autenticado");

  // Get current user's company_id from profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single();

  if (!profile?.company_id) throw new Error("Usuário não possui empresa vinculada");

  // Remove campos que não devem ser enviados ou que são gerados pelo banco
  const { id, created_at, ...updateData } = receipt;
  
  const receiptData = {
    ...updateData,
    company_id: profile.company_id,
  } as any;

  if (id) {
    const { data, error } = await supabase
      .from('receipts')
      .update(receiptData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('receipts')
      .insert([receiptData])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

export const getNextReceiptNumber = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return "REC-0001";

  // Get current user's company_id from profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single();

  if (!profile?.company_id) return "REC-0001";

  const { data, error } = await supabase
    .from('receipts')
    .select('receipt_number')
    .eq('company_id', profile.company_id)
    .order('receipt_number', { ascending: false })
    .limit(1);

  if (error) {
    console.error("Error fetching last receipt number:", error);
    return "REC-0001";
  }

  if (!data || data.length === 0) {
    return "REC-0001";
  }

  const lastNumber = data[0].receipt_number;
  const match = lastNumber.match(/REC-(\d+)/);
  if (match) {
    const nextNum = parseInt(match[1]) + 1;
    return `REC-${nextNum.toString().padStart(4, '0')}`;
  }

  return "REC-0001";
};
