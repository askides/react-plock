import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useGridStyles } from "./hooks/use-grid-styles";
import { useMediaValues } from "./hooks/use-media-values";
import { asList, createBalancedColumns, createChunks, createDataColumns } from "./layout";

type Gap = number | number[];

export type MasonryProps<T> = React.ComponentPropsWithoutRef<"div"> & {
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
    useBalancedLayout?: boolean;
  };
  as?: React.ElementType;
};

export function Masonry<T>({
  items = [],
  render,
  config,
  as: Component = "div",
  ...rest
}: MasonryProps<T>) {
  const [heights, setHeights] = useState<Map<T, number>>(() => {
    return new Map();
  });

  const observer = useHeightObserver(config.useBalancedLayout, setHeights);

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

  const styles = useGridStyles(columns, columnGap);

  if (!columns) {
    return null;
  }

  // Until the first tiles are measured, the balanced layout starts from the default one.
  const dataColumns =
    observer && heights.size > 0
      ? createBalancedColumns(items, columns, (item) => {
          return heights.get(item) ?? 0;
        })
      : createDataColumns(createChunks(items, columns), columns);

  return (
    <Component {...rest} style={styles}>
      {dataColumns.map((column, columnIdx) => {
        return (
          <MasonryRow gap={rowGap} key={columnIdx}>
            {column.map((item, idx) => {
              return (
                <MasonryTile key={idx} item={item} observer={observer}>
                  {render(item, idx)}
                </MasonryTile>
              );
            })}
          </MasonryRow>
        );
      })}
    </Component>
  );
}

type HeightObserver<T> = {
  observe: (node: Element, item: T) => void;
  unobserve: (node: Element) => void;
};

/**
 * One ResizeObserver for every tile. It measures tiles when they mount and whenever their size
 * changes, such as when an image loads, and commits all new heights in a single state update.
 */
function useHeightObserver<T>(
  enabled: boolean | undefined,
  setHeights: React.Dispatch<React.SetStateAction<Map<T, number>>>,
) {
  const [observer] = useState<HeightObserver<T> | null>(() => {
    if (typeof ResizeObserver === "undefined") {
      return null;
    }

    const items = new Map<Element, T>();

    const resizeObserver = new ResizeObserver((entries) => {
      const measured = new Map<T, number>();

      for (const entry of entries) {
        if (items.has(entry.target)) {
          const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;

          measured.set(items.get(entry.target) as T, height);
        }
      }

      setHeights((prev) => {
        let next: Map<T, number> | undefined;

        for (const [item, height] of measured) {
          if (prev.get(item) !== height) {
            next ??= new Map(prev);
            next.set(item, height);
          }
        }

        return next ?? prev;
      });
    });

    return {
      observe: (node, item) => {
        items.set(node, item);
        resizeObserver.observe(node);
      },
      unobserve: (node) => {
        items.delete(node);
        resizeObserver.unobserve(node);
      },
    };
  });

  return enabled ? observer : null;
}

function MasonryTile<T>({
  item,
  observer,
  children,
}: {
  item: T;
  observer: HeightObserver<T> | null;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;

    if (!node || !observer) {
      return;
    }

    observer.observe(node, item);

    return () => {
      observer.unobserve(node);
    };
  }, [observer, item]);

  return <div ref={ref}>{children}</div>;
}

export function MasonryRow({ children, gap }: { children: React.ReactNode; gap: number }) {
  return (
    <div
      style={{
        display: "grid",
        rowGap: gap,
        gridTemplateColumns: "minmax(0, 1fr)",
      }}
    >
      {children}
    </div>
  );
}
