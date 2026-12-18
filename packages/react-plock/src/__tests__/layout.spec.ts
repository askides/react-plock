import { describe, expect, it } from "vitest";
import { createBalancedColumns, createColumns } from "../layout";

describe("createColumns", () => {
  it("deals items into columns in turn", () => {
    expect(createColumns(9, 4)).toEqual([
      [0, 4, 8],
      [1, 5],
      [2, 6],
      [3, 7],
    ]);
  });

  it("handles fewer items than columns", () => {
    expect(createColumns(2, 3)).toEqual([[0], [1], []]);
  });

  it("handles an empty list", () => {
    expect(createColumns(0, 2)).toEqual([[], []]);
  });
});

describe("createBalancedColumns", () => {
  it("puts each item in the shortest column, in order", () => {
    const heights = [300, 100, 100, 100, 100];

    const result = createBalancedColumns(heights.length, 2, (idx) => {
      return heights[idx];
    });

    expect(result).toEqual([
      [0, 4],
      [1, 2, 3],
    ]);
  });

  it("deals items in turn when nothing is measured yet", () => {
    expect(
      createBalancedColumns(4, 2, () => {
        return 0;
      }),
    ).toEqual([[0, 1, 2, 3], []]);
  });
});
