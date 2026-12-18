import type React from "react";
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useMediaValues } from "../hooks/use-media-values";
import { asList } from "../layout";
import { createVirtualLayout, findVisibleItems } from "./layout";

type Gap = number | number[];

export type VirtualMasonryProps<T> = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  items: T[];
  render: (item: T, idx: number) => React.ReactNode;
  config: {
    columns: number | number[];
    /** Gap between columns and rows. Used when `columnGap` or `rowGap` is not set. */
    gap?: Gap;
    /** Horizontal gap between columns. Overrides `gap`. */
    columnGap?: Gap;
    /** Vertical gap between items in a column. Overrides `gap`. */
    rowGap?: Gap;
    media?: number[];
  };
  /** A stable key for each item, such as its id. Defaults to the item's index. */
  getKey?: (item: T, idx: number) => React.Key;
  /**
   * The item's height before it is measured, such as `columnWidth * image.height / image.width`.
   * An exact value means tiles never move once they are measured. Defaults to `columnWidth`.
   */
  estimateHeight?: (item: T, columnWidth: number) => number;
  /** How far above and below the viewport to render tiles, in px. Defaults to 600. */
  overscan?: number;
  /** The element that scrolls the grid, when it isn't the window. */
  scrollElement?: React.RefObject<HTMLElement | null>;
  /** Called once per `items` length when the shortest column's end comes within `overscan` px. */
  onEndReached?: () => void;
  as?: React.ElementType;
};

type Range = { start: number; end: number };

type TileObserver = {
  observe: (node: Element, key: React.Key) => void;
  unobserve: (node: Element) => void;
};

// useLayoutEffect warns during server rendering in React 18.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function useLatest<V>(value: V) {
  const ref = useRef(value);

  useIsomorphicLayoutEffect(() => {
    ref.current = value;
  });

  return ref;
}

function sameItems(a: number[], b: number[]) {
  if (a.length !== b.length) {
    return false;
  }

  for (let idx = 0; idx < a.length; idx++) {
    if (a[idx] !== b[idx]) {
      return false;
    }
  }

  return true;
}

/**
 * A masonry grid that only mounts the tiles near the viewport, for lists of any length.
 * Each item goes into the shortest column, and tiles are measured as they mount.
 */
