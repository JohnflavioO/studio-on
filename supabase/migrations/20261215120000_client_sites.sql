-- Sites de clientes acompanhados no setor "Web Design Control" do painel.
-- Só acrescenta: não altera nem apaga nenhuma tabela existente.

CREATE TABLE IF NOT EXISTS public.client_sites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL DEFAULT public.current_user_company_id()
    REFERENCES public.companies(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  segment TEXT CHECK (char_length(segment) <= 120),
  url TEXT CHECK (char_length(url) <= 300),
  repo TEXT CHECK (char_length(repo) <= 200),
  private_repo BOOLEAN NOT NULL DEFAULT false,
  hosting TEXT[] NOT NULL DEFAULT '{}',
  note TEXT CHECK (char_length(note) <= 300),
  -- active = cliente ativo (site no ar); migration = site em construção/migração
  stage TEXT NOT NULL DEFAULT 'active' CHECK (stage IN ('active', 'migration')),
  -- Situação de cada etapa: {"Layout": "feito", "Conteúdo": "andamento", ...}
  steps JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS client_sites_company_idx ON public.client_sites (company_id, sort_order);

ALTER TABLE public.client_sites ENABLE ROW LEVEL SECURITY;

-- Visitantes do site não leem nem escrevem nada.
REVOKE ALL ON public.client_sites FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_sites TO authenticated;

-- Só usuários logados, aprovados e da mesma empresa.
CREATE POLICY "client_sites_select" ON public.client_sites
  FOR SELECT TO authenticated
  USING (
    company_id = public.current_user_company_id()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_approved)
  );

CREATE POLICY "client_sites_insert" ON public.client_sites
  FOR INSERT TO authenticated
  WITH CHECK (
    company_id = public.current_user_company_id()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_approved)
  );

CREATE POLICY "client_sites_update" ON public.client_sites
  FOR UPDATE TO authenticated
  USING (
    company_id = public.current_user_company_id()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_approved)
  )
  WITH CHECK (company_id = public.current_user_company_id());

CREATE POLICY "client_sites_delete" ON public.client_sites
  FOR DELETE TO authenticated
  USING (
    company_id = public.current_user_company_id()
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_approved)
  );

-- Mantém updated_at em dia.
CREATE OR REPLACE FUNCTION public.client_sites_touch()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS client_sites_touch ON public.client_sites;
CREATE TRIGGER client_sites_touch
  BEFORE UPDATE ON public.client_sites
  FOR EACH ROW EXECUTE FUNCTION public.client_sites_touch();
