import { describe, expect, it } from "vitest";
import { flagVague } from "../api/analyze";

describe("flagVague", () => {
  it("flags vague words with the exact quote", () => {
    const found = flagVague("Build a Modern website quickly", []);
    expect(found.map((i) => i.quote)).toEqual(["Modern", "quickly"]);
  });
  it("does not match inside other words", () => {
    expect(flagVague("We sell cleaning products", [])).toEqual([]);
  });
  it("does not repeat a point the AI already flagged", () => {
    const ai = [{ text: "Design", label: "Unclear", quote: "modern", question: "?" }];
    expect(flagVague("A modern site", ai)).toHaveLength(1);
  });
});
