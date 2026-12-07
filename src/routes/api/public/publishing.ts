import { createFileRoute } from "@tanstack/react-router";
import { authenticateStubRequest, hasProviderCredential } from "@/lib/route-auth";

export const Route = createFileRoute("/api/public/publishing")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = await authenticateStubRequest(request);
        if (auth instanceof Response) return auth;
        let body: { platform?: string };
        try {
          body = await request.json();
        } catch {
          return Response.json({ status: "invalid_request", uploaded: false }, { status: 400 });
        }
        const configured = body.platform ? hasProviderCredential(body.platform) : false;
        return Response.json({
          status: configured ? "adapter_not_implemented" : "not_configured",
          uploaded: false,
          message: "No upload was attempted. Use an approved job and an official connected platform adapter.",
        });
      },
    },
  },
});