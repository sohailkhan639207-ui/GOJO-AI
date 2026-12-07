import { createFileRoute } from "@tanstack/react-router";
import { authenticateStubRequest, hasProviderCredential } from "@/lib/route-auth";

export const Route = createFileRoute("/api/public/analytics")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const auth = await authenticateStubRequest(request);
        if (auth instanceof Response) return auth;
        const provider = new URL(request.url).searchParams.get("provider") ?? "";
        const configured = hasProviderCredential(provider);
        return Response.json({
          status: configured ? "adapter_not_implemented" : "not_configured",
          snapshotsCreated: 0,
          metrics: null,
          message: "No analytics were fetched or fabricated. Connect an official platform analytics API first.",
        });
      },
    },
  },
});