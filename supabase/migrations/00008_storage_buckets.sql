-- Create the idea-media storage bucket (public read, authenticated write)
INSERT INTO storage.buckets (id, name, public)
VALUES ('idea-media', 'idea-media', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: anyone can read (public bucket)
CREATE POLICY "Public read idea-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'idea-media');

-- Policy: authenticated users can upload to their own seller folder
CREATE POLICY "Authenticated users upload idea-media"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'idea-media'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: sellers can update their own media files
CREATE POLICY "Sellers update own idea-media"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'idea-media'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: sellers can delete their own media files
CREATE POLICY "Sellers delete own idea-media"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'idea-media'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
