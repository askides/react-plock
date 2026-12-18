import type React from "react";
import { useState } from "react";
import { Plock } from "../../src";
import { PlockVirtual } from "../../src/virtual";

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
    return <Plock data-testid="grid" items={items} columns={3} gap={10} render={render} />;
  },
  "column-and-row-gap": () => {
    return (
      <Plock
        data-testid="grid"
        items={items}
        columns={3}
        gap={50}
        columnGap={24}
        rowGap={8}
        render={render}
      />
    );
  },
  responsive: () => {
    return (
      <Plock
        data-testid="grid"
        items={items}
        columns={{ base: 1, 640: 2, 1024: 3 }}
        gap={{ base: 4, 640: 8, 1024: 12 }}
        render={render}
      />
    );
  },
  balanced: () => {
    return <Plock data-testid="grid" items={items} columns={3} balanced render={render} />;
  },
  "falsy-items": () => {
    return (
      <Plock
        data-testid="grid"
        items={[0, 1, 2, 3, 4, 5]}
        columns={3}
        render={(id) => {
          return <Box item={{ id, height: 50 }} />;
        }}
      />
    );
  },
  "custom-element": () => {
    return (
      <Plock
        as="section"
        id="gallery"
        className="gallery"
        data-testid="grid"
        items={items}
        columns={2}
        render={render}
      />
    );
  },
  virtual: () => {
    return <VirtualFeed />;
  },
};

// Heights repeat, so the virtual grid's layout is easy to check at any scroll position.
function createPage(start: number, count: number): Item[] {
  return Array.from({ length: count }, (_, idx) => {
    const id = start + idx + 1;

    return { id, height: heights[(id - 1) % heights.length] };
  });
}

function VirtualFeed() {
  const [feed, setFeed] = useState(() => {
    return createPage(0, 1000);
  });

  return (
    <PlockVirtual
      data-testid="grid"
      data-count={feed.length}
      items={feed}
      getKey={(item) => {
        return item.id;
      }}
      columns={{ base: 2, 1024: 4 }}
      gap={10}
      estimateHeight={(item) => {
        return item.height;
      }}
      onEndReached={() => {
        setFeed((current) => {
          return [...current, ...createPage(current.length, 1000)];
        });
      }}
      render={render}
    />
  );
}
