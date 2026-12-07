import { createFileRoute } from "@tanstack/react-router";
import { authenticateStubRequest, hasProviderCredential } from "@/lib/route-auth";

export const Route = createFileRoute("/api/public/orchestration")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = await authenticateStubRequest(request);
        if (auth instanceof Response) return auth;
        const configured = ["gemini", "openrouter", "openai"].some(hasProviderCredential);
        return Response.json({
          status: configured ? "adapter_not_implemented" : "not_configured",
          orchestrated: false,
          externalProviderCalled: false,
          message: configured ? "Provider credentials detected; live orchestration is intentionally disabled." : "Configure an AI provider server-side before live orchestration.",
        });
      },
    },
  },
});