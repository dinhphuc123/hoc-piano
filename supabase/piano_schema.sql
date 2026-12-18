CREATE TABLE IF NOT EXISTS public.piano_songs (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  level TEXT DEFAULT 'Cấp độ 1',
  key_sig TEXT DEFAULT 'C',
  bpm INT DEFAULT 80,
  beats_per_bar INT DEFAULT 4,
  has_swing BOOLEAN DEFAULT false,
  sections JSONB DEFAULT '[]'::jsonb,
  chords JSONB DEFAULT '[]'::jsonb,
  guide_left JSONB DEFAULT '[]'::jsonb,
  guide_right JSONB DEFAULT '[]'::jsonb,
  bars JSONB DEFAULT '[]'::jsonb,
  created_by TEXT DEFAULT 'tieudinhphuc.dtntbt@gmail.com',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.piano_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  song_id TEXT NOT NULL,
  best_accuracy INT DEFAULT 0,
  best_stars INT DEFAULT 0,
  practice_minutes INT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, song_id)
);

ALTER TABLE public.piano_songs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.piano_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read piano_songs" ON public.piano_songs;
CREATE POLICY "Public read piano_songs" ON public.piano_songs FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin write piano_songs" ON public.piano_songs;
CREATE POLICY "Admin write piano_songs" ON public.piano_songs FOR ALL
  USING (EXISTS (SELECT 1 FROM public.app_admins WHERE lower(email) = lower(auth.jwt() ->> 'email')))
  WITH CHECK (EXISTS (SELECT 1 FROM public.app_admins WHERE lower(email) = lower(auth.jwt() ->> 'email')));

DROP POLICY IF EXISTS "Users manage own piano_progress" ON public.piano_progress;
CREATE POLICY "Users manage own piano_progress" ON public.piano_progress FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT ON public.piano_songs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.piano_songs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.piano_progress TO authenticated;
