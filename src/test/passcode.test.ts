import { describe, expect, it } from "vitest";

import { passcodeMatches } from "@/lib/passcode";

describe("creator passcode", () => {
  it("accepts only the exact passcode", () => {
    expect(passcodeMatches("lantern-42", "lantern-42")).toBe(true);
    expect(passcodeMatches("lantern-4", "lantern-42")).toBe(false);
    expect(passcodeMatches("lantern-42 ", "lantern-42")).toBe(false);
    expect(passcodeMatches("Lantern-42", "lantern-42")).toBe(false);
  });

  it("rejects everything when no passcode is configured", () => {
    expect(passcodeMatches("", undefined)).toBe(false);
    expect(passcodeMatches("", "")).toBe(false);
  });
});
