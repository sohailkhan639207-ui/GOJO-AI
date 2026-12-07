CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  avatar_url text,
  job_title text,
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can select own profile" ON public.profiles FOR SELECT TO authenticated USING ((select auth.uid()) = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);
CREATE POLICY "Users can delete own profile" ON public.profiles FOR DELETE TO authenticated USING ((select auth.uid()) = id);

CREATE TABLE public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  description text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, slug)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.departments TO authenticated;
GRANT ALL ON public.departments TO service_role;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  department_id uuid NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  purpose text NOT NULL,
  inputs text[] NOT NULL DEFAULT '{}',
  outputs text[] NOT NULL DEFAULT '{}',
  enabled boolean NOT NULL DEFAULT true,
  status text NOT NULL DEFAULT 'idle' CHECK (status IN ('idle','running','success','error','provider_required','disabled')),
  provider_required text NOT NULL DEFAULT 'ai' CHECK (provider_required IN ('none','ai','social','storage')),
  config jsonb NOT NULL DEFAULT '{"mode":"demo"}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, slug)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agents TO authenticated;
GRANT ALL ON public.agents TO service_role;
ALTER TABLE public.agents ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  source text NOT NULL DEFAULT 'manual',
  status text NOT NULL DEFAULT 'discovered' CHECK (status IN ('discovered','shortlisted','rejected','used')),
  score numeric,
  rationale text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.topics TO authenticated;
GRANT ALL ON public.topics TO service_role;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.competitor_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform text NOT NULL,
  handle text NOT NULL,
  profile_url text,
  notes text,
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_researched_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, platform, handle)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.competitor_profiles TO authenticated;
GRANT ALL ON public.competitor_profiles TO service_role;
ALTER TABLE public.competitor_profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.scripts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  topic_id uuid REFERENCES public.topics(id) ON DELETE SET NULL,
  title text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','fact_check','ready','archived')),
  fact_check_status text NOT NULL DEFAULT 'unchecked' CHECK (fact_check_status IN ('unchecked','needs_review','verified')),
  fact_check_notes text,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.scripts TO authenticated;
GRANT ALL ON public.scripts TO service_role;
ALTER TABLE public.scripts ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.hooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  script_id uuid NOT NULL REFERENCES public.scripts(id) ON DELETE CASCADE,
  text text NOT NULL,
  score numeric,
  selected boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hooks TO authenticated;
GRANT ALL ON public.hooks TO service_role;
ALTER TABLE public.hooks ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.video_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  script_id uuid REFERENCES public.scripts(id) ON DELETE SET NULL,
  title text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','storyboard','editing','preview','pending_approval','approved','changes_requested','rejected','scheduled','published')),
  storyboard jsonb NOT NULL DEFAULT '[]'::jsonb,
  edit_decision_list jsonb NOT NULL DEFAULT '{}'::jsonb,
  preview_asset_path text,
  demo_mode boolean NOT NULL DEFAULT true,
  scheduled_for timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.video_projects TO authenticated;
GRANT ALL ON public.video_projects TO service_role;
ALTER TABLE public.video_projects ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  video_project_id uuid REFERENCES public.video_projects(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('video','image','audio','caption','thumbnail')),
  storage_path text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_assets TO authenticated;
