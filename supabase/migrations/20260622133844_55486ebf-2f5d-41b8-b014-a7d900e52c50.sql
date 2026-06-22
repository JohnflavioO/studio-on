
-- Tighten INSERT policies to only allow events/views on sent/published proposals
DROP POLICY IF EXISTS "Insert events for existing proposals" ON public.proposal_events;
CREATE POLICY "Insert events for public proposals"
ON public.proposal_events
FOR INSERT
TO anon, authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.proposals p
    WHERE p.id = proposal_events.proposal_id
      AND p.status IN ('sent', 'published')
  )
);

DROP POLICY IF EXISTS "Insert views for existing proposals" ON public.proposal_views;
CREATE POLICY "Insert views for public proposals"
ON public.proposal_views
FOR INSERT
TO anon, authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.proposals p
    WHERE p.id = proposal_views.proposal_id
      AND p.status IN ('sent', 'published')
  )
);

-- Lock down SECURITY DEFINER functions: revoke public/anon execute
REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.current_user_company_id() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.current_user_company_id() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;

-- Trigger-only functions: no direct callers
REVOKE ALL ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_profile_privilege_escalation() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
