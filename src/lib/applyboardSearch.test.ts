import { describe, expect, it } from "vitest";
import { applyBoardSearchUrl } from "./applyboardSearch";

function params(url: string) {
  const parsed = new URL(url);
  return { origin: parsed.origin + parsed.pathname, get: (key: string) => parsed.searchParams.get(key) };
}

describe("applyBoardSearchUrl", () => {
  it("always carries our partner reference and Nigerian nationality", () => {
    const url = params(applyBoardSearchUrl({}));
    expect(url.origin).toBe("https://app.applyboard.com/search");
    expect(url.get("rp_ref")).toBe("93093");
    expect(url.get("filter[nationality]")).toBe("NG");
    expect(url.get("filter[q]")).toBeNull();
    expect(url.get("filter[locations]")).toBeNull();
  });

  it("sends the course, level and countries the visitor chose", () => {
    const url = params(applyBoardSearchUrl({ query: "  Nursing ", level: "masters_degree", countries: ["CA", "GB"] }));
    expect(url.get("filter[q]")).toBe("Nursing");
    expect(url.get("filter[program_levels]")).toBe("masters_degree");
    expect(url.get("filter[locations]")).toBe("CA,GB");
    expect(url.get("filter[school_types]")).toBeNull();
  });

  it("includes high schools and language schools for school-level searches", () => {
    expect(params(applyBoardSearchUrl({ level: "english" })).get("filter[school_types]")).toBe("3,4");
    expect(params(applyBoardSearchUrl({ level: "grade_12" })).get("filter[school_types]")).toBe("3,4");
  });
});
