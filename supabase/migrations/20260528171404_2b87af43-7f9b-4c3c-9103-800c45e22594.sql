-- 1. Recriar a função com as configurações corretas
CREATE OR REPLACE FUNCTION public.current_user_company_id()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT company_id FROM public.profiles WHERE id = auth.uid()
$function$;

-- 2. Garantir permissões de execução
GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO anon;
GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO service_role;

-- 3. Atualizar Políticas de Propostas
DROP POLICY IF EXISTS "proposals_access_policy" ON public.proposals;
DROP POLICY IF EXISTS "proposals_public_view_policy" ON public.proposals;

CREATE POLICY "proposals_authenticated_policy" 
ON public.proposals FOR ALL 
TO authenticated 
USING (
  company_id = current_user_company_id()
)
WITH CHECK (
  company_id = current_user_company_id()
);

CREATE POLICY "proposals_public_select_policy" 
ON public.proposals FOR SELECT 
TO anon, authenticated 
USING (status IN ('sent', 'published'));

-- 4. Atualizar Políticas de Recibos
DROP POLICY IF EXISTS "receipts_access_policy" ON public.receipts;

CREATE POLICY "receipts_authenticated_policy" 
ON public.receipts FOR ALL 
TO authenticated 
USING (
  company_id = current_user_company_id()
)
WITH CHECK (
  company_id = current_user_company_id()
);

-- 5. Atualizar Políticas de Configurações do Site (site_settings)
DROP POLICY IF EXISTS "Site settings are readable by everyone" ON public.site_settings;
DROP POLICY IF EXISTS "Admins can update site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Admins can insert site settings" ON public.site_settings;

CREATE POLICY "site_settings_select_policy" 
ON public.site_settings FOR SELECT 
TO anon, authenticated 
USING (true);

CREATE POLICY "site_settings_all_admin_policy" 
ON public.site_settings FOR ALL 
TO authenticated 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND is_admin = true
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND is_admin = true
  )
);

-- 6. Atualizar Políticas de Empresas (companies)
DROP POLICY IF EXISTS "Users can view their company" ON public.companies;

CREATE POLICY "companies_select_policy" 
ON public.companies FOR SELECT 
TO authenticated 
USING (
  id = current_user_company_id()
);
