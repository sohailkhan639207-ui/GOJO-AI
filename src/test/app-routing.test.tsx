import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it.each([
    "/", "/auth", "/reset-password", "/offline", "/overview", "/agents", "/departments", "/research", "/competitors", "/scripts", "/video-studio", "/editor", "/github-agent", "/approvals", "/calendar", "/analytics", "/integrations", "/settings", "/activity",
  ])("matches a real page for %s", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes(path);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches an agent detail route", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const matches = router.matchRoutes("/agents/00000000-0000-4000-8000-000000000000");
    expect(matches.at(-1)?.routeId).toBe("/_authenticated/agents/$agentId");
  });
});