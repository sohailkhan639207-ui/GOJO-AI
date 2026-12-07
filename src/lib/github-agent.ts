export const DEMO_GITHUB_REPOSITORIES = [
  { fullName: "demo-owner/content-engine", description: "Sample repository — no live GitHub data" },
  { fullName: "demo-owner/video-pipeline", description: "Sample repository — no live GitHub data" },
  { fullName: "demo-owner/design-system", description: "Sample repository — no live GitHub data" },
] as const;

export interface GitHubReviewFinding {
  severity: "demo" | "review";
  title: string;
  detail: string;
}

export interface GitHubQualityGate {
  name: string;
  status: "passed" | "not_run";
  detail: string;
}

export interface DemoGitHubReview {
  response: string;
  reviewFindings: GitHubReviewFinding[];
  refactorSuggestions: string[];
  qualityGates: GitHubQualityGate[];
}

export function isValidGitHubRepositoryName(value: string): boolean {
  return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(value) && value.length <= 200;
}

export function buildDemoGitHubReview(repositoryName: string, task: string): DemoGitHubReview {
  const cleanTask = task.trim();
  const summary = cleanTask.length > 180 ? `${cleanTask.slice(0, 177)}…` : cleanTask;
  return {
    response: `Demo task recorded for ${repositoryName}. No repository files were read and no AI provider was called. Review focus: “${summary}”. Connect GitHub and an AI provider before treating any suggestion as a live code review.`,
    reviewFindings: [
      {
        severity: "review",
        title: "Source evidence is required",
        detail: "No repository contents were fetched. Verify every suggestion against the actual implementation before changing code.",
      },
      {
        severity: "demo",
        title: "Illustrative review focus",
        detail: `For “${summary}”, inspect error handling, authorization boundaries, input validation, and regression coverage in the affected area.`,
      },
    ],
    refactorSuggestions: [
      "Separate external API access from pure decision logic so each can be tested independently.",
      "Return typed, explicit not-configured and not-run states instead of implying successful execution.",
      "Add focused regression tests before refactoring; keep repository writes disabled until separately approved.",
    ],
    qualityGates: [
      { name: "Task and repository format", status: "passed", detail: "Local input validation completed." },
      { name: "Repository source review", status: "not_run", detail: "GitHub is disconnected; no source files were read." },
      { name: "TypeScript check", status: "not_run", detail: "No repository code was checked out or executed." },
      { name: "Tests and security scan", status: "not_run", detail: "No external repository action was performed." },
    ],
  };
}