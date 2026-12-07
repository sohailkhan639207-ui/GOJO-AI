CREATE OR REPLACE FUNCTION public.initialize_gojo_workspace()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.departments (user_id, name, slug, description, sort_order) VALUES
    (NEW.id, 'Researcher', 'researcher', 'Finds timely, evidence-backed topics and audience demand.', 1),
    (NEW.id, 'Competitor Researcher', 'competitor-researcher', 'Studies competitor profiles, videos, outliers, and strategy shifts.', 2),
    (NEW.id, 'Script Writer & Hooks', 'script-hooks', 'Turns approved research into structured scripts and scored hooks.', 3),
    (NEW.id, 'Video Generator', 'video-generator', 'Builds storyboards, voices, avatars, scenes, and synchronized media.', 4),
    (NEW.id, 'Video Editor', 'video-editor', 'Refines pacing, captions, sound, transitions, thumbnails, and covers.', 5),
    (NEW.id, 'Approval Taker', 'approval-taker', 'Controls human review, scheduling, publishing, and analytics feedback.', 6)
  ON CONFLICT (user_id, slug) DO NOTHING;

  INSERT INTO public.agents (user_id, department_id, name, slug, purpose, inputs, outputs, provider_required)
  SELECT NEW.id, d.id, v.name, v.slug, v.purpose, v.inputs, v.outputs, v.provider_required
  FROM (VALUES
    ('researcher','Trend Spotter','trend-spotter','Surfaces emerging topics from configured sources without inventing trend data.',ARRAY['niche','regions','time window'],ARRAY['trend candidates','source links','evidence notes'],'ai'),
    ('researcher','Reddit Miner','reddit-miner','Finds recurring questions and language in relevant Reddit discussions.',ARRAY['subreddits','keywords','time window'],ARRAY['discussion excerpts','question clusters','source links'],'ai'),
    ('researcher','YouTube Scout','youtube-scout','Discovers relevant YouTube content through an authorized data source.',ARRAY['niche','channels','keywords'],ARRAY['video candidates','metadata','source links'],'ai'),
    ('researcher','Keyword Finder','keyword-finder','Builds a source-backed keyword set for the selected audience and niche.',ARRAY['seed topic','audience','market'],ARRAY['keyword clusters','intent labels','sources'],'ai'),
    ('researcher','Topic Ranker','topic-ranker','Ranks supplied topics using transparent criteria and available evidence.',ARRAY['topic candidates','ranking weights','evidence'],ARRAY['ranked shortlist','score rationale'],'ai'),
    ('competitor-researcher','Competitor Finder','competitor-finder','Finds comparable public creator or brand profiles for manual verification.',ARRAY['niche','platforms','audience'],ARRAY['competitor candidates','profile links'],'ai'),
    ('competitor-researcher','Profile Analyzer','profile-analyzer','Organizes verified public profile positioning and content patterns.',ARRAY['profile URLs','analysis criteria'],ARRAY['positioning summary','content pillars'],'ai'),
    ('competitor-researcher','Video Analyzer','video-analyzer','Extracts observable structure from supplied videos or transcripts.',ARRAY['video URLs','transcripts'],ARRAY['structure notes','observable patterns'],'ai'),
    ('competitor-researcher','Viral Outlier Finder','viral-outlier-finder','Flags statistically unusual supplied performance data without fabricating metrics.',ARRAY['verified video metrics','baseline window'],ARRAY['outlier list','comparison rationale'],'ai'),
    ('competitor-researcher','Strategy Tracker','strategy-tracker','Compares verified competitor snapshots over time to identify strategy changes.',ARRAY['competitor snapshots','comparison window'],ARRAY['change log','strategy observations'],'ai'),
    ('script-hooks','Style Learner','style-learner','Derives a style guide only from scripts and references the user supplies.',ARRAY['sample scripts','style rules'],ARRAY['style guide','phrase patterns'],'ai'),
    ('script-hooks','Script Writer','script-writer','Drafts a structured script from an approved topic and cited evidence.',ARRAY['topic brief','style guide','target duration'],ARRAY['script draft','scene beats'],'ai'),
    ('script-hooks','Hook Generator','hook-generator','Creates alternative opening hooks grounded in the supplied script.',ARRAY['script','audience','hook count'],ARRAY['hook candidates'],'ai'),
    ('script-hooks','Hook Scorer','hook-scorer','Scores supplied hooks against visible clarity, relevance, and specificity rubrics.',ARRAY['hook candidates','scoring rubric'],ARRAY['hook scores','score explanations'],'ai'),
    ('script-hooks','Fact Checker','fact-checker','Checks script claims against supplied sources and marks unsupported statements.',ARRAY['script','source documents'],ARRAY['claim review','citations','corrections needed'],'ai'),
    ('video-generator','AI Avatar','ai-avatar','Creates avatar footage only when a compatible media provider is configured.',ARRAY['script','avatar settings','aspect ratio'],ARRAY['avatar footage','generation metadata'],'ai'),
    ('video-generator','Voice Generator','voice-generator','Generates licensed narration only through a configured speech provider.',ARRAY['script','voice settings','language'],ARRAY['narration audio','timing metadata'],'ai'),
    ('video-generator','Scene Builder','scene-builder','Turns a script into an editable scene plan and, when configured, generated scenes.',ARRAY['script','visual direction','aspect ratio'],ARRAY['storyboard','scene assets'],'ai'),
    ('video-generator','B-Roll Finder','b-roll-finder','Finds licensed supporting footage from configured stock or private media sources.',ARRAY['scene plan','keywords','license rules'],ARRAY['B-roll candidates','license references'],'ai'),
    ('video-generator','Lip Sync Agent','lip-sync-agent','Synchronizes supplied avatar footage and narration with a configured media provider.',ARRAY['avatar footage','narration audio'],ARRAY['synchronized footage','alignment metadata'],'ai'),
    ('video-editor','Cut Agent','cut-agent','Proposes edits and removes pauses only from user-supplied media and timing data.',ARRAY['video asset','transcript timings','editing rules'],ARRAY['edit decision list','cut preview'],'ai'),
    ('video-editor','Caption Agent','caption-agent','Creates editable captions from a verified transcript and timing data.',ARRAY['video asset','transcript','caption style'],ARRAY['caption file','timed captions'],'ai'),
    ('video-editor','Sound Agent','sound-agent','Balances supplied audio and suggests licensed sound assets.',ARRAY['video asset','audio tracks','loudness target'],ARRAY['audio mix plan','sound cues'],'ai'),
    ('video-editor','Transition Agent','transition-agent','Proposes restrained transitions from the edit decision list.',ARRAY['edit decision list','transition rules'],ARRAY['transition plan','updated edit list'],'ai'),
    ('video-editor','Thumbnail & Cover Agent','thumbnail-cover-agent','Creates cover concepts from approved project assets when an image provider is configured.',ARRAY['project assets','title','brand rules'],ARRAY['cover candidates','export metadata'],'ai'),
    ('approval-taker','Approval Desk','approval-desk','Prepares previews for human review and records an explicit approval decision.',ARRAY['video preview','review checklist'],ARRAY['approval request','audit event'],'none'),
    ('approval-taker','Feedback Fixer','feedback-fixer','Maps reviewer comments into a clear revision plan without auto-approving changes.',ARRAY['review comments','video project'],ARRAY['revision tasks','updated draft'],'ai'),
    ('approval-taker','Scheduler','scheduler','Schedules only explicitly approved videos for selected social accounts.',ARRAY['approved video','social account','publish time'],ARRAY['scheduled publishing job'],'none'),
    ('approval-taker','Auto Uploader','auto-uploader','Uploads only through an official connected platform adapter; never simulates publication.',ARRAY['scheduled job','connected social account'],ARRAY['platform receipt','publication status'],'social'),
    ('approval-taker','Analytics Loop','analytics-loop','Imports verified platform metrics and turns them into evidence-backed feedback.',ARRAY['platform metrics','reporting window'],ARRAY['analytics snapshot','performance observations'],'social')
  ) AS v(department_slug, name, slug, purpose, inputs, outputs, provider_required)
  JOIN public.departments d ON d.user_id = NEW.id AND d.slug = v.department_slug
  ON CONFLICT (user_id, slug) DO NOTHING;

  INSERT INTO public.integrations (user_id, provider, category, display_name, config) VALUES
    (NEW.id, 'gemini', 'ai', 'Gemini', '{"model":"","freeFirst":true}'),
    (NEW.id, 'openrouter', 'ai', 'OpenRouter', '{"model":"","freeFirst":true}'),
    (NEW.id, 'openai', 'ai', 'OpenAI', '{"model":"","freeFirst":true}'),
    (NEW.id, 'youtube', 'social', 'YouTube', '{}'),
    (NEW.id, 'instagram', 'social', 'Instagram', '{}'),
    (NEW.id, 'facebook', 'social', 'Facebook', '{}'),
    (NEW.id, 'tiktok', 'social', 'TikTok', '{}'),
    (NEW.id, 'linkedin', 'social', 'LinkedIn', '{}'),
    (NEW.id, 'x', 'social', 'X', '{}')
  ON CONFLICT (user_id, provider) DO NOTHING;

  INSERT INTO public.social_accounts (user_id, platform) VALUES
    (NEW.id, 'youtube'), (NEW.id, 'instagram'), (NEW.id, 'facebook'),
    (NEW.id, 'tiktok'), (NEW.id, 'linkedin'), (NEW.id, 'x')
  ON CONFLICT (user_id, platform) DO NOTHING;

  INSERT INTO public.activity_logs (user_id, actor_id, action, entity_type, entity_id, metadata)
  VALUES (NEW.id, NEW.id, 'workspace.initialized', 'profile', NEW.id, '{"agents":30,"departments":6,"mode":"demo"}');

  RETURN NEW;
