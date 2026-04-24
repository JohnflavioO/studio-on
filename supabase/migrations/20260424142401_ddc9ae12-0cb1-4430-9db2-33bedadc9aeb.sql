INSERT INTO storage.buckets (id, name, public) VALUES ('proposal-images', 'proposal-images', true) ON CONFLICT (id) DO NOTHING;

-- Policy to allow public to view images
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'proposal-images');

-- Policy to allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'proposal-images' AND auth.role() = 'authenticated');

-- Policy to allow authenticated users to update/delete images
CREATE POLICY "Authenticated users can update/delete images" ON storage.objects FOR UPDATE USING (bucket_id = 'proposal-images' AND auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can delete images" ON storage.objects FOR DELETE USING (bucket_id = 'proposal-images' AND auth.role() = 'authenticated');
