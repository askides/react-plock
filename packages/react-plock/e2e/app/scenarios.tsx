import type React from "react";
import { Masonry } from "../../src";

export type Item = { id: number; height: number };

// Heights vary so that columns end at different points, as in a real masonry grid.
export const heights = [300, 100, 200, 150, 250, 120, 180, 220, 140, 260, 110, 190];

const items: Item[] = heights.map((height, idx) => {
  return { id: idx + 1, height };
});

function Box({ item }: { item: Item }) {
  return (
    <div data-testid={`item-${item.id}`} style={{ height: item.height, background: "#1976d2" }}>
      {item.id}
    </div>
  );
}

function render(item: Item) {
  return <Box item={item} />;
}

export const scenarios: Record<string, () => React.ReactNode> = {
  default: () => {
    return (
      <Masonry data-testid="grid" items={items} config={{ columns: 3, gap: 10 }} render={render} />
    );
  },
  "column-and-row-gap": () => {
    return (
      <Masonry
        data-testid="grid"
        items={items}
        config={{ columns: 3, gap: 50, columnGap: 24, rowGap: 8 }}
        render={render}
      />
    );
  },
  responsive: () => {
    return (
      <Masonry
        data-testid="grid"
        items={items}
        config={{ columns: [1, 2, 3], gap: [4, 8, 12], media: [640, 1024, 1280] }}
        render={render}
      />
    );
  },
  balanced: () => {
    return (
      <Masonry
        data-testid="grid"
        items={items}
        config={{ columns: 3, gap: 0, useBalancedLayout: true }}
        render={render}
      />
    );
  },
  "custom-element": () => {
    return (
      <Masonry
        as="section"
        id="gallery"
        className="gallery"
        data-testid="grid"
        items={items}
        config={{ columns: 2 }}
        render={render}
      />
    );
  },
};
