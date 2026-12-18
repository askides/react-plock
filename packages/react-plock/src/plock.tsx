import type React from "react";
import { forwardRef, memo, useMemo } from "react";
import { useGrid } from "./hooks/use-grid";
import {
  type HeightObserver,
  useHeightObserver,
  useObservedTile,
} from "./hooks/use-height-observer";
import { createBalancedColumns, createColumns } from "./layout";
import type { GridProps } from "./types";

export type PlockProps<T> = GridProps<T> & {
  /**
   * Measure each tile and place it in the shortest column, instead of dealing tiles into
   * columns in turn. Columns end closer together, and tiles rebalance as images load.
   */
  balanced?: boolean;
};

function PlockGrid<T>(
  {
    items,
    render,
    getKey,
    columns: columnsProp,
    gap,
    columnGap: columnGapProp,
    rowGap: rowGapProp,
    balanced = false,
    as: Component = "div",
    style,
    ...rest
  }: PlockProps<T>,
  ref: React.ForwardedRef<HTMLElement>,
) {
  const { columns, columnGap, rowGap } = useGrid({
    columns: columnsProp,
    gap,
    columnGap: columnGapProp,
    rowGap: rowGapProp,
  });

  const { heights, version, observer } = useHeightObserver(balanced);

  const keys = useMemo(() => {
    return items.map((item, idx) => {
      return getKey?.(item, idx) ?? idx;
    });
  }, [items, getKey]);

  const dataColumns = useMemo(() => {
    if (columns < 1) {
      return [];
    }

    // Until the first tiles are measured, the balanced layout starts from the default one.
    return observer && heights.size > 0
      ? createBalancedColumns(items.length, columns, (idx) => {
          return heights.get(keys[idx]) ?? 0;
        })
      : createColumns(items.length, columns);
    // `version` changes when `heights` does.
  }, [items.length, columns, keys, observer, heights, version]);

  return (
    <Component
      {...rest}
      ref={ref}
      style={{
        ...style,
        display: "grid",
        alignItems: "start",
        columnGap,
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      }}
    >
      {dataColumns.map((column, columnIdx) => {
        return (
          <div key={columnIdx} style={{ display: "grid", rowGap, minWidth: 0 }}>
            {column.map((idx) => {
              return (
                <Tile key={keys[idx]} tileKey={keys[idx]} observer={observer}>
                  {render(items[idx], idx)}
                </Tile>
              );
            })}
          </div>
        );
      })}
    </Component>
  );
}

const Tile = memo(function Tile({
  tileKey,
  observer,
  children,
}: {
  tileKey: React.Key;
  observer: HeightObserver | null;
  children: React.ReactNode;
}) {
  const ref = useObservedTile(observer, tileKey);

  return <div ref={ref}>{children}</div>;
});

/**
 * A responsive masonry grid.
 *
 * @example
 * <Plock
 *   items={photos}
 *   columns={{ base: 2, 768: 3, 1280: 4 }}
 *   gap={16}
 *   render={(photo) => <img src={photo.src} alt={photo.alt} />}
 * />
 */
export const Plock = forwardRef(PlockGrid) as <T>(
  props: PlockProps<T> & { ref?: React.Ref<HTMLElement> },
) => React.ReactElement | null;
