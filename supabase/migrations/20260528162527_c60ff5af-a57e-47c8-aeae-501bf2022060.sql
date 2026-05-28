
-- Tighten companies INSERT (creation only via handle_new_user trigger, which is SECURITY DEFINER)
DROP POLICY IF EXISTS "Authenticated users can insert companies" ON public.companies;

-- Restrict storage listing to company folder
DROP POLICY IF EXISTS "Authenticated can list proposal images" ON storage.objects;
CREATE POLICY "Company can list own folder" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'proposal-images'
    AND (storage.foldername(name))[1] = public.current_user_company_id()::text
  );

-- Revoke EXECUTE on remaining SECURITY DEFINER functions
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon, authenticated, public;
