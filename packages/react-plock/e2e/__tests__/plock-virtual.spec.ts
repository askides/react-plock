import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

type Tile = { id: number; left: number; right: number; top: number; bottom: number };

// Reads where the browser drew each mounted tile of the virtual grid.
async function readTiles(page: Page): Promise<Tile[]> {
  const grid = page.getByTestId("grid");

  await expect(grid.locator("[data-testid^=item-]").first()).toBeAttached();

  return grid.evaluate((node) => {
    return Array.from(node.querySelectorAll("[data-testid^=item-]")).map((item) => {
      const box = item.getBoundingClientRect();

      return {
        id: Number(item.getAttribute("data-testid")?.replace("item-", "")),
        left: box.left,
        right: box.right,
        top: box.top + window.scrollY,
        bottom: box.bottom + window.scrollY,
      };
    });
  });
}

function overlaps(a: Tile, b: Tile) {
  return (
    a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1
  );
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
});

test("mounts only the tiles near the viewport", async ({ page }) => {
  await page.goto("/?scenario=virtual");

  const tiles = await readTiles(page);

  expect(tiles.length).toBeGreaterThan(10);
  expect(tiles.length).toBeLessThan(100);
  expect(
    tiles.map((tile) => {
      return tile.id;
    }),
  ).toContain(1);
});

test("places tiles in 4 columns with a 10px gap and no overlaps", async ({ page }) => {
  await page.goto("/?scenario=virtual");

  const tiles = await readTiles(page);

  const lefts = [
    ...new Set(
      tiles.map((tile) => {
        return Math.round(tile.left);
      }),
    ),
  ];

  expect(lefts).toHaveLength(4);

  for (const [idx, a] of tiles.entries()) {
    for (const b of tiles.slice(idx + 1)) {
      expect(overlaps(a, b), `tiles ${a.id} and ${b.id} overlap`).toBe(false);
    }
  }

  // Tiles in the same column are 10px apart.
  const first = tiles.filter((tile) => {
    return Math.round(tile.left) === lefts[0];
  });

  first.sort((a, b) => {
    return a.top - b.top;
  });

  for (const [idx, tile] of first.slice(1).entries()) {
    expect(tile.top - first[idx].bottom).toBeCloseTo(10, 0);
  }
});

test("swaps tiles in and out while scrolling", async ({ page }) => {
  await page.goto("/?scenario=virtual");
  await readTiles(page);

  await page.evaluate(() => {
    window.scrollTo(0, 20_000);
  });

  await expect
    .poll(async () => {
      return Math.min(
        ...(await readTiles(page)).map((tile) => {
          return tile.id;
        }),
      );
    })
    .toBeGreaterThan(100);

  const tiles = await readTiles(page);

  expect(tiles.length).toBeLessThan(100);

  for (const tile of tiles) {
    expect(tile.bottom).toBeGreaterThan(20_000 - 800);
    expect(tile.top).toBeLessThan(20_000 + 800 + 800);
  }
});

test("calls onEndReached near the end and keeps loading", async ({ page }) => {
  await page.goto("/?scenario=virtual");

  const grid = page.getByTestId("grid");

  await expect(grid).toHaveAttribute("data-count", "1000");

  await page.evaluate(() => {
    window.scrollTo(0, document.body.scrollHeight);
  });

  await expect(grid).toHaveAttribute("data-count", "2000");
});

test("switches to 2 columns on a narrow window", async ({ page }) => {
  await page.goto("/?scenario=virtual");
  await readTiles(page);

  await page.setViewportSize({ width: 600, height: 800 });

  await expect
    .poll(async () => {
      return new Set(
        (await readTiles(page)).map((tile) => {
          return Math.round(tile.left);
        }),
      ).size;
    })
    .toBe(2);
});
