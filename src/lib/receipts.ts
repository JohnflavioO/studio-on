import {
  ApiRow,
  createReceipt,
  deleteReceipt,
  fetchStudioOnApi,
  updateReceipt,
  normalizeTimestamp,
  sortByCreatedAtDesc,
  STUDIO_ON_API_ERROR_MESSAGE,
} from "@/lib/studioOnApi";

export interface Receipt {
  id: string;
  company_id: string;
  /** Ficha do cliente. */
  client_id?: string | null;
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
  // Preenchido quando a API AWS falhou.
  apiError: string | null;
}

// A API devolve só os recibos da empresa do usuário logado.
export const getReceipts = async (): Promise<ReceiptsResult> => {
  try {
    const rows = await fetchStudioOnApi<ApiRow[]>('/receipts');
    if (!Array.isArray(rows)) throw new Error('Resposta inválida da API AWS');
    return { data: sortByCreatedAtDesc(rows.map(normalizeApiReceipt)), apiError: null };
  } catch (err) {
    console.error('Erro ao ler recibos da API AWS:', err);
    return { data: [], apiError: STUDIO_ON_API_ERROR_MESSAGE };
  }
};

const normalizeApiReceipt = (row: ApiRow): Receipt => ({
  ...row,
  amount: typeof row.amount === 'number' ? row.amount : Number(row.amount) || 0,
  created_at: normalizeTimestamp(row.created_at),
  ...(row.updated_at ? { updated_at: normalizeTimestamp(row.updated_at) } : {}),
}) as unknown as Receipt;

export const saveReceipt = async (receipt: Partial<Receipt>) => {
  // Grava só na API AWS. Se ela falhar, o erro sobe e nada é salvo.
  // id, created_at e updated_at são gerados pela API.
  const { id, created_at: _createdAt, updated_at: _updatedAt, company_id: _companyId, receipt_number, ...fields } = receipt;

  const receiptData: ApiRow = {
    ...fields,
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
