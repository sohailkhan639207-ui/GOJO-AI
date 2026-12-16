import { describe, expect, it } from "vitest";
import { normalizeAdkServiceUrl } from "@/lib/adk-url";

describe("normalizeAdkServiceUrl", () => {
  it("returns null when the service URL is missing or blank", () => {
    expect(normalizeAdkServiceUrl(undefined)).toBeNull();
    expect(normalizeAdkServiceUrl("")).toBeNull();
    expect(normalizeAdkServiceUrl("   ")).toBeNull();
  });

  it("trims whitespace and removes trailing slashes", () => {
    expect(normalizeAdkServiceUrl("  https://gojo.example.run///  ")).toBe("https://gojo.example.run");
  });

  it("preserves a URL without trailing slashes", () => {
    expect(normalizeAdkServiceUrl("https://gojo.example.run")).toBe("https://gojo.example.run");
  });
});
