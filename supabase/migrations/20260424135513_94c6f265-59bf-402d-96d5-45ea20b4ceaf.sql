
DROP POLICY "Authenticated can insert companies" ON public.companies;
DROP POLICY "Anyone can insert proposal views" ON public.proposal_views;
DROP POLICY "Anyone can insert proposal events" ON public.proposal_events;

CREATE POLICY "Anyone can insert proposal views for existing proposals"
ON public.proposal_views FOR INSERT
TO anon, authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.proposals WHERE id = proposal_id));

CREATE POLICY "Anyone can insert proposal events for existing proposals"
ON public.proposal_events FOR INSERT
TO anon, authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.proposals WHERE id = proposal_id));
