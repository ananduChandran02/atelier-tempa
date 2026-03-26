
-- Tighten storage policies - remove overly permissive ones and restrict to service role
DROP POLICY "Anyone can upload media" ON storage.objects;
DROP POLICY "Anyone can update media" ON storage.objects;
DROP POLICY "Anyone can delete media" ON storage.objects;
