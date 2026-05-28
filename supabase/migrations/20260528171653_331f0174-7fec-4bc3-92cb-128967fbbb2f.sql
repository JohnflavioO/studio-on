-- 1. Garantir que as funções existam com SECURITY DEFINER e owner correto
CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT COALESCE(is_admin, false) FROM public.profiles WHERE id = auth.uid();
$function$;

-- 2. Conceder permissões de EXECUTE para todas as funções usadas em RLS
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO service_role;

GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO anon;
GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO service_role;

-- Se has_role usa o tipo app_role, precisamos garantir que ele exista ou apenas dar o grant se a função existir
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;

-- 3. Garantir owner postgres
ALTER FUNCTION public.is_admin() OWNER TO postgres;
ALTER FUNCTION public.current_user_company_id() OWNER TO postgres;
ALTER FUNCTION public.has_role(uuid, public.app_role) OWNER TO postgres;

-- 4. Garantir USAGE no schema public
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
