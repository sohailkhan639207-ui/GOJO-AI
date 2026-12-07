import { describe, expect, it } from "vitest";
import { buildDemoGitHubReview, isValidGitHubRepositoryName } from "@/lib/github-agent";

describe("GitHub Agent demo safeguards", () => {
  it("accepts only owner/repository names", () => {
    expect(isValidGitHubRepositoryName("gojo-ai/command-center")).toBe(true);
    expect(isValidGitHubRepositoryName("https://github.com/gojo-ai/command-center")).toBe(false);
    expect(isValidGitHubRepositoryName("missing-owner")).toBe(false);
  });

  it("labels the response as demo and denies that source was read", () => {
    const result = buildDemoGitHubReview("demo-owner/content-engine", "Review the publishing approval boundary");
    expect(result.response).toContain("No repository files were read");
    expect(result.response).toContain("no AI provider was called");
  });

  it("never reports external checks as passed in demo mode", () => {
    const result = buildDemoGitHubReview("demo-owner/content-engine", "Review the publishing approval boundary");
    expect(result.qualityGates.find((gate) => gate.name === "Task and repository format")?.status).toBe("passed");
    expect(result.qualityGates.filter((gate) => gate.name !== "Task and repository format").every((gate) => gate.status === "not_run")).toBe(true);
  });

  it("keeps repository writes disabled in every suggestion", () => {
    const result = buildDemoGitHubReview("demo-owner/content-engine", "Refactor the editor state handling");
    expect(result.refactorSuggestions.join(" ")).toContain("repository writes disabled");
  });
});