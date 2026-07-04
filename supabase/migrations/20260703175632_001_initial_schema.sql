/*
# LifeQuest Initial Database Schema

1. New Tables
- `profiles` - User profile data: life level, XP, streaks, avatar, settings
- `domains` - Growth domains (Knowledge, Fitness, etc.)
- `skills` - Skills within domains with XP and level tracking
- `sub_skills` - Sub-skills within skills
- `training_sessions` - Training session records with XP and AI feedback
- `achievements` - Achievement definitions and unlock status
- `boss_battles` - Monthly challenges with progress tracking
- `journal_entries` - Journal entries with AI insights
- `life_timeline` - Life milestone events
- `inventory_items` - Books, courses, projects tracking
- `daily_reviews` - Daily reflection records
- `weekly_reviews` - Weekly summary records
- `mentor_interactions` - AI mentor conversation history
- `mentor_configs` - AI mentor configuration templates

2. Security
- RLS enabled on all tables
- Policies allow anon + authenticated CRUD (single-tenant mode)
- user_id columns prepared for future multi-tenant migration

3. Important Notes
- All tables use UUID primary keys with gen_random_uuid()
- Timestamps use timestamptz with now() default
- JSON columns used for flexible metadata and configuration
- Indexes added for frequently queried columns
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  life_level integer NOT NULL DEFAULT 1,
  total_xp integer NOT NULL DEFAULT 0,
  current_streak integer NOT NULL DEFAULT 0,
  longest_streak integer NOT NULL DEFAULT 0,
  avatar_data jsonb NOT NULL DEFAULT '{"baseStyle":"default","accessories":[],"evolutionStage":1,"customColors":{}}'::jsonb,
  life_mission text,
  settings jsonb NOT NULL DEFAULT '{"theme":"dark","reducedMotion":false,"focusModeDefault":false,"dailyReviewReminder":true,"weeklyReviewDay":0,"defaultMentorId":"","customDomains":true,"showStreak":true,"showXpAnimations":true}'::jsonb,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_profiles" ON profiles;
CREATE POLICY "anon_crud_profiles" ON profiles
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Domains table
CREATE TABLE IF NOT EXISTS domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  icon text NOT NULL DEFAULT 'Circle',
  color text NOT NULL DEFAULT '#64748b',
  sort_order integer NOT NULL DEFAULT 0,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_custom boolean NOT NULL DEFAULT false,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE domains ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_domains" ON domains;
CREATE POLICY "anon_crud_domains" ON domains
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Skills table
CREATE TABLE IF NOT EXISTS skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id uuid NOT NULL REFERENCES domains(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  current_xp integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  icon text NOT NULL DEFAULT 'Star',
  color text NOT NULL DEFAULT '#64748b',
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_custom boolean NOT NULL DEFAULT false,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_skills" ON skills;
CREATE POLICY "anon_crud_skills" ON skills
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- SubSkills table
CREATE TABLE IF NOT EXISTS sub_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id uuid NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  current_xp integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  color text NOT NULL DEFAULT '#64748b',
  sort_order integer NOT NULL DEFAULT 0,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE sub_skills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_sub_skills" ON sub_skills;
CREATE POLICY "anon_crud_sub_skills" ON sub_skills
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Training Sessions table
CREATE TABLE IF NOT EXISTS training_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id uuid NOT NULL REFERENCES skills(id) ON DELETE SET NULL,
  sub_skill_id uuid REFERENCES sub_skills(id) ON DELETE SET NULL,
  activity_type text NOT NULL DEFAULT 'other',
  title text NOT NULL,
  description text,
  duration_minutes integer NOT NULL DEFAULT 0,
  difficulty integer NOT NULL DEFAULT 5,
  effort_rating integer NOT NULL DEFAULT 5,
  quality_rating integer NOT NULL DEFAULT 5,
  reflection text,
  xp_awarded integer NOT NULL DEFAULT 0,
  xp_breakdown jsonb NOT NULL DEFAULT '{"baseXp":0,"difficultyBonus":0,"effortBonus":0,"qualityBonus":0,"consistencyBonus":0,"reflectionBonus":0,"streakBonus":0,"total":0}'::jsonb,
  ai_feedback text,
  mentor_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE training_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_training_sessions" ON training_sessions;
CREATE POLICY "anon_crud_training_sessions" ON training_sessions
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  rarity text NOT NULL DEFAULT 'common',
  icon text NOT NULL DEFAULT 'Award',
  category text NOT NULL DEFAULT 'milestone',
  unlock_criteria jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_custom boolean NOT NULL DEFAULT false,
  unlocked_at timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_achievements" ON achievements;
CREATE POLICY "anon_crud_achievements" ON achievements
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Boss Battles table
CREATE TABLE IF NOT EXISTS boss_battles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  skill_ids uuid[] NOT NULL DEFAULT '{}'::uuid[],
  target_type text NOT NULL DEFAULT 'xp',
  target_value integer NOT NULL DEFAULT 1000,
  current_progress integer NOT NULL DEFAULT 0,
  health_percent integer NOT NULL DEFAULT 100,
  start_date timestamptz NOT NULL DEFAULT now(),
  end_date timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  status text NOT NULL DEFAULT 'active',
  rewards jsonb NOT NULL DEFAULT '{"xp":0,"achievements":[],"items":[],"customRewards":{}}'::jsonb,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE boss_battles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_boss_battles" ON boss_battles;
CREATE POLICY "anon_crud_boss_battles" ON boss_battles
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Journal Entries table
CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  content text NOT NULL,
  mood text,
  prompts jsonb NOT NULL DEFAULT '[]'::jsonb,
  ai_summary text,
  ai_insights jsonb NOT NULL DEFAULT '[]'::jsonb,
  linked_skills uuid[] NOT NULL DEFAULT '{}'::uuid[],
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_journal_entries" ON journal_entries;
CREATE POLICY "anon_crud_journal_entries" ON journal_entries
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Life Timeline table
CREATE TABLE IF NOT EXISTS life_timeline (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL DEFAULT 'milestone',
  title text NOT NULL,
  description text,
  icon text NOT NULL DEFAULT 'Star',
  category text NOT NULL DEFAULT 'milestone',
  importance integer NOT NULL DEFAULT 1,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE life_timeline ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_life_timeline" ON life_timeline;
CREATE POLICY "anon_crud_life_timeline" ON life_timeline
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Inventory Items table
CREATE TABLE IF NOT EXISTS inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_type text NOT NULL DEFAULT 'book',
  title text NOT NULL,
  description text,
  author text,
  status text NOT NULL DEFAULT 'not_started',
  progress_percent integer NOT NULL DEFAULT 0,
  start_date timestamptz,
  completion_date timestamptz,
  linked_skills uuid[] NOT NULL DEFAULT '{}'::uuid[],
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_inventory_items" ON inventory_items;
CREATE POLICY "anon_crud_inventory_items" ON inventory_items
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Daily Reviews table
CREATE TABLE IF NOT EXISTS daily_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL DEFAULT CURRENT_DATE,
  what_went_well text,
  what_challenged text,
  what_learned text,
  tomorrow_improvement text,
  ai_insights jsonb NOT NULL DEFAULT '[]'::jsonb,
  mood text,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE daily_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_daily_reviews" ON daily_reviews;
CREATE POLICY "anon_crud_daily_reviews" ON daily_reviews
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Weekly Reviews table
CREATE TABLE IF NOT EXISTS weekly_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  week_start_date date NOT NULL,
  biggest_improvement text,
  weakest_area text,
  strongest_area text,
  streaks_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  xp_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  ai_coaching text,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE weekly_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_weekly_reviews" ON weekly_reviews;
CREATE POLICY "anon_crud_weekly_reviews" ON weekly_reviews
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Mentor Interactions table
CREATE TABLE IF NOT EXISTS mentor_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mentor_id text NOT NULL,
  skill_id uuid REFERENCES skills(id) ON DELETE SET NULL,
  query text NOT NULL,
  response text,
  context jsonb NOT NULL DEFAULT '{}'::jsonb,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE mentor_interactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_mentor_interactions" ON mentor_interactions;
CREATE POLICY "anon_crud_mentor_interactions" ON mentor_interactions
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Mentor Configs table
CREATE TABLE IF NOT EXISTS mentor_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  domain_id uuid REFERENCES domains(id) ON DELETE SET NULL,
  personality text NOT NULL,
  expertise jsonb NOT NULL DEFAULT '[]'::jsonb,
  communication_style text NOT NULL DEFAULT 'coach',
  prompt_template text,
  greeting_message text,
  encouragement_style text,
  user_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE mentor_configs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_crud_mentor_configs" ON mentor_configs;
CREATE POLICY "anon_crud_mentor_configs" ON mentor_configs
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_skills_domain_id ON skills(domain_id);
CREATE INDEX IF NOT EXISTS idx_sub_skills_skill_id ON sub_skills(skill_id);
CREATE INDEX IF NOT EXISTS idx_training_sessions_skill_id ON training_sessions(skill_id);
CREATE INDEX IF NOT EXISTS idx_training_sessions_completed_at ON training_sessions(completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_journal_entries_created_at ON journal_entries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_life_timeline_occurred_at ON life_timeline(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_boss_battles_status ON boss_battles(status);
CREATE INDEX IF NOT EXISTS idx_achievements_unlocked ON achievements(unlocked_at);
CREATE INDEX IF NOT EXISTS idx_daily_reviews_date ON daily_reviews(date DESC);

-- Create triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_domains_updated_at
  BEFORE UPDATE ON domains
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_skills_updated_at
  BEFORE UPDATE ON skills
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sub_skills_updated_at
  BEFORE UPDATE ON sub_skills
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
