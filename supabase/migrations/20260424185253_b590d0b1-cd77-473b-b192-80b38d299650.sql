-- Ensure the proposals table is accessible by anonymous users
GRANT SELECT ON public.proposals TO anon;
GRANT INSERT ON public.proposal_views TO anon;
GRANT INSERT ON public.proposal_events TO anon;

-- Drop existing select policy if it exists to avoid conflicts
DROP POLICY IF EXISTS "Anyone can view proposals by slug" ON public.proposals;
DROP POLICY IF EXISTS "Public can view proposals by slug" ON public.proposals;

-- Create a robust policy for public viewing
CREATE POLICY "Public can view proposals by slug" 
ON public.proposals 
FOR SELECT 
USING (true);

-- Ensure anon can track views without issues
DROP POLICY IF EXISTS "Anyone can insert proposal views for existing proposals" ON public.proposal_views;
CREATE POLICY "Anyone can insert proposal views for existing proposals"
ON public.proposal_views FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can insert proposal events for existing proposals" ON public.proposal_events;
CREATE POLICY "Anyone can insert proposal events for existing proposals"
ON public.proposal_events FOR INSERT
TO anon, authenticated
WITH CHECK (true);