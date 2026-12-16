# GOJO AI — Cloud Run deployment and API connection

This deploys only the Python Google ADK service. The existing React/TanStack website remains on its current frontend host. The website already contains an authenticated server-side bridge in `runAgentTest`; after deployment, set its server-side `GOJO_ADK_SERVICE_URL` to the Cloud Run service URL.

## What this deployment does

- Builds `backend/Dockerfile` and runs the FastAPI service on Cloud Run.
- Keeps the existing Supabase bearer-token verification and owner-scoped access checks.
- Publishes a public HTTPS service URL. `/health` and the static `/v1/registry` are public; private run and publishing-check endpoints still require a valid signed-in GOJO bearer token.
- Starts with Gemini calls disabled. Live Gemini drafting requires the separate explicit opt-in and a Secret Manager key.
- Does not connect YouTube/Instagram, generate AI video, or publish posts. The publishing gate remains fail-closed.

## Cloud Run scaling and cost behavior

The workflow uses **minimum instances = 0**, maximum instances = 2, and request-based autoscaling. This keeps the service available to receive requests at any time while allowing idle instances to stop; the first request after idle may have a cold start. It is not an always-warm 24-hour process.

Keeping one or more instances warm requires a non-zero minimum instance setting and can incur ongoing charges even while idle. Cloud Run minimum instances are a best-effort warm-capacity setting, not an absolute uptime guarantee. Do not raise the minimum or enable billing without an adult account holder reviewing the current Google Cloud costs and approving them.

References:
- https://cloud.google.com/run/docs/configuring/min-instances
- https://cloud.google.com/run/docs/configuring/max-instances
- https://cloud.google.com/run/docs/deploying-source-code

## One-time Google Cloud setup

An adult account holder who manages the Google Cloud project should complete the billing and IAM steps. Do not add payment details or enable paid services without their approval.

1. Select the intended Google Cloud project. Enable the Cloud Run Admin, Cloud Build, Artifact Registry, IAM Credentials, and Security Token Service APIs.
2. Create a runtime service account (for example, `gojo-adk-runtime`). This is the identity used by the running container.
3. Create a Secret Manager secret for the existing GOJO Supabase publishable key. Do not use a Supabase service-role/secret key. If Gemini is being enabled, create a separate Secret Manager secret for the Google AI Studio API key.
4. Grant the runtime service account `Secret Manager Secret Accessor` on only those specific secrets it needs.
5. Create a separate deployer service account for GitHub Actions. Grant it the minimum roles required by your organization to deploy Cloud Run from source (Cloud Run Admin, Cloud Build build permissions, Artifact Registry writer, Service Usage Consumer) and `Service Account User` on the runtime service account.
6. Configure Workload Identity Federation for GitHub Actions. Trust only this repository and the `main` branch:
   - Repository: `sohailkhan639207-ui/GOJO-AI`
   - Branch ref: `refs/heads/main`
   - GitHub issuer: `https://token.actions.githubusercontent.com`
   - Map `google.subject=assertion.sub` and `attribute.repository=assertion.repository`.
   - Provider condition: `assertion.repository == 'sohailkhan639207-ui/GOJO-AI' && assertion.ref == 'refs/heads/main'`.
   - Allow that repository identity to impersonate the deployer service account using `roles/iam.workloadIdentityUser`.
7. In GitHub repository Settings → Secrets and variables → Actions → Secrets, add:
   - `GCP_WORKLOAD_IDENTITY_PROVIDER`: full Workload Identity Provider resource name.
   - `GCP_DEPLOYER_SERVICE_ACCOUNT`: deployer service account email.
8. Confirm that the Cloud Run runtime service account can access the Secret Manager secrets created in step 3.

GitHub Actions uses short-lived OIDC credentials; do not create or store a downloadable Google service-account key. Google reference: https://cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines

## Deploy from GitHub

After this branch has been reviewed and merged into `main`:

1. Open the repository's **Actions** tab.
2. Select **Deploy GOJO ADK to Cloud Run** and choose **Run workflow** on `main`.
3. Enter:
   - `project_id`: the Google Cloud project ID.
   - `region`: use `asia-south1` for Mumbai unless the account owner chooses another supported region.
   - `gojo_auth_url`: the existing GOJO Supabase project URL.
   - `website_origin`: the exact HTTPS origin of the deployed GOJO website, without a trailing slash or path.
   - `runtime_service_account`: the runtime service account email.
   - `auth_public_key_secret`: the Secret Manager secret name holding the Supabase publishable key.
   - `enable_live_ai`: leave **false** for the first deployment.
4. Run the workflow. It prints the Cloud Run service URL after a successful deployment.

To enable live Gemini text drafting later, first add the Google AI Studio API key to Secret Manager, grant the runtime service account access to that one secret, then run the workflow with `enable_live_ai=true`, the Gemini secret name, and a supported Gemini model. Review quotas and costs first. Never put API-key values in workflow inputs, source code, the browser, or chat.

## Connect the website

In the existing website host's **server-side environment variables** (not a `VITE_*` browser variable), set:

```env
GOJO_ADK_SERVICE_URL=https://YOUR-CLOUD-RUN-SERVICE-URL
```

Keep the existing website Supabase settings unchanged. Rebuild/redeploy the website after saving the variable if the host requires it.

The server-side website function forwards the signed-in user's Supabase bearer token to `POST /v1/run`. The ADK service independently validates that token. Test by signing in, opening an agent marked as text-supported, and submitting a short brief. A successful response is a real Gemini text draft marked for human review; it is not verified research and it is never auto-published.

## Verify the service

Open `https://YOUR-CLOUD-RUN-SERVICE-URL/health`. Expected fields include `status: ok`, `departments: 6`, `agents: 30`, and `ai_status`. Before Gemini is enabled, `ai_status` should be `configuration_required`.

The API docs are at `/docs`. A healthy endpoint proves the process is responding; it does not prove Gemini credentials, social accounts, media generation, or publishing are connected.

## Current boundaries

- Only registry agents marked `text_supported` can create evidence-grounded text drafts.
- The service has no live research-search adapter, no video/avatar-generation adapter, no voice adapter, and no YouTube/Instagram publishing adapter.
- Publishing remains blocked unless the existing exact-content human approval and account checks pass; even then, no platform adapter exists and no upload occurs.
- Cloud Run can restart or scale instances. Durable run history, rate limits across instances, alerting, and production SLO monitoring are separate future tasks.
