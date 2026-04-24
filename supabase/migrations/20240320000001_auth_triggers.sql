-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    new_company_id UUID;
BEGIN
    -- Create a default company for the new user
    INSERT INTO public.companies (name, slug)
    VALUES (COALESCE(new.raw_user_meta_data->>'company_name', 'Minha Empresa'), 
            lower(regexp_replace(COALESCE(new.raw_user_meta_data->>'company_name', 'minha-empresa-' || substring(gen_random_uuid()::text, 1, 8)), '[^a-zA-Z0-9]', '-', 'g')))
    RETURNING id INTO new_company_id;

    -- Create a profile for the new user
    INSERT INTO public.profiles (id, company_id, full_name)
    VALUES (new.id, new_company_id, new.raw_user_meta_data->>'full_name');

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
