import { describe, expect, it } from "vitest";
import { createVirtualLayout, findVisibleItems } from "../layout";

const heights = [300, 100, 100, 100, 100];

function getHeight(idx: number) {
  return heights[idx];
}

describe("createVirtualLayout", () => {
  it("places each item in the shortest column, in order", () => {
    const layout = createVirtualLayout(heights.length, 2, 10, getHeight);

    expect(layout.columns).toEqual([
      [0, 4],
      [1, 2, 3],
    ]);
    expect([...layout.top]).toEqual([0, 0, 110, 220, 310]);
    expect(layout.columnHeights).toEqual([410, 320]);
    expect(layout.totalHeight).toBe(410);
  });

  it("handles an empty list", () => {
    const layout = createVirtualLayout(0, 3, 10, getHeight);

    expect(layout.columns).toEqual([[], [], []]);
    expect(layout.totalHeight).toBe(0);
  });
});

describe("findVisibleItems", () => {
  const layout = createVirtualLayout(heights.length, 2, 10, getHeight);

  it("returns the items that overlap the range, by index", () => {
    expect(findVisibleItems(layout, 0, 50)).toEqual([0, 1]);
    expect(findVisibleItems(layout, 105, 215)).toEqual([0, 2]);
    expect(findVisibleItems(layout, 305, 1000)).toEqual([3, 4]);
  });

  it("stays fast and exact on long lists", () => {
    const long = createVirtualLayout(100_000, 4, 8, (idx) => {
      return 100 + (idx % 7) * 40;
    });

    const visible = findVisibleItems(long, 500_000, 501_000);

    expect(visible.length).toBeGreaterThan(0);
    expect(visible.length).toBeLessThan(40);

    for (const idx of visible) {
      expect(long.top[idx] + long.height[idx]).toBeGreaterThan(500_000);
      expect(long.top[idx]).toBeLessThan(501_000);
    }
  });
});