END
$$;

CREATE TRIGGER initialize_gojo_workspace_after_signup
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.initialize_gojo_workspace();

CREATE OR REPLACE FUNCTION public.enforce_parent_ownership()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_TABLE_NAME = 'agents' AND NOT EXISTS (SELECT 1 FROM public.departments r WHERE r.id = NEW.department_id AND r.user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'Department does not belong to this user';
  ELSIF TG_TABLE_NAME = 'scripts' AND NEW.topic_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.topics r WHERE r.id = NEW.topic_id AND r.user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'Topic does not belong to this user';
  ELSIF TG_TABLE_NAME = 'hooks' AND NOT EXISTS (SELECT 1 FROM public.scripts r WHERE r.id = NEW.script_id AND r.user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'Script does not belong to this user';
  ELSIF TG_TABLE_NAME = 'video_projects' AND NEW.script_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.scripts r WHERE r.id = NEW.script_id AND r.user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'Script does not belong to this user';
  ELSIF TG_TABLE_NAME = 'media_assets' THEN
    IF NEW.video_project_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.video_projects r WHERE r.id = NEW.video_project_id AND r.user_id = NEW.user_id) THEN
      RAISE EXCEPTION 'Video project does not belong to this user';
    END IF;
    IF NEW.storage_path NOT LIKE NEW.user_id::text || '/%' THEN
      RAISE EXCEPTION 'Media path must be inside the user private folder';
    END IF;
  ELSIF TG_TABLE_NAME = 'approvals' AND NOT EXISTS (SELECT 1 FROM public.video_projects r WHERE r.id = NEW.video_project_id AND r.user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'Video project does not belong to this user';
  ELSIF TG_TABLE_NAME = 'approval_comments' AND NOT EXISTS (SELECT 1 FROM public.approvals r WHERE r.id = NEW.approval_id AND r.user_id = NEW.user_id) THEN
    RAISE EXCEPTION 'Approval does not belong to this user';
  ELSIF TG_TABLE_NAME = 'analytics_snapshots' THEN
    IF NEW.social_account_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.social_accounts r WHERE r.id = NEW.social_account_id AND r.user_id = NEW.user_id) THEN
      RAISE EXCEPTION 'Social account does not belong to this user';
    END IF;
    IF NEW.publishing_job_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.publishing_jobs r WHERE r.id = NEW.publishing_job_id AND r.user_id = NEW.user_id) THEN
      RAISE EXCEPTION 'Publishing job does not belong to this user';
    END IF;
  ELSIF TG_TABLE_NAME = 'workflow_runs' THEN
    IF NEW.topic_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.topics r WHERE r.id = NEW.topic_id AND r.user_id = NEW.user_id) THEN
      RAISE EXCEPTION 'Topic does not belong to this user';
    END IF;
    IF NEW.video_project_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.video_projects r WHERE r.id = NEW.video_project_id AND r.user_id = NEW.user_id) THEN
      RAISE EXCEPTION 'Video project does not belong to this user';
    END IF;
  ELSIF TG_TABLE_NAME = 'agent_runs' THEN
    IF NOT EXISTS (SELECT 1 FROM public.agents r WHERE r.id = NEW.agent_id AND r.user_id = NEW.user_id) THEN
      RAISE EXCEPTION 'Agent does not belong to this user';
    END IF;
    IF NEW.workflow_run_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.workflow_runs r WHERE r.id = NEW.workflow_run_id AND r.user_id = NEW.user_id) THEN
      RAISE EXCEPTION 'Workflow run does not belong to this user';
    END IF;
  END IF;
  RETURN NEW;
END
$$;

CREATE TRIGGER validate_agent_parent BEFORE INSERT OR UPDATE ON public.agents FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();
CREATE TRIGGER validate_script_parent BEFORE INSERT OR UPDATE ON public.scripts FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();
CREATE TRIGGER validate_hook_parent BEFORE INSERT OR UPDATE ON public.hooks FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();
CREATE TRIGGER validate_video_parent BEFORE INSERT OR UPDATE ON public.video_projects FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();
CREATE TRIGGER validate_media_parent BEFORE INSERT OR UPDATE ON public.media_assets FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();
CREATE TRIGGER validate_approval_parent BEFORE INSERT OR UPDATE ON public.approvals FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();
CREATE TRIGGER validate_comment_parent BEFORE INSERT OR UPDATE ON public.approval_comments FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();
CREATE TRIGGER validate_analytics_parent BEFORE INSERT OR UPDATE ON public.analytics_snapshots FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();
CREATE TRIGGER validate_workflow_parent BEFORE INSERT OR UPDATE ON public.workflow_runs FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();
CREATE TRIGGER validate_agent_run_parent BEFORE INSERT OR UPDATE ON public.agent_runs FOR EACH ROW EXECUTE FUNCTION public.enforce_parent_ownership();