import { describe, expect, it } from "vitest";
import { magyarBongeszo } from "@/lib/nyelv-atiranyitas";

describe("magyarBongeszo", () => {
  it("csak az első helyen álló magyart veszi magyarnak", () => {
    expect(magyarBongeszo("hu-HU,hu;q=0.9,en;q=0.8")).toBe(true);
    expect(magyarBongeszo("hu;q=0.9")).toBe(true);
    expect(magyarBongeszo("ro-RO,hu;q=0.8")).toBe(false);
    expect(magyarBongeszo(null)).toBe(false);
  });
});
