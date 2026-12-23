ALTER TABLE public.gallery_stories
  ADD COLUMN sort_order integer;

COMMENT ON COLUMN public.gallery_stories.sort_order IS 'Optional manual Story order: ascending with NULL values last, then event_date and created_at descending.';