-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id),
    full_name TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create proposals table
CREATE TABLE IF NOT EXISTS proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    slug TEXT UNIQUE NOT NULL,
    client_name TEXT NOT NULL,
    client_company_name TEXT,
    service_type TEXT,
    description TEXT,
    items JSONB DEFAULT '[]'::jsonb,
    setup_fee TEXT,
    monthly_fee TEXT,
    observations TEXT,
    stripe_link TEXT,
    whatsapp_link TEXT,
    status TEXT DEFAULT 'draft',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create proposal_views table
CREATE TABLE IF NOT EXISTS proposal_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    proposal_id UUID REFERENCES proposals(id) ON DELETE CASCADE,
    ip_address TEXT,
    user_agent TEXT,
    viewed_at TIMESTAMPTZ DEFAULT now()
);

-- Create proposal_events table
CREATE TABLE IF NOT EXISTS proposal_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    proposal_id UUID REFERENCES proposals(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposal_events ENABLE ROW LEVEL SECURITY;

-- Policies for companies
CREATE POLICY "Users can view their own company" ON companies
    FOR SELECT USING (id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

-- Policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles
    FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update their own profile" ON profiles
    FOR UPDATE USING (id = auth.uid());

-- Policies for proposals
CREATE POLICY "Users can manage their company proposals" ON proposals
    FOR ALL USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Public can view proposals by slug" ON proposals
    FOR SELECT USING (true);

-- Policies for proposal_views
CREATE POLICY "Company can view proposal views" ON proposal_views
    FOR SELECT USING (proposal_id IN (SELECT id FROM proposals WHERE company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid())));

CREATE POLICY "Public can insert proposal views" ON proposal_views
    FOR INSERT WITH CHECK (true);

-- Policies for proposal_events
CREATE POLICY "Company can view proposal events" ON proposal_events
    FOR SELECT USING (proposal_id IN (SELECT id FROM proposals WHERE company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid())));

CREATE POLICY "Public can insert proposal events" ON proposal_events
    FOR INSERT WITH CHECK (true);
