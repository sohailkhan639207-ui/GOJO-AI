import { describe, expect, it } from "vitest";
import { getPublishingGate } from "@/lib/workflow";

describe("Publishing approval gate", () => {
  it("blocks scheduling and publishing when approval is pending", () => {
    expect(getPublishingGate({ approvalStatus: "pending", approvalMatchesProject: true, socialStatus: "connected" })).toMatchObject({ canSchedule: false, canPublish: false });
  });

  it("blocks scheduling and publishing when changes were requested", () => {
    expect(getPublishingGate({ approvalStatus: "changes_requested", approvalMatchesProject: true, socialStatus: "connected" })).toMatchObject({ canSchedule: false, canPublish: false });
  });

  it("blocks scheduling and publishing when approval was rejected", () => {
    expect(getPublishingGate({ approvalStatus: "rejected", approvalMatchesProject: true, socialStatus: "connected" })).toMatchObject({ canSchedule: false, canPublish: false });
  });

  it("blocks an approval belonging to a different video project", () => {
    expect(getPublishingGate({ approvalStatus: "approved", approvalMatchesProject: false, socialStatus: "connected" })).toMatchObject({ canSchedule: false, canPublish: false });
  });

  it("allows an approved video to be scheduled but not published while disconnected", () => {
    expect(getPublishingGate({ approvalStatus: "approved", approvalMatchesProject: true, socialStatus: "disconnected" })).toMatchObject({ canSchedule: true, canPublish: false });
  });

  it("allows publishing only with matching explicit approval and a connected account", () => {
    expect(getPublishingGate({ approvalStatus: "approved", approvalMatchesProject: true, socialStatus: "connected" })).toEqual({ canSchedule: true, canPublish: true, reason: null });
  });
});