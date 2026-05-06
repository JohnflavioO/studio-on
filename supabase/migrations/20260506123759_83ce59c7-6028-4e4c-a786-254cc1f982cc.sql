-- Create update_updated_at_column function if it doesn't exist
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create receipts table
CREATE TABLE IF NOT EXISTS public.receipts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES auth.users(id),
    client_name TEXT NOT NULL,
    document TEXT,
    description TEXT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    payment_method TEXT NOT NULL,
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    receipt_number TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own company receipts"
    ON public.receipts FOR SELECT
    USING (auth.uid() = company_id);

CREATE POLICY "Users can insert their own company receipts"
    ON public.receipts FOR INSERT
    WITH CHECK (auth.uid() = company_id);

CREATE POLICY "Users can update their own company receipts"
    ON public.receipts FOR UPDATE
    USING (auth.uid() = company_id);

CREATE POLICY "Users can delete their own company receipts"
    ON public.receipts FOR DELETE
    USING (auth.uid() = company_id);

-- Create index
CREATE INDEX IF NOT EXISTS idx_receipts_company_id ON public.receipts(company_id);

-- Create trigger
DROP TRIGGER IF EXISTS set_receipts_updated_at ON public.receipts;
CREATE TRIGGER set_receipts_updated_at
    BEFORE UPDATE ON public.receipts
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();