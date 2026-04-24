
-- Companies
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  full_name TEXT,
  is_admin BOOLEAN NOT NULL DEFAULT false,
  is_approved BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Roles enum + table (security best practice)
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Helper to get the current user's company
CREATE OR REPLACE FUNCTION public.current_user_company_id()
RETURNS UUID
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT company_id FROM public.profiles WHERE id = auth.uid()
$$;

-- Proposals
CREATE TABLE public.proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  client_name TEXT NOT NULL,
  client_company_name TEXT,
  service_type TEXT,
  description TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  setup_fee TEXT,
  monthly_fee TEXT,
  observations TEXT,
  stripe_link TEXT,
  whatsapp_link TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.proposal_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.proposal_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_events ENABLE ROW LEVEL SECURITY;

-- Companies policies
CREATE POLICY "Users can view their company"
ON public.companies FOR SELECT
TO authenticated
USING (id = public.current_user_company_id());

CREATE POLICY "Authenticated can insert companies"
ON public.companies FOR INSERT
TO authenticated
WITH CHECK (true);

-- Profiles policies
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (id = auth.uid());

CREATE POLICY "Admins can view profiles in their company"
ON public.profiles FOR SELECT
TO authenticated
USING (
  company_id = public.current_user_company_id()
  AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true)
);

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid());

CREATE POLICY "Admins can update profiles in their company"
ON public.profiles FOR UPDATE
TO authenticated
USING (
  company_id = public.current_user_company_id()
  AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = true)
);

-- User roles policies
CREATE POLICY "Users can view own roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Proposals policies
CREATE POLICY "Anyone can view proposals by slug"
ON public.proposals FOR SELECT
TO anon, authenticated
USING (true);

CREATE POLICY "Users can insert proposals for their company"
ON public.proposals FOR INSERT
TO authenticated
WITH CHECK (company_id = public.current_user_company_id());

CREATE POLICY "Users can update proposals of their company"
ON public.proposals FOR UPDATE
TO authenticated
USING (company_id = public.current_user_company_id());

CREATE POLICY "Users can delete proposals of their company"
ON public.proposals FOR DELETE
TO authenticated
USING (company_id = public.current_user_company_id());

-- Proposal views/events
CREATE POLICY "Anyone can insert proposal views"
ON public.proposal_views FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Company members view their proposal views"
ON public.proposal_views FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.proposals p
    WHERE p.id = proposal_id AND p.company_id = public.current_user_company_id()
  )
);

CREATE POLICY "Anyone can insert proposal events"
ON public.proposal_events FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Company members view their proposal events"
ON public.proposal_events FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.proposals p
    WHERE p.id = proposal_id AND p.company_id = public.current_user_company_id()
  )
);

-- Trigger to auto-create company + profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_company_id UUID;
  is_first_user BOOLEAN;
  company_name_text TEXT;
  base_slug TEXT;
  final_slug TEXT;
BEGIN
  SELECT NOT EXISTS (SELECT 1 FROM public.profiles) INTO is_first_user;

  company_name_text := COALESCE(NEW.raw_user_meta_data->>'company_name', 'Minha Empresa');
  base_slug := lower(regexp_replace(company_name_text, '[^a-zA-Z0-9]+', '-', 'g'));
  final_slug := base_slug || '-' || substring(gen_random_uuid()::text, 1, 8);

  INSERT INTO public.companies (name, slug)
  VALUES (company_name_text, final_slug)
  RETURNING id INTO new_company_id;

  INSERT INTO public.profiles (id, company_id, full_name, is_admin, is_approved)
  VALUES (
    NEW.id,
    new_company_id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    is_first_user,
    is_first_user
  );

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, CASE WHEN is_first_user THEN 'admin'::app_role ELSE 'user'::app_role END);

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
