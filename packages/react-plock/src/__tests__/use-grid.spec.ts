import { describe, expect, it } from "vitest";
import { getBreakpoints, resolve } from "../hooks/use-grid";

describe("resolve", () => {
  it("returns plain values as they are", () => {
    expect(resolve(3, 1200)).toBe(3);
  });

  it("picks the value of the largest matched breakpoint", () => {
    const columns = { base: 1, 640: 2, 1024: 3 };

    expect(resolve(columns, 0)).toBe(1);
    expect(resolve(columns, 640)).toBe(2);
    expect(resolve(columns, 1024)).toBe(3);
  });

  it("falls back through breakpoints a value doesn't set", () => {
    // The viewport matched 768 because another prop uses it.
    expect(resolve({ base: 8, 640: 16 }, 768)).toBe(16);
  });
});

describe("getBreakpoints", () => {
  it("collects every breakpoint once, smallest first", () => {
    expect(getBreakpoints([{ base: 1, 1024: 3, 640: 2 }, 8, { base: 8, 640: 16 }])).toEqual([
      640, 1024,
    ]);
  });
});
