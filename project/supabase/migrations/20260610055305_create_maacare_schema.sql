/*
# MaaCare AI - Complete Database Schema

1. New Tables
- `mothers` - Mother profile details including personal info, medical history, and pregnancy data
  - id (uuid, PK, defaults to auth.uid())
  - full_name, age, email, phone_number, pregnancy_month, delivery_date
  - address, height, weight, blood_group
  - diabetes, hypertension, thyroid, cholesterol (boolean medical flags)
  - anxiety_history, depression_history, sleep_disorders (boolean mental health flags)
  - profile_completion (integer percentage 0-100)
  - created_at, updated_at

- `guardians` - Guardian details linked to mothers
  - id (uuid, PK)
  - mother_id (uuid, FK to mothers)
  - guardian_name, relationship, email, phone_number
  - verification_status (enum: pending, verified, rejected)
  - created_at, updated_at

- `check_in_logs` - Daily check-in records with questionnaire responses and AI scores
  - id (uuid, PK)
  - mother_id (uuid, FK to mothers)
  - date, time
  - q_sad_tearful, q_irritable, q_trouble_sleeping, q_concentration, q_appetite
  - q_anxious, q_guilt, q_bonding, q_suicide_attempt (questionnaire responses)
  - additional_notes (text reflection)
  - voice_transcript (text from voice input)
  - sentiment_score, depression_score, recovery_score (numeric scores 0-100)
  - risk_level (enum: low, moderate, high)
  - confidence_score (numeric 0-100)
  - created_at

- `notifications` - User notifications
  - id (uuid, PK)
  - mother_id (uuid, FK to mothers)
  - type, title, message
  - read (boolean)
  - created_at

2. Security
- Enable RLS on all tables
- Owner-scoped CRUD policies for mothers (auth.uid() = id)
- Guardian access scoped through mother ownership
- Check-in logs scoped through mother ownership
- Notifications scoped through mother ownership
*/

-- Create enums
DO $$ BEGIN
  CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE risk_level AS ENUM ('low', 'moderate', 'high');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Mothers table
CREATE TABLE IF NOT EXISTS mothers (
  id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  age integer,
  email text UNIQUE,
  phone_number text,
  pregnancy_month integer,
  delivery_date date,
  address text,
  height numeric(5,2),
  weight numeric(5,2),
  blood_group text,
  diabetes boolean DEFAULT false,
  hypertension boolean DEFAULT false,
  thyroid boolean DEFAULT false,
  cholesterol boolean DEFAULT false,
  anxiety_history boolean DEFAULT false,
  depression_history boolean DEFAULT false,
  sleep_disorders boolean DEFAULT false,
  profile_completion integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE mothers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_mother" ON mothers;
CREATE POLICY "select_own_mother" ON mothers FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_mother" ON mothers;
CREATE POLICY "insert_own_mother" ON mothers FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_mother" ON mothers;
CREATE POLICY "update_own_mother" ON mothers FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_mother" ON mothers;
CREATE POLICY "delete_own_mother" ON mothers FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Guardians table
CREATE TABLE IF NOT EXISTS guardians (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id uuid NOT NULL REFERENCES mothers(id) ON DELETE CASCADE,
  guardian_name text NOT NULL,
  relationship text NOT NULL,
  email text,
  phone_number text,
  verification_status verification_status DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE guardians ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_guardians" ON guardians;
CREATE POLICY "select_own_guardians" ON guardians FOR SELECT
  TO authenticated USING (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = guardians.mother_id AND mothers.id = auth.uid()));

DROP POLICY IF EXISTS "insert_own_guardians" ON guardians;
CREATE POLICY "insert_own_guardians" ON guardians FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = guardians.mother_id AND mothers.id = auth.uid()));

DROP POLICY IF EXISTS "update_own_guardians" ON guardians;
CREATE POLICY "update_own_guardians" ON guardians FOR UPDATE
  TO authenticated USING (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = guardians.mother_id AND mothers.id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = guardians.mother_id AND mothers.id = auth.uid()));

DROP POLICY IF EXISTS "delete_own_guardians" ON guardians;
CREATE POLICY "delete_own_guardians" ON guardians FOR DELETE
  TO authenticated USING (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = guardians.mother_id AND mothers.id = auth.uid()));

-- Check-in logs table
CREATE TABLE IF NOT EXISTS check_in_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id uuid NOT NULL REFERENCES mothers(id) ON DELETE CASCADE,
  date date DEFAULT CURRENT_DATE,
  time time DEFAULT CURRENT_TIME,
  q_sad_tearful text,
  q_irritable text,
  q_trouble_sleeping text,
  q_concentration text,
  q_appetite text,
  q_anxious text,
  q_guilt text,
  q_bonding text,
  q_suicide_attempt text,
  additional_notes text,
  voice_transcript text,
  sentiment_score numeric(5,2) DEFAULT 0,
  depression_score numeric(5,2) DEFAULT 0,
  recovery_score numeric(5,2) DEFAULT 0,
  risk_level risk_level DEFAULT 'low',
  confidence_score numeric(5,2) DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE check_in_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_logs" ON check_in_logs;
CREATE POLICY "select_own_logs" ON check_in_logs FOR SELECT
  TO authenticated USING (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = check_in_logs.mother_id AND mothers.id = auth.uid()));

DROP POLICY IF EXISTS "insert_own_logs" ON check_in_logs;
CREATE POLICY "insert_own_logs" ON check_in_logs FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = check_in_logs.mother_id AND mothers.id = auth.uid()));

DROP POLICY IF EXISTS "update_own_logs" ON check_in_logs;
CREATE POLICY "update_own_logs" ON check_in_logs FOR UPDATE
  TO authenticated USING (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = check_in_logs.mother_id AND mothers.id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = check_in_logs.mother_id AND mothers.id = auth.uid()));

DROP POLICY IF EXISTS "delete_own_logs" ON check_in_logs;
CREATE POLICY "delete_own_logs" ON check_in_logs FOR DELETE
  TO authenticated USING (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = check_in_logs.mother_id AND mothers.id = auth.uid()));

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id uuid NOT NULL REFERENCES mothers(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_notifications" ON notifications;
CREATE POLICY "select_own_notifications" ON notifications FOR SELECT
  TO authenticated USING (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = notifications.mother_id AND mothers.id = auth.uid()));

DROP POLICY IF EXISTS "insert_own_notifications" ON notifications;
CREATE POLICY "insert_own_notifications" ON notifications FOR INSERT
  TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = notifications.mother_id AND mothers.id = auth.uid()));

DROP POLICY IF EXISTS "update_own_notifications" ON notifications;
CREATE POLICY "update_own_notifications" ON notifications FOR UPDATE
  TO authenticated USING (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = notifications.mother_id AND mothers.id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = notifications.mother_id AND mothers.id = auth.uid()));

DROP POLICY IF EXISTS "delete_own_notifications" ON notifications;
CREATE POLICY "delete_own_notifications" ON notifications FOR DELETE
  TO authenticated USING (EXISTS (SELECT 1 FROM mothers WHERE mothers.id = notifications.mother_id AND mothers.id = auth.uid()));

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_guardians_mother_id ON guardians(mother_id);
CREATE INDEX IF NOT EXISTS idx_check_in_logs_mother_id ON check_in_logs(mother_id);
CREATE INDEX IF NOT EXISTS idx_check_in_logs_date ON check_in_logs(date);
CREATE INDEX IF NOT EXISTS idx_notifications_mother_id ON notifications(mother_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(mother_id, read);
