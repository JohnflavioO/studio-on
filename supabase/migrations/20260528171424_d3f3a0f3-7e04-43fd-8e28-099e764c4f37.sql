-- Garantir USAGE no schema public
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Garantir EXECUTE na função para todos os papéis relevantes
GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO anon;
GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO service_role;

-- Garantir que o owner seja postgres (padrão)
ALTER FUNCTION public.current_user_company_id() OWNER TO postgres;

-- Simplificar a função para evitar erros de permissão em tabelas dentro da própria função
-- Usando SECURITY DEFINER já garante que ela rode com privilégios do owner (postgres)
CREATE OR REPLACE FUNCTION public.current_user_company_id()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT company_id FROM public.profiles WHERE id = auth.uid()
$function$;
