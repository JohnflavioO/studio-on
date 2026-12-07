import { supabase } from "@/integrations/supabase/client";
import {
  ApiRow,
  createReceipt,
  deleteReceipt,
  fetchStudioOnApi,
  updateReceipt,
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

  // Grava só na API AWS. Se ela falhar, o erro sobe e nada é salvo.
  // id, created_at e updated_at são gerados pela API.
  const { id, created_at: _createdAt, updated_at: _updatedAt, receipt_number, ...fields } = receipt;

  const receiptData: ApiRow = {
    ...fields,
    company_id: profile.company_id,
    // Sem número, a API gera o próximo da sequência (REC-0006, REC-0007...).
    ...(receipt_number ? { receipt_number } : {}),
  };

  const saved = id ? await updateReceipt(id, receiptData) : await createReceipt(receiptData);
  return normalizeApiReceipt(saved ?? {});
};

export const removeReceipt = async (id: string) => {
  await deleteReceipt(id);
};

// Próximo número com base nos recibos da API AWS. Se a API falhar, devolve ""
// e a própria API gera o número ao criar o recibo.
export const getNextReceiptNumber = async () => {
  try {
    const rows = await fetchStudioOnApi<ApiRow[]>('/receipts');
    if (!Array.isArray(rows)) throw new Error('Resposta inválida da API AWS');

    const highest = rows.reduce((max, row) => {
      const match = String(row.receipt_number ?? '').match(/^REC-(\d+)$/);
      return match ? Math.max(max, parseInt(match[1], 10)) : max;
    }, 0);

    return `REC-${(highest + 1).toString().padStart(4, '0')}`;
  } catch (err) {
    console.error("Erro ao calcular o próximo número de recibo:", err);
    return "";
  }
};
