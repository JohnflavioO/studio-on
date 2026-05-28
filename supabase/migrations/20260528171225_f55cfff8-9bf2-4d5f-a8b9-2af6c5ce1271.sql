-- 1. Remover a constraint estrangeira incorreta da tabela de recibos
ALTER TABLE public.receipts 
DROP CONSTRAINT IF EXISTS receipts_company_id_fkey;

-- 2. Atualizar os dados dos recibos: trocar o ID do usuário pelo ID da empresa correspondente
-- O usuário c1952416-2faa-4334-b30f-c1c2fc967364 pertence à empresa 11c7bc15-f686-477d-a320-0c2883ab26f4
UPDATE public.receipts 
SET company_id = '11c7bc15-f686-477d-a320-0c2883ab26f4' 
WHERE company_id = 'c1952416-2faa-4334-b30f-c1c2fc967364';

-- 3. Adicionar a constraint estrangeira correta apontando para a tabela companies
ALTER TABLE public.receipts 
ADD CONSTRAINT receipts_company_id_fkey 
FOREIGN KEY (company_id) REFERENCES public.companies(id) ON DELETE CASCADE;

-- 4. Garantir que o perfil do usuário esteja aprovado e vinculado à empresa
UPDATE public.profiles 
SET company_id = '11c7bc15-f686-477d-a320-0c2883ab26f4', 
    is_approved = true, 
    is_admin = true 
WHERE id = 'c1952416-2faa-4334-b30f-c1c2fc967364';

-- 5. Resetar e simplificar RLS para Propostas
DROP POLICY IF EXISTS "proposals_select_policy" ON public.proposals;
DROP POLICY IF EXISTS "proposals_insert_policy" ON public.proposals;
DROP POLICY IF EXISTS "proposals_update_policy" ON public.proposals;
DROP POLICY IF EXISTS "proposals_delete_policy" ON public.proposals;
DROP POLICY IF EXISTS "Membros da empresa podem ver propostas" ON public.proposals;
DROP POLICY IF EXISTS "Membros da empresa podem inserir propostas" ON public.proposals;
DROP POLICY IF EXISTS "Membros da empresa podem atualizar propostas" ON public.proposals;
DROP POLICY IF EXISTS "Membros da empresa podem deletar propostas" ON public.proposals;
DROP POLICY IF EXISTS "Authenticated users can view sent proposals" ON public.proposals;
DROP POLICY IF EXISTS "Users can insert proposals for their company" ON public.proposals;
DROP POLICY IF EXISTS "Users can update proposals of their company" ON public.proposals;
DROP POLICY IF EXISTS "Users can delete proposals of their company" ON public.proposals;

CREATE POLICY "proposals_access_policy" 
ON public.proposals FOR ALL 
TO authenticated 
USING (
  company_id IN (SELECT p.company_id FROM public.profiles p WHERE p.id = auth.uid())
)
WITH CHECK (
  company_id IN (SELECT p.company_id FROM public.profiles p WHERE p.id = auth.uid())
);

-- Adicionar visualização pública para propostas enviadas
CREATE POLICY "proposals_public_view_policy" 
ON public.proposals FOR SELECT 
TO anon, authenticated 
USING (status IN ('sent', 'published'));

-- 6. Resetar e simplificar RLS para Recibos
DROP POLICY IF EXISTS "receipts_select_policy" ON public.receipts;
DROP POLICY IF EXISTS "receipts_insert_policy" ON public.receipts;
DROP POLICY IF EXISTS "receipts_update_policy" ON public.receipts;
DROP POLICY IF EXISTS "receipts_delete_policy" ON public.receipts;
DROP POLICY IF EXISTS "Membros da empresa podem ver recibos" ON public.receipts;
DROP POLICY IF EXISTS "Membros da empresa podem inserir recibos" ON public.receipts;
DROP POLICY IF EXISTS "Membros da empresa podem atualizar recibos" ON public.receipts;
DROP POLICY IF EXISTS "Membros da empresa podem deletar recibos" ON public.receipts;
DROP POLICY IF EXISTS "Company members view receipts" ON public.receipts;
DROP POLICY IF EXISTS "Company members insert receipts" ON public.receipts;
DROP POLICY IF EXISTS "Company members update receipts" ON public.receipts;
DROP POLICY IF EXISTS "Company members delete receipts" ON public.receipts;

CREATE POLICY "receipts_access_policy" 
ON public.receipts FOR ALL 
TO authenticated 
USING (
  company_id IN (SELECT p.company_id FROM public.profiles p WHERE p.id = auth.uid())
)
WITH CHECK (
  company_id IN (SELECT p.company_id FROM public.profiles p WHERE p.id = auth.uid())
);
