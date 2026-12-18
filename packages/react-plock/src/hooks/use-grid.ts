import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { Responsive } from "../types";

const noop = () => {};

function getServerWidth() {
  return 0;
}

/** The min-width breakpoints used by any of the values, smallest first. */
export function getBreakpoints(values: Responsive<unknown>[]) {
  const breakpoints = new Set<number>();

  for (const value of values) {
    if (typeof value === "object" && value !== null) {
      for (const key of Object.keys(value)) {
        if (key !== "base") {
          breakpoints.add(Number(key));
        }
      }
    }
  }

  // A fresh array, so sorting it in place is safe. toSorted needs ES2023.
  // oxlint-disable-next-line unicorn/no-array-sort
  return [...breakpoints].sort((a, b) => {
    return a - b;
  });
}

/** The value for a viewport that matches every breakpoint up to `width`. */
export function resolve<V>(value: Responsive<V>, width: number): V {
  if (typeof value !== "object" || value === null) {
    return value as V;
  }

  const map = value as { base: V } & Record<number, V>;
  let result = map.base;
  let best = -1;

  for (const key of Object.keys(map)) {
    const minWidth = Number(key);

    if (key !== "base" && minWidth <= width && minWidth > best) {
      best = minWidth;
      result = map[minWidth];
    }
  }

  return result;
}

/**
 * The largest breakpoint the viewport matches, or 0. The server and the first client render
 * use 0, so the grid renders on the server with `base` values and hydrates without a mismatch.
 */
export function useBreakpoint(breakpoints: number[]) {
  // Keyed by value, so a new array with the same breakpoints doesn't resubscribe.
  const key = breakpoints.join(",");

  const queries = useMemo(() => {
    if (!key || typeof window === "undefined" || !window.matchMedia) {
      return [];
    }

    return key.split(",").map((minWidth) => {
      return { minWidth: Number(minWidth), query: window.matchMedia(`(min-width: ${minWidth}px)`) };
    });
  }, [key]);

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!queries.length) {
        return noop;
      }

      for (const { query } of queries) {
        query.addEventListener("change", onChange);
      }

      return () => {
        for (const { query } of queries) {
          query.removeEventListener("change", onChange);
        }
      };
    },
    [queries],
  );

  const getWidth = useCallback(() => {
    let width = 0;

    for (const { minWidth, query } of queries) {
      if (query.matches) {
        width = minWidth;
      }
    }

    return width;
  }, [queries]);

  return useSyncExternalStore(subscribe, getWidth, getServerWidth);
}

/** Resolves the grid props for the current viewport. */
export function useGrid({
  columns,
  gap = 0,
  columnGap,
  rowGap,
}: {
  columns: Responsive<number>;
  gap?: Responsive<number>;
  columnGap?: Responsive<number>;
  rowGap?: Responsive<number>;
}) {
  const width = useBreakpoint(getBreakpoints([columns, gap, columnGap, rowGap]));

  return {
    columns: resolve(columns, width),
    columnGap: resolve(columnGap ?? gap, width),
    rowGap: resolve(rowGap ?? gap, width),
  };
}
