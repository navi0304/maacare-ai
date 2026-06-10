/*
# Add per-question voice transcripts and sentiment scores to check_in_logs

1. Modified Tables
- `check_in_logs`
  - Add 9 voice transcript columns: v_sad_tearful, v_irritable, v_trouble_sleeping, v_concentration, v_appetite, v_anxious, v_guilt, v_bonding, v_suicide_attempt (text, nullable)
  - Add 9 sentiment score columns: s_sad_tearful, s_irritable, s_trouble_sleeping, s_concentration, s_appetite, s_anxious, s_guilt, s_bonding, s_suicide_attempt (numeric 0-100, nullable)
  - Add 9 sentiment category columns: sc_sad_tearful, sc_irritable, sc_trouble_sleeping, sc_concentration, sc_appetite, sc_anxious, sc_guilt, sc_bonding, sc_suicide_attempt (text, nullable - values: positive, neutral, negative)
  - Add overall sentiment_category (text, nullable)

2. Security
- No RLS changes needed - existing policies cover new columns.

3. Important Notes
  - Voice transcript columns store the text from speech-to-text for each question
  - Sentiment score columns (0-100) represent the emotional valence detected in the voice transcript
  - Sentiment category columns store the categorized label (positive/neutral/negative)
  - The existing voice_transcript column is retained for backward compatibility
*/

ALTER TABLE check_in_logs
  ADD COLUMN IF NOT EXISTS v_sad_tearful text,
  ADD COLUMN IF NOT EXISTS v_irritable text,
  ADD COLUMN IF NOT EXISTS v_trouble_sleeping text,
  ADD COLUMN IF NOT EXISTS v_concentration text,
  ADD COLUMN IF NOT EXISTS v_appetite text,
  ADD COLUMN IF NOT EXISTS v_anxious text,
  ADD COLUMN IF NOT EXISTS v_guilt text,
  ADD COLUMN IF NOT EXISTS v_bonding text,
  ADD COLUMN IF NOT EXISTS v_suicide_attempt text,
  ADD COLUMN IF NOT EXISTS s_sad_tearful numeric(5,2),
  ADD COLUMN IF NOT EXISTS s_irritable numeric(5,2),
  ADD COLUMN IF NOT EXISTS s_trouble_sleeping numeric(5,2),
  ADD COLUMN IF NOT EXISTS s_concentration numeric(5,2),
  ADD COLUMN IF NOT EXISTS s_appetite numeric(5,2),
  ADD COLUMN IF NOT EXISTS s_anxious numeric(5,2),
  ADD COLUMN IF NOT EXISTS s_guilt numeric(5,2),
  ADD COLUMN IF NOT EXISTS s_bonding numeric(5,2),
  ADD COLUMN IF NOT EXISTS s_suicide_attempt numeric(5,2),
  ADD COLUMN IF NOT EXISTS sc_sad_tearful text,
  ADD COLUMN IF NOT EXISTS sc_irritable text,
  ADD COLUMN IF NOT EXISTS sc_trouble_sleeping text,
  ADD COLUMN IF NOT EXISTS sc_concentration text,
  ADD COLUMN IF NOT EXISTS sc_appetite text,
  ADD COLUMN IF NOT EXISTS sc_anxious text,
  ADD COLUMN IF NOT EXISTS sc_guilt text,
  ADD COLUMN IF NOT EXISTS sc_bonding text,
  ADD COLUMN IF NOT EXISTS sc_suicide_attempt text,
  ADD COLUMN IF NOT EXISTS sentiment_category text;
