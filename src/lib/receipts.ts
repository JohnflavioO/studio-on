import { supabase } from "@/integrations/supabase/client";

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
}

export const getReceipts = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // Get current user's company_id from profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('company_id')
    .eq('id', user.id)
    .single();

  if (!profile?.company_id) return [];

  const { data, error } = await supabase
    .from('receipts')
    .select('*')
    .eq('company_id', profile.company_id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching receipts:", error);
    throw error;
  }

  return data;
};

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
