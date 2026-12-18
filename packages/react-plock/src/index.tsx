import type React from "react";
import { useState, useMemo } from "react";
import { useGridStyles } from "./utils/use-grid-styles";
import { useMediaValues } from "./utils/use-media-values";

export function asList(data: number | number[]) {
  return Array.isArray(data) ? data : [data];
}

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
  const [heights, setHeights] = useState<Map<T, number>>(new Map());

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

  // Choose layout strategy based on config
  const dataColumns = config.useBalancedLayout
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
                <div
                  key={idx}
                  ref={(node) => {
                    if (node && config.useBalancedLayout) {
                      const height = node.getBoundingClientRect().height;

                      if (heights.get(item) !== height) {
                        // Update heights state if changed, triggering re-render
                        setHeights((prev) => {
                          const next = new Map(prev);

                          next.set(item, height);

                          return next;
                        });
                      }
                    }
                  }}
                >
                  {render(item, idx)}
                </div>
              );
            })}
          </MasonryRow>
        );
      })}
    </Component>
  );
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

export function createChunks<T>(data: T[] = [], columns = 3) {
  const result = [];

  for (let idx = 0; idx < data.length; idx += columns) {
    const slice = data.slice(idx, idx + columns);

    result.push(slice);
  }

  return result;
}

export function createDataColumns<T>(data: T[][] = [], columns = 3) {
  const result = Array.from<T[], T[]>({ length: columns }, () => {
    return [];
  });

  for (let idx = 0; idx < columns; idx++) {
    for (let jdx = 0; jdx < data.length; jdx += 1) {
      if (data[jdx][idx]) {
        result[idx].push(data[jdx][idx]);
      }
    }
  }

  return result;
}

export function createBalancedColumns<T>(
  items: T[],
  columns: number,
  getHeight: (item: T) => number,
): T[][] {
  const result = Array.from<T[], T[]>({ length: columns }, () => {
    return [];
  });

  const columnHeights = Array.from<number>({ length: columns }).fill(0);

  // Maintain original order, but distribute to shortest column
  for (const item of items) {
    let shortestColumnIndex = 0;
    let minHeight = columnHeights[0];

    for (let i = 1; i < columns; i++) {
      if (columnHeights[i] < minHeight) {
        minHeight = columnHeights[i];
        shortestColumnIndex = i;
      }
    }

    result[shortestColumnIndex].push(item);
    columnHeights[shortestColumnIndex] += getHeight(item);
  }

  return result;
}
