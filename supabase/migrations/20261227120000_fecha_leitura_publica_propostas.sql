-- As propostas são lidas pela API AWS (rota /public-proposal, uma por link).
-- Ninguém sem login precisa mais ler esta tabela: antes dava para listar todas.
DROP POLICY IF EXISTS "proposals_public_select_policy" ON public.proposals;
DROP POLICY IF EXISTS "proposals_public_view_policy" ON public.proposals;
DROP POLICY IF EXISTS "Public can view proposals by slug" ON public.proposals;
DROP POLICY IF EXISTS "Anyone can view proposals by slug" ON public.proposals;
REVOKE SELECT ON public.proposals FROM anon;
