import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

type Box = { id: number; top: number; bottom: number };
type Column = { left: number; right: number; items: Box[] };

// Reads where the browser drew each column of the grid and each item in it.
async function readColumns(page: Page): Promise<Column[]> {
  const grid = page.getByTestId("grid");

  await expect(grid.locator("[data-testid^=item-]").first()).toBeVisible();

  return grid.evaluate((node) => {
    return Array.from(node.children).map((column) => {
      const rect = column.getBoundingClientRect();

      const items = Array.from(column.querySelectorAll("[data-testid^=item-]")).map((item) => {
        const box = item.getBoundingClientRect();

        return {
          id: Number(item.getAttribute("data-testid")?.replace("item-", "")),
          top: box.top,
          bottom: box.bottom,
        };
      });

      return { left: rect.left, right: rect.right, items };
    });
  });
}

function ids(columns: Column[]) {
  return columns.map((column) => {
    return column.items.map((item) => {
      return item.id;
    });
  });
}

function rowGaps(column: Column) {
  return column.items.slice(1).map((item, idx) => {
    return item.top - column.items[idx].bottom;
  });
}

test("fills the columns left to right, keeping the order of the items", async ({ page }) => {
  await page.goto("/?scenario=default");

  const columns = await readColumns(page);

  expect(ids(columns)).toEqual([
    [1, 4, 7, 10],
    [2, 5, 8, 11],
    [3, 6, 9, 12],
  ]);
});

test("keeps falsy items such as 0", async ({ page }) => {
  await page.goto("/?scenario=falsy-items");

  expect(ids(await readColumns(page))).toEqual([
    [0, 3],
    [1, 4],
    [2, 5],
  ]);
});

test("gives every column the same width and uses gap between columns and rows", async ({
  page,
}) => {
  await page.goto("/?scenario=default");

  const columns = await readColumns(page);

  const widths = columns.map((column) => {
    return column.right - column.left;
  });

  for (const width of widths) {
    expect(width).toBeCloseTo(widths[0], 0);
  }

  expect(columns[1].left - columns[0].right).toBeCloseTo(10, 0);
  expect(columns[2].left - columns[1].right).toBeCloseTo(10, 0);

  for (const column of columns) {
    for (const gap of rowGaps(column)) {
      expect(gap).toBeCloseTo(10, 0);
    }
  }
});

test("lets columnGap and rowGap override gap", async ({ page }) => {
  await page.goto("/?scenario=column-and-row-gap");

  const columns = await readColumns(page);

  expect(columns[1].left - columns[0].right).toBeCloseTo(24, 0);

  for (const column of columns) {
    for (const gap of rowGaps(column)) {
      expect(gap).toBeCloseTo(8, 0);
    }
  }
});

test.describe("responsive breakpoints", () => {
  const cases = [
    { width: 500, columns: 1, gap: 4 },
    { width: 800, columns: 2, gap: 8 },
    { width: 1100, columns: 3, gap: 12 },
    { width: 1400, columns: 3, gap: 12 },
  ];

  for (const { width, columns: count, gap } of cases) {
    test(`uses ${count} columns and a ${gap}px gap at ${width}px wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/?scenario=responsive");

      const columns = await readColumns(page);

      expect(columns).toHaveLength(count);

      if (count > 1) {
        expect(columns[1].left - columns[0].right).toBeCloseTo(gap, 0);
      }

      expect(rowGaps(columns[0])[0]).toBeCloseTo(gap, 0);
    });
  }

  test("updates the layout when the window is resized", async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 900 });
    await page.goto("/?scenario=responsive");

    await expect(page.getByTestId("grid").locator(":scope > div")).toHaveCount(3);

    await page.setViewportSize({ width: 500, height: 900 });

    await expect(page.getByTestId("grid").locator(":scope > div")).toHaveCount(1);
    expect(ids(await readColumns(page))).toEqual([[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]]);
  });
});

test("balances the columns by height when useBalancedLayout is set", async ({ page }) => {
  await page.goto("/?scenario=balanced");

  // Items go to the shortest column once their heights are measured.
  await expect
    .poll(async () => {
      return ids(await readColumns(page));
    })
    .toEqual([
      [1, 7, 10],
      [2, 4, 6, 8, 11],
      [3, 5, 9, 12],
    ]);

  // Within each column, items stay in the order they were given.
  for (const column of ids(await readColumns(page))) {
    for (const [idx, id] of column.slice(1).entries()) {
      expect(id).toBeGreaterThan(column[idx]);
    }
  }
});

test("renders the element from as and passes other props to it", async ({ page }) => {
  await page.goto("/?scenario=custom-element");

  const grid = page.getByTestId("grid");

  await expect(grid).toHaveJSProperty("tagName", "SECTION");
  await expect(grid).toHaveAttribute("id", "gallery");
  await expect(grid).toHaveClass("gallery");
  await expect(grid.locator(":scope > div")).toHaveCount(2);
});
