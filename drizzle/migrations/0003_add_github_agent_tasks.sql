CREATE TABLE public.github_agent_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  repository_name TEXT NOT NULL CHECK (repository_name ~ '^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$'),
  prompt TEXT NOT NULL CHECK (char_length(prompt) BETWEEN 8 AND 4000),
  mode TEXT NOT NULL DEFAULT 'demo' CHECK (mode IN ('demo', 'live')),
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'failed')),
  response TEXT NOT NULL,
  review_findings JSONB NOT NULL DEFAULT '[]'::jsonb,
  refactor_suggestions JSONB NOT NULL DEFAULT '[]'::jsonb,
  quality_gates JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.github_agent_tasks TO authenticated;
GRANT ALL ON public.github_agent_tasks TO service_role;

ALTER TABLE public.github_agent_tasks ENABLE ROW LEVEL SECURITY;

CREATE INDEX github_agent_tasks_user_created_idx ON public.github_agent_tasks (user_id, created_at DESC);

CREATE TRIGGER set_github_agent_tasks_updated_at
BEFORE UPDATE ON public.github_agent_tasks
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "Owners can read GitHub Agent tasks"
ON public.github_agent_tasks FOR SELECT TO authenticated
USING ((select auth.uid()) = user_id);

CREATE POLICY "Owners can create GitHub Agent tasks"
ON public.github_agent_tasks FOR INSERT TO authenticated
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Owners can update GitHub Agent tasks"
ON public.github_agent_tasks FOR UPDATE TO authenticated
USING ((select auth.uid()) = user_id)
WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Owners can delete GitHub Agent tasks"
ON public.github_agent_tasks FOR DELETE TO authenticated
USING ((select auth.uid()) = user_id);