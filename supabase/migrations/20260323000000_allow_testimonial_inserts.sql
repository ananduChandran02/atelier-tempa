-- Allow anonymous users to submit testimonials
CREATE POLICY "Allow anonymous inserts" ON "public"."testimonials"
FOR INSERT TO public WITH CHECK (true);
