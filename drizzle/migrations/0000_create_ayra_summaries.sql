CREATE TABLE public.ayra_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ayra_summaries_user_created_idx ON public.ayra_summaries (user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.ayra_summaries TO authenticated;
GRANT ALL ON public.ayra_summaries TO service_role;
ALTER TABLE public.ayra_summaries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their summaries" ON public.ayra_summaries FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owners add their summaries" ON public.ayra_summaries FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND char_length(body) BETWEEN 1 AND 4000);
CREATE POLICY "Owners delete their summaries" ON public.ayra_summaries FOR DELETE TO authenticated USING (user_id = (select auth.uid()));