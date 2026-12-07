import { createFileRoute } from "@tanstack/react-router";
import { authenticateStubRequest, hasProviderCredential } from "@/lib/route-auth";

export const Route = createFileRoute("/api/public/provider-health")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authenticateStubRequest(request);
        if (auth instanceof Response) return auth;
        const provider = new URL(request.url).searchParams.get("provider") ?? "";
        if (!["gemini", "openrouter", "openai", "youtube", "instagram", "facebook", "tiktok", "linkedin", "x"].includes(provider)) {
          return Response.json({ status: "invalid_provider" }, { status: 400 });
        }
        const configured = hasProviderCredential(provider);
        return Response.json({ provider, status: configured ? "configured" : "not_configured", liveExecution: false });
      },
    },
  },
});