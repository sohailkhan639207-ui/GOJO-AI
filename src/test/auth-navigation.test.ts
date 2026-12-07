import { afterEach, describe, expect, it, vi } from "vitest";
import { completeAuthNavigation, deferAuthWork, safeAuthDestination, withAuthTimeout } from "@/lib/auth-navigation";

afterEach(() => vi.useRealTimers());

describe("Account navigation", () => {
  it("validates the session, clears stale guards, then reaches the dashboard", async () => {
    const order: string[] = [];
    await completeAuthNavigation({
      verify: async () => { order.push("verify"); return { data: { user: { id: "owner" } }, error: null }; },
      invalidate: async () => { order.push("invalidate"); },
      navigate: async destination => { order.push(destination); },
    });
    expect(order).toEqual(["verify", "invalidate", "/overview"]);
  });
  it("restores a verified session to the intended protected page", async () => {
    const navigate = vi.fn().mockResolvedValue(undefined);
    await completeAuthNavigation({ verify: async () => ({ data: { user: { id: "owner" } }, error: null }), invalidate: async () => {}, navigate, destination: "/agents?view=all" });
    expect(navigate).toHaveBeenCalledWith("/agents?view=all");
  });
  it("does not enter the dashboard without a persistent authenticated user", async () => {
    const navigate = vi.fn();
    await expect(completeAuthNavigation({ verify: async () => ({ data: { user: null }, error: null }), invalidate: async () => {}, navigate })).rejects.toThrow("No active session");
    expect(navigate).not.toHaveBeenCalled();
  });
  it("surfaces invalid credentials without navigating", async () => {
    const navigate = vi.fn();
    await expect(completeAuthNavigation({ verify: async () => ({ data: { user: null }, error: { message: "Invalid login credentials" } }), invalidate: async () => {}, navigate })).rejects.toThrow("Invalid login credentials");
    expect(navigate).not.toHaveBeenCalled();
  });
  it.each(["https://evil.test", "//evil.test", "/\\evil.test", "/auth", "/auth/callback?next=/agents", "/reset-password", "/api/public/publishing"])("rejects unsafe or looping destination %s", value => {
    expect(safeAuthDestination(value)).toBe("/overview");
  });
  it("releases the auth callback before guard/session work", () => {
    vi.useFakeTimers();
    const work = vi.fn();
    deferAuthWork(work);
    expect(work).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(work).toHaveBeenCalledOnce();
  });
  it("ends indefinite loading after 15 seconds", async () => {
    vi.useFakeTimers();
    const pending = withAuthTimeout(new Promise(() => {}));
    const assertion = expect(pending).rejects.toThrow("took too long");
    await vi.advanceTimersByTimeAsync(15_000);
    await assertion;
  });
});