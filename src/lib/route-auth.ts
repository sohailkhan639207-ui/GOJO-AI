export async function authenticateStubRequest(request: Request): Promise<{ userId: string } | Response> {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return Response.json({ status: "unauthorized", message: "A valid user bearer token is required." }, { status: 401 });
  }
  const token = authorization.slice(7);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) {
    return Response.json({ status: "unauthorized", message: "The user session is invalid or expired." }, { status: 401 });
  }
  return { userId: data.user.id };
}

export function hasProviderCredential(provider: string): boolean {
  const normalized = provider.toLowerCase();
  if (["gemini", "openrouter", "openai"].includes(normalized)) {
    return Boolean(process.env[`${normalized.toUpperCase()}_API_KEY`]);
  }
  if (["youtube", "instagram", "facebook", "tiktok", "linkedin", "x"].includes(normalized)) {
    const prefix = `GOJO_${normalized.toUpperCase()}`;
    return Boolean(process.env[`${prefix}_CLIENT_ID`] && process.env[`${prefix}_CLIENT_SECRET`]);
  }
  return false;
}