export function VirtualMasonry<T>({
  items = [],
  render,
  config,
  getKey,
  estimateHeight,
  overscan = 600,
  scrollElement,
  onEndReached,
  as: Component = "div",
  style,
  ...rest
}: VirtualMasonryProps<T>) {
  const containerRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(0);
  const [range, setRange] = useState<Range>({ start: 0, end: 0 });
  // Bumped when a tile's measured height changes, to lay out again.
  const [version, setVersion] = useState(0);
  const measured = useRef(new Map<React.Key, number>()).current;

  const getKeyRef = useLatest(getKey);
  const estimateHeightRef = useLatest(estimateHeight);
  const onEndReachedRef = useLatest(onEndReached);

  const columnsList = useMemo(() => {
    return asList(config.columns);
  }, [config.columns]);

  const columnGapsList = useMemo(() => {
    return asList(config.columnGap ?? config.gap ?? 0);
  }, [config.columnGap, config.gap]);

  const rowGapsList = useMemo(() => {
    return asList(config.rowGap ?? config.gap ?? 0);
  }, [config.rowGap, config.gap]);

  const { columns, columnGap, rowGap } = useMediaValues(
    config.media,
    columnsList,
    columnGapsList,
    rowGapsList,
  );

  const columnWidth = columns > 0 ? Math.max(0, (width - columnGap * (columns - 1)) / columns) : 0;

  const keys = useMemo(() => {
    return items.map((item, idx) => {
      return getKeyRef.current?.(item, idx) ?? idx;
    });
  }, [items, getKeyRef]);

  const layout = useMemo(() => {
    return createVirtualLayout(columnWidth > 0 ? items.length : 0, columns, rowGap, (idx) => {
      return (
        measured.get(keys[idx]) ??
        estimateHeightRef.current?.(items[idx], columnWidth) ??
        columnWidth
      );
    });
    // `version` changes when `measured` does.
  }, [items, keys, columns, rowGap, columnWidth, version, measured, estimateHeightRef]);

  const visible = useMemo(() => {
    return findVisibleItems(layout, range.start, range.end);
  }, [layout, range]);

  const layoutRef = useLatest(layout);
  const visibleRef = useLatest(visible);

  const [observer] = useState<TileObserver | null>(() => {
    if (typeof ResizeObserver === "undefined") {
      return null;
    }

    const tiles = new Map<Element, React.Key>();

    const resizeObserver = new ResizeObserver((entries) => {
      let changed = false;

      for (const entry of entries) {
        const key = tiles.get(entry.target);

        if (key !== undefined) {
          const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;

          if (measured.get(key) !== height) {
            measured.set(key, height);
            changed = true;
          }
        }
      }

      if (changed) {
        setVersion((prev) => {
          return prev + 1;
        });
      }
    });

    return {
      observe: (node, key) => {
        tiles.set(node, key);
        resizeObserver.observe(node);
      },
      unobserve: (node) => {
        tiles.delete(node);
        resizeObserver.unobserve(node);
      },
    };
  });

  // Container width, read before paint and kept up to date.
  useIsomorphicLayoutEffect(() => {
    const node = containerRef.current;

    if (!node) {
      return;
    }

    setWidth(node.clientWidth);

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    const resizeObserver = new ResizeObserver(() => {
      setWidth(node.clientWidth);
    });

    resizeObserver.observe(node);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Visible range, read on scroll and resize. Renders only when the visible tiles change.
  useIsomorphicLayoutEffect(() => {
    const node = containerRef.current;
    const scroller = scrollElement?.current;

    if (!node) {
      return;
    }

    let frame = 0;

    const read = (force = false) => {
      frame = 0;

      const rect = node.getBoundingClientRect();
      let viewTop = -rect.top;
      let viewHeight = window.innerHeight;

      if (scroller) {
        viewTop = scroller.getBoundingClientRect().top - rect.top;
        viewHeight = scroller.clientHeight;
      }

      const next = { start: viewTop - overscan, end: viewTop + viewHeight + overscan };
      const nextVisible = findVisibleItems(layoutRef.current, next.start, next.end);

      if (force || !sameItems(nextVisible, visibleRef.current)) {
        setRange(next);
      }
    };

    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(() => {
          read();
        });
      }
    };

    const target: HTMLElement | Window = scroller ?? window;

    // The layout changed, or this is the first read: the stored range may be stale.
    read(true);
    target.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [scrollElement, overscan, layout, layoutRef, visibleRef]);

  // Infinite loading: once per list length, when the shortest column ends near the viewport.
  const endReachedFor = useRef(-1);

  useEffect(() => {
    if (!layout.totalHeight || endReachedFor.current === items.length) {
      return;
    }

    if (range.end >= Math.min(...layout.columnHeights)) {
      endReachedFor.current = items.length;
      onEndReachedRef.current?.();
    }
  }, [layout, range, items.length, onEndReachedRef]);

  return (
    <Component
      {...rest}
      ref={containerRef}
      style={{ ...style, position: "relative", height: layout.totalHeight }}
    >
      {visible.map((idx) => {
        return (
          <VirtualTile
            key={keys[idx]}
            itemKey={keys[idx]}
            item={items[idx]}
            index={idx}
            render={render as (item: unknown, idx: number) => React.ReactNode}
            x={layout.column[idx] * (columnWidth + columnGap)}
            y={layout.top[idx]}
            width={columnWidth}
            observer={observer}
          />
        );
      })}
    </Component>
  );
}

const VirtualTile = memo(function VirtualTile({
  itemKey,
  item,
  index,
  render,
  x,
  y,
  width,
  observer,
}: {
  itemKey: React.Key;
  item: unknown;
  index: number;
  render: (item: unknown, idx: number) => React.ReactNode;
  x: number;
  y: number;
  width: number;
  observer: TileObserver | null;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const node = ref.current;

    if (!node || !observer) {
      return;
    }

    observer.observe(node, itemKey);

    return () => {
      observer.unobserve(node);
    };
  }, [observer, itemKey]);

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width,
        transform: `translate(${x}px, ${y}px)`,
      }}
    >
      {render(item, index)}
    </div>
  );
});
