CREATE OR REPLACE FUNCTION public.enforce_parent_ownership() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r jsonb := to_jsonb(NEW); owner uuid := (r->>'user_id')::uuid;
BEGIN
CASE TG_TABLE_NAME
WHEN 'agents' THEN
 IF NOT EXISTS(SELECT 1 FROM public.departments p WHERE p.id=(r->>'department_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Department does not belong to this user'; END IF;
WHEN 'scripts' THEN
 IF r->>'topic_id' IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.topics p WHERE p.id=(r->>'topic_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Topic does not belong to this user'; END IF;
WHEN 'hooks' THEN
 IF NOT EXISTS(SELECT 1 FROM public.scripts p WHERE p.id=(r->>'script_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Script does not belong to this user'; END IF;
WHEN 'video_projects' THEN
 IF r->>'script_id' IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.scripts p WHERE p.id=(r->>'script_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Script does not belong to this user'; END IF;
WHEN 'media_assets' THEN
 IF r->>'video_project_id' IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.video_projects p WHERE p.id=(r->>'video_project_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Video project does not belong to this user'; END IF;
 IF r->>'storage_path' NOT LIKE owner::text || '/%' THEN RAISE EXCEPTION 'Media path must be inside the user private folder'; END IF;
WHEN 'approvals' THEN
 IF NOT EXISTS(SELECT 1 FROM public.video_projects p WHERE p.id=(r->>'video_project_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Video project does not belong to this user'; END IF;
WHEN 'approval_comments' THEN
 IF NOT EXISTS(SELECT 1 FROM public.approvals p WHERE p.id=(r->>'approval_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Approval does not belong to this user'; END IF;
WHEN 'analytics_snapshots' THEN
 IF r->>'social_account_id' IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.social_accounts p WHERE p.id=(r->>'social_account_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Social account does not belong to this user'; END IF;
 IF r->>'publishing_job_id' IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.publishing_jobs p WHERE p.id=(r->>'publishing_job_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Publishing job does not belong to this user'; END IF;
WHEN 'workflow_runs' THEN
 IF r->>'topic_id' IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.topics p WHERE p.id=(r->>'topic_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Topic does not belong to this user'; END IF;
 IF r->>'video_project_id' IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.video_projects p WHERE p.id=(r->>'video_project_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Video project does not belong to this user'; END IF;
WHEN 'agent_runs' THEN
 IF NOT EXISTS(SELECT 1 FROM public.agents p WHERE p.id=(r->>'agent_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Agent does not belong to this user'; END IF;
 IF r->>'workflow_run_id' IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.workflow_runs p WHERE p.id=(r->>'workflow_run_id')::uuid AND p.user_id=owner) THEN RAISE EXCEPTION 'Workflow run does not belong to this user'; END IF;
ELSE NULL;
END CASE;
RETURN NEW;
END $$;