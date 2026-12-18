import type React from "react";
import { forwardRef, memo, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { useGrid } from "../hooks/use-grid";
import {
  type HeightObserver,
  useHeightObserver,
  useObservedTile,
} from "../hooks/use-height-observer";
import { useLatest } from "../hooks/use-latest";
import type { GridProps } from "../types";
import { useContainerWidth } from "./hooks/use-container-width";
import { useVisibleItems } from "./hooks/use-visible-items";
import { createVirtualLayout } from "./layout";

export type PlockVirtualProps<T> = GridProps<T> & {
  /**
   * The item's height before it is measured, such as `columnWidth * image.height / image.width`.
   * With an exact value, tiles never move once they're measured. Defaults to `columnWidth`.
   */
  estimateHeight?: (item: T, columnWidth: number) => number;
  /** How far above and below the viewport to render tiles, in px. Defaults to 600. */
  overscan?: number;
  /** The element that scrolls the grid, when it isn't the window. */
  scrollElement?: React.RefObject<HTMLElement | null>;
  /** Called once per `items` length when the shortest column ends within `overscan` px. */
  onEndReached?: () => void;
};

function PlockVirtualGrid<T>(
  {
    items,
    render,
    getKey,
    columns: columnsProp,
    gap,
    columnGap: columnGapProp,
    rowGap: rowGapProp,
    estimateHeight,
    overscan = 600,
    scrollElement,
    onEndReached,
    as: Component = "div",
    style,
    ...rest
  }: PlockVirtualProps<T>,
  ref: React.ForwardedRef<HTMLElement>,
) {
  const containerRef = useRef<HTMLElement>(null);

  useImperativeHandle(ref, () => {
    return containerRef.current as HTMLElement;
  });

  const { columns, columnGap, rowGap } = useGrid({
    columns: columnsProp,
    gap,
    columnGap: columnGapProp,
    rowGap: rowGapProp,
  });

  const width = useContainerWidth(containerRef);
  const columnWidth = columns > 0 ? Math.max(0, (width - columnGap * (columns - 1)) / columns) : 0;
  const { heights, version, observer } = useHeightObserver();
  const estimateHeightRef = useLatest(estimateHeight);

  const keys = useMemo(() => {
    return items.map((item, idx) => {
      return getKey?.(item, idx) ?? idx;
    });
  }, [items, getKey]);

  const layout = useMemo(() => {
    return createVirtualLayout(columnWidth > 0 ? items.length : 0, columns, rowGap, (idx) => {
      return (
        heights.get(keys[idx]) ??
        estimateHeightRef.current?.(items[idx], columnWidth) ??
        columnWidth
      );
    });
    // `version` changes when `heights` does.
  }, [items, keys, columns, rowGap, columnWidth, heights, version, estimateHeightRef]);

  const { visible, range } = useVisibleItems({ containerRef, scrollElement, layout, overscan });

  useEndReached({ layout, end: range.end, count: items.length, onEndReached });

  return (
    <Component
      {...rest}
      ref={containerRef}
      style={{ ...style, position: "relative", height: layout.totalHeight }}
    >
      {visible.map((idx) => {
        return (
          <Tile
            key={keys[idx]}
            tileKey={keys[idx]}
            observer={observer}
            x={layout.column[idx] * (columnWidth + columnGap)}
            y={layout.top[idx]}
            width={columnWidth}
          >
            {render(items[idx], idx)}
          </Tile>
        );
      })}
    </Component>
  );
}

/** Calls `onEndReached` once per list length, when the shortest column ends near the viewport. */
function useEndReached({
  layout,
  end,
  count,
  onEndReached,
}: {
  layout: ReturnType<typeof createVirtualLayout>;
  end: number;
  count: number;
  onEndReached?: () => void;
}) {
  const onEndReachedRef = useLatest(onEndReached);
  const calledFor = useRef(-1);

  useEffect(() => {
    if (
      layout.totalHeight &&
      calledFor.current !== count &&
      end >= Math.min(...layout.columnHeights)
    ) {
      calledFor.current = count;
      onEndReachedRef.current?.();
    }
  }, [layout, end, count, onEndReachedRef]);
}

const Tile = memo(function Tile({
  tileKey,
  observer,
  x,
  y,
  width,
  children,
}: {
  tileKey: React.Key;
  observer: HeightObserver | null;
  x: number;
  y: number;
  width: number;
  children: React.ReactNode;
}) {
  const ref = useObservedTile(observer, tileKey);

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
      {children}
    </div>
  );
});

/**
 * A masonry grid that only mounts the tiles near the viewport, for lists of any length.
 * Takes the same props as `Plock`, plus `estimateHeight`, `overscan`, `scrollElement` and
 * `onEndReached`.
 *
 * @example
 * <PlockVirtual
 *   items={pins}
 *   getKey={(pin) => pin.id}
 *   columns={{ base: 2, 1024: 4 }}
 *   gap={12}
 *   estimateHeight={(pin, width) => (width * pin.height) / pin.width}
 *   onEndReached={loadMore}
 *   render={(pin) => <img src={pin.src} alt="" />}
 * />
 */
export const PlockVirtual = forwardRef(PlockVirtualGrid) as <T>(
  props: PlockVirtualProps<T> & { ref?: React.Ref<HTMLElement> },
) => React.ReactElement | null;
