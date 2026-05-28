
-- 1. RECEIPTS: fix broken policies
DROP POLICY IF EXISTS "Users can view their own company receipts" ON public.receipts;
DROP POLICY IF EXISTS "Users can insert their own company receipts" ON public.receipts;
DROP POLICY IF EXISTS "Users can update their own company receipts" ON public.receipts;
DROP POLICY IF EXISTS "Users can delete their own company receipts" ON public.receipts;

CREATE POLICY "Company members view receipts" ON public.receipts
  FOR SELECT TO authenticated USING (company_id = public.current_user_company_id());
CREATE POLICY "Company members insert receipts" ON public.receipts
  FOR INSERT TO authenticated WITH CHECK (company_id = public.current_user_company_id());
CREATE POLICY "Company members update receipts" ON public.receipts
  FOR UPDATE TO authenticated USING (company_id = public.current_user_company_id())
  WITH CHECK (company_id = public.current_user_company_id());
CREATE POLICY "Company members delete receipts" ON public.receipts
  FOR DELETE TO authenticated USING (company_id = public.current_user_company_id());

-- 2. PROFILES: prevent privilege escalation via trigger
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    NEW.is_admin := OLD.is_admin;
    NEW.is_approved := OLD.is_approved;
    NEW.company_id := OLD.company_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_prevent_escalation ON public.profiles;
CREATE TRIGGER profiles_prevent_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- 3. STORAGE: scope proposal-images writes to company folder
DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update/delete images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete images" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;

-- Public read of individual objects (by URL) still works for public buckets even without a SELECT policy for anon when accessed through the public CDN endpoint.
-- We restrict listing to authenticated users only.
CREATE POLICY "Authenticated can list proposal images" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'proposal-images');

CREATE POLICY "Company can upload to own folder" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'proposal-images'
    AND (storage.foldername(name))[1] = public.current_user_company_id()::text
  );

CREATE POLICY "Company can update own folder" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'proposal-images'
    AND (storage.foldername(name))[1] = public.current_user_company_id()::text
  );

CREATE POLICY "Company can delete own folder" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'proposal-images'
    AND (storage.foldername(name))[1] = public.current_user_company_id()::text
  );

-- 4. PROPOSALS: restrict public read to sent/published; authenticated company sees all
DROP POLICY IF EXISTS "Public can view proposals by slug" ON public.proposals;

CREATE POLICY "Public can view sent proposals" ON public.proposals
  FOR SELECT TO anon
  USING (status IN ('sent', 'published'));

CREATE POLICY "Authenticated users can view sent proposals" ON public.proposals
  FOR SELECT TO authenticated
  USING (status IN ('sent', 'published') OR company_id = public.current_user_company_id());

-- 5. PROPOSAL EVENTS / VIEWS: validate proposal existence
DROP POLICY IF EXISTS "Anyone can insert proposal events for existing proposals" ON public.proposal_events;
CREATE POLICY "Insert events for existing proposals" ON public.proposal_events
  FOR INSERT TO anon, authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.proposals p WHERE p.id = proposal_id));

DROP POLICY IF EXISTS "Anyone can insert proposal views for existing proposals" ON public.proposal_views;
CREATE POLICY "Insert views for existing proposals" ON public.proposal_views
  FOR INSERT TO anon, authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.proposals p WHERE p.id = proposal_id));

-- 6. Fix function search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- 7. Revoke EXECUTE on SECURITY DEFINER functions from anon/authenticated.
-- These are called internally by RLS policies (the policy owner runs them), so revoking direct EXECUTE is safe.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.current_user_company_id() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon, authenticated, public;
REVOKE EXECUTE ON FUNCTION public.prevent_profile_privilege_escalation() FROM anon, authenticated, public;
