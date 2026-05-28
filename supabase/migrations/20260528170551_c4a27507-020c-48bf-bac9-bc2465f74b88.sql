-- Simplificar políticas de Propostas
DROP POLICY IF EXISTS "Authenticated users can view sent proposals" ON public.proposals;
DROP POLICY IF EXISTS "Users can insert proposals for their company" ON public.proposals;
DROP POLICY IF EXISTS "Users can update proposals of their company" ON public.proposals;
DROP POLICY IF EXISTS "Users can delete proposals of their company" ON public.proposals;

CREATE POLICY "Membros da empresa podem ver propostas" 
ON public.proposals FOR SELECT 
USING (
  company_id IN (
    SELECT company_id FROM public.profiles WHERE id = auth.uid()
  ) OR 
  status = ANY (ARRAY['sent'::text, 'published'::text])
);

CREATE POLICY "Membros da empresa podem inserir propostas" 
ON public.proposals FOR INSERT 
WITH CHECK (
  company_id IN (
    SELECT company_id FROM public.profiles WHERE id = auth.uid()
  )
);

CREATE POLICY "Membros da empresa podem atualizar propostas" 
ON public.proposals FOR UPDATE 
USING (
  company_id IN (
    SELECT company_id FROM public.profiles WHERE id = auth.uid()
  )
);

CREATE POLICY "Membros da empresa podem deletar propostas" 
ON public.proposals FOR DELETE 
USING (
  company_id IN (
    SELECT company_id FROM public.profiles WHERE id = auth.uid()
  )
);

-- Simplificar políticas de Recibos
DROP POLICY IF EXISTS "Company members view receipts" ON public.receipts;
DROP POLICY IF EXISTS "Company members insert receipts" ON public.receipts;
DROP POLICY IF EXISTS "Company members update receipts" ON public.receipts;
DROP POLICY IF EXISTS "Company members delete receipts" ON public.receipts;

CREATE POLICY "Membros da empresa podem ver recibos" 
ON public.receipts FOR SELECT 
USING (
  company_id IN (
    SELECT company_id FROM public.profiles WHERE id = auth.uid()
  )
);

CREATE POLICY "Membros da empresa podem inserir recibos" 
ON public.receipts FOR INSERT 
WITH CHECK (
  company_id IN (
    SELECT company_id FROM public.profiles WHERE id = auth.uid()
  )
);

CREATE POLICY "Membros da empresa podem atualizar recibos" 
ON public.receipts FOR UPDATE 
USING (
  company_id IN (
    SELECT company_id FROM public.profiles WHERE id = auth.uid()
  )
);

CREATE POLICY "Membros da empresa podem deletar recibos" 
ON public.receipts FOR DELETE 
USING (
  company_id IN (
    SELECT company_id FROM public.profiles WHERE id = auth.uid()
  )
);