GRANT ALL ON public.media_assets TO service_role;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  video_project_id uuid NOT NULL REFERENCES public.video_projects(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','changes_requested','rejected')),
  decided_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (video_project_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.approvals TO authenticated;
GRANT ALL ON public.approvals TO service_role;
ALTER TABLE public.approvals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.approval_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  approval_id uuid NOT NULL REFERENCES public.approvals(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(trim(body)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.approval_comments TO authenticated;
GRANT ALL ON public.approval_comments TO service_role;
ALTER TABLE public.approval_comments ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.social_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform text NOT NULL CHECK (platform IN ('youtube','instagram','facebook','tiktok','linkedin','x')),
  account_handle text,
  external_account_id text,
  status text NOT NULL DEFAULT 'disconnected' CHECK (status IN ('disconnected','pending','connected','error')),
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  connected_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, platform)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.social_accounts TO authenticated;
GRANT ALL ON public.social_accounts TO service_role;
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  provider text NOT NULL,
  category text NOT NULL CHECK (category IN ('ai','social')),
  display_name text NOT NULL,
  status text NOT NULL DEFAULT 'not_configured' CHECK (status IN ('not_configured','configured','error')),
  credential_configured boolean NOT NULL DEFAULT false,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  actual_cost_usd numeric(12,4) NOT NULL DEFAULT 0 CHECK (actual_cost_usd >= 0),
  currency text NOT NULL DEFAULT 'USD',
  last_health_check_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, provider)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.integrations TO authenticated;
GRANT ALL ON public.integrations TO service_role;
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.analytics_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  social_account_id uuid REFERENCES public.social_accounts(id) ON DELETE CASCADE,
  publishing_job_id uuid,
  source text NOT NULL DEFAULT 'official_api',
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  captured_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.analytics_snapshots TO authenticated;
GRANT ALL ON public.analytics_snapshots TO service_role;
ALTER TABLE public.analytics_snapshots ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.workflow_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  topic_id uuid REFERENCES public.topics(id) ON DELETE SET NULL,
  video_project_id uuid REFERENCES public.video_projects(id) ON DELETE SET NULL,
  mode text NOT NULL DEFAULT 'demo' CHECK (mode IN ('demo','live')),
  status text NOT NULL DEFAULT 'idle' CHECK (status IN ('idle','running','waiting_approval','completed','failed','blocked')),
  current_stage text NOT NULL DEFAULT 'research',
  stages jsonb NOT NULL DEFAULT '[]'::jsonb,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workflow_runs TO authenticated;
GRANT ALL ON public.workflow_runs TO service_role;
ALTER TABLE public.workflow_runs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.agent_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  agent_id uuid NOT NULL REFERENCES public.agents(id) ON DELETE CASCADE,
  workflow_run_id uuid REFERENCES public.workflow_runs(id) ON DELETE SET NULL,
  mode text NOT NULL DEFAULT 'demo' CHECK (mode IN ('demo','live')),
  status text NOT NULL DEFAULT 'completed' CHECK (status IN ('queued','running','completed','failed','not_configured')),
  input jsonb NOT NULL DEFAULT '{}'::jsonb,
  output jsonb NOT NULL DEFAULT '{}'::jsonb,
  actual_cost_usd numeric(12,4) NOT NULL DEFAULT 0 CHECK (actual_cost_usd >= 0),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.agent_runs TO authenticated;
GRANT ALL ON public.agent_runs TO service_role;
ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.publishing_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  video_project_id uuid NOT NULL REFERENCES public.video_projects(id) ON DELETE CASCADE,
  approval_id uuid NOT NULL REFERENCES public.approvals(id) ON DELETE RESTRICT,
  social_account_id uuid NOT NULL REFERENCES public.social_accounts(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','queued','processing','published','failed','blocked')),
  scheduled_for timestamptz NOT NULL,
  published_at timestamptz,
  external_post_id text,
  error_message text,
  idempotency_key text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.publishing_jobs TO authenticated;
GRANT ALL ON public.publishing_jobs TO service_role;
ALTER TABLE public.publishing_jobs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.analytics_snapshots
  ADD CONSTRAINT analytics_snapshots_publishing_job_fk
  FOREIGN KEY (publishing_job_id) REFERENCES public.publishing_jobs(id) ON DELETE CASCADE;

CREATE TABLE public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  level text NOT NULL DEFAULT 'info' CHECK (level IN ('info','warning','error')),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activity_logs TO authenticated;
GRANT ALL ON public.activity_logs TO service_role;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

DO $policies$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['departments','agents','topics','competitor_profiles','scripts','hooks','video_projects','media_assets','approvals','approval_comments','social_accounts','integrations','analytics_snapshots','workflow_runs','agent_runs','publishing_jobs','activity_logs']
  LOOP
    EXECUTE format('CREATE POLICY "Users can select own rows" ON public.%I FOR SELECT TO authenticated USING ((select auth.uid()) = user_id)', table_name);
    EXECUTE format('CREATE POLICY "Users can insert own rows" ON public.%I FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id)', table_name);
    EXECUTE format('CREATE POLICY "Users can update own rows" ON public.%I FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id)', table_name);
    EXECUTE format('CREATE POLICY "Users can delete own rows" ON public.%I FOR DELETE TO authenticated USING ((select auth.uid()) = user_id)', table_name);
  END LOOP;
END
$policies$;

CREATE INDEX departments_user_order_idx ON public.departments (user_id, sort_order);
CREATE INDEX agents_user_department_idx ON public.agents (user_id, department_id);
CREATE INDEX topics_user_created_idx ON public.topics (user_id, created_at DESC);
CREATE INDEX competitor_profiles_user_idx ON public.competitor_profiles (user_id, created_at DESC);
CREATE INDEX scripts_user_created_idx ON public.scripts (user_id, created_at DESC);
CREATE INDEX scripts_topic_idx ON public.scripts (topic_id);
CREATE INDEX hooks_script_idx ON public.hooks (script_id);
CREATE INDEX hooks_user_idx ON public.hooks (user_id, created_at DESC);
CREATE INDEX video_projects_user_created_idx ON public.video_projects (user_id, created_at DESC);
CREATE INDEX video_projects_script_idx ON public.video_projects (script_id);
CREATE INDEX media_assets_user_project_idx ON public.media_assets (user_id, video_project_id);
CREATE INDEX approvals_user_status_idx ON public.approvals (user_id, status, created_at DESC);
CREATE INDEX approval_comments_approval_idx ON public.approval_comments (approval_id, created_at DESC);
CREATE INDEX approval_comments_user_idx ON public.approval_comments (user_id, created_at DESC);
CREATE INDEX social_accounts_user_idx ON public.social_accounts (user_id, platform);
CREATE INDEX integrations_user_idx ON public.integrations (user_id, category);
CREATE INDEX analytics_snapshots_user_captured_idx ON public.analytics_snapshots (user_id, captured_at DESC);
CREATE INDEX analytics_snapshots_job_idx ON public.analytics_snapshots (publishing_job_id);
CREATE INDEX workflow_runs_user_created_idx ON public.workflow_runs (user_id, created_at DESC);
CREATE INDEX agent_runs_agent_created_idx ON public.agent_runs (agent_id, created_at DESC);
CREATE INDEX agent_runs_user_created_idx ON public.agent_runs (user_id, created_at DESC);
CREATE INDEX agent_runs_workflow_idx ON public.agent_runs (workflow_run_id);
CREATE INDEX publishing_jobs_user_schedule_idx ON public.publishing_jobs (user_id, scheduled_for);
CREATE INDEX publishing_jobs_video_idx ON public.publishing_jobs (video_project_id);
CREATE INDEX activity_logs_user_created_idx ON public.activity_logs (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END
$$;

DO $triggers$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['profiles','departments','agents','topics','competitor_profiles','scripts','hooks','video_projects','approvals','social_accounts','integrations','workflow_runs','publishing_jobs']
  LOOP
    EXECUTE format('CREATE TRIGGER set_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', table_name, table_name);
  END LOOP;
END
$triggers$;

CREATE OR REPLACE FUNCTION public.enforce_publishing_approval()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  valid_approval boolean;
  valid_account boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.approvals a
    JOIN public.video_projects v ON v.id = a.video_project_id
    WHERE a.id = NEW.approval_id
      AND a.video_project_id = NEW.video_project_id
      AND a.status = 'approved'
      AND a.user_id = NEW.user_id
      AND v.user_id = NEW.user_id
  ) INTO valid_approval;

  IF NOT valid_approval THEN
    RAISE EXCEPTION 'Publishing blocked: explicit approval is required for this video project';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.social_accounts s
    WHERE s.id = NEW.social_account_id AND s.user_id = NEW.user_id
  ) INTO valid_account;

  IF NOT valid_account THEN
    RAISE EXCEPTION 'Publishing blocked: social account does not belong to this user';
  END IF;

  IF NEW.status IN ('queued','processing','published') AND NOT EXISTS (
    SELECT 1 FROM public.social_accounts s
    WHERE s.id = NEW.social_account_id AND s.user_id = NEW.user_id AND s.status = 'connected'
  ) THEN
    RAISE EXCEPTION 'Publishing blocked: connect the social account with official credentials first';
  END IF;

  IF NEW.status = 'published' AND NEW.published_at IS NULL THEN
    RAISE EXCEPTION 'Publishing blocked: verified platform publication timestamp is required';
  END IF;

  RETURN NEW;
END
$$;
CREATE TRIGGER enforce_publishing_approval_gate
BEFORE INSERT OR UPDATE ON public.publishing_jobs
FOR EACH ROW EXECUTE FUNCTION public.enforce_publishing_approval();

CREATE OR REPLACE FUNCTION public.record_audit_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  event_action text;
BEGIN
  IF TG_TABLE_NAME = 'approvals' THEN
    event_action := 'approval.' || NEW.status;
  ELSIF TG_TABLE_NAME = 'approval_comments' THEN
    event_action := 'approval.comment_added';
  ELSIF TG_TABLE_NAME = 'agent_runs' THEN
    event_action := 'agent_run.' || NEW.status;
  ELSE
    event_action := 'publishing.' || NEW.status;
  END IF;

  INSERT INTO public.activity_logs (user_id, actor_id, action, entity_type, entity_id, metadata)
  VALUES (NEW.user_id, NEW.user_id, event_action, TG_TABLE_NAME, NEW.id, jsonb_build_object('operation', TG_OP));
  RETURN NEW;
END
$$;
CREATE TRIGGER audit_approval_event AFTER INSERT OR UPDATE OF status ON public.approvals FOR EACH ROW EXECUTE FUNCTION public.record_audit_event();
CREATE TRIGGER audit_comment_event AFTER INSERT ON public.approval_comments FOR EACH ROW EXECUTE FUNCTION public.record_audit_event();
CREATE TRIGGER audit_agent_run_event AFTER INSERT ON public.agent_runs FOR EACH ROW EXECUTE FUNCTION public.record_audit_event();
CREATE TRIGGER audit_publishing_event AFTER INSERT OR UPDATE OF status ON public.publishing_jobs FOR EACH ROW EXECUTE FUNCTION public.record_audit_event();

CREATE POLICY "Users can read own private media" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'gojo-media' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users can upload own private media" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'gojo-media' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users can update own private media" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'gojo-media' AND (storage.foldername(name))[1] = (select auth.uid())::text)
WITH CHECK (bucket_id = 'gojo-media' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY "Users can delete own private media" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'gojo-media' AND (storage.foldername(name))[1] = (select auth.uid())::text);