import { describe, it, expect } from "vitest";
import { slugSchema, contentSchema, demoContent, safeLink } from "@/lib/portfolio";
describe("Portfolio data rules", () => {
  it("accepts 3 to 63 lowercase letters, digits and hyphens for tenant links", () => {
    expect(slugSchema.safeParse("abc").success).toBe(true);
    expect(slugSchema.safeParse("a".repeat(63)).success).toBe(true);
    expect(slugSchema.safeParse("ab").success).toBe(false);
    expect(slugSchema.safeParse("a".repeat(64)).success).toBe(false);
    expect(slugSchema.safeParse("Alex Morgan").success).toBe(false);
  });
  it("restricts content names to 120 characters", () => {
    expect(contentSchema.safeParse({ ...demoContent, name: "a".repeat(120) }).success).toBe(true);
    expect(contentSchema.safeParse({ ...demoContent, name: "a".repeat(121) }).success).toBe(false);
  });
  it("rejects executable and non-web project URLs", () => {
    expect(safeLink("javascript:alert(1)")).toBeUndefined();
    expect(safeLink("data:text/html,test")).toBeUndefined();
    expect(safeLink("https://example.com/work")).toBe("https://example.com/work");
  });
});
