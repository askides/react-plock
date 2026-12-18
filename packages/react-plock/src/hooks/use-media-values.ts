import { useCallback, useMemo, useSyncExternalStore } from "react";

const noop = () => {};

function getServerIndex() {
  return 0;
}

/**
 * Picks the values for the current breakpoint. The server and the first client render use
 * the first value, so the grid renders on the server and hydrates without a mismatch.
 */
export function useMediaValues(
  medias: number[] | undefined,
  columns: number[],
  columnGap: number[],
  rowGap: number[],
) {
  // Keyed by value, so an inline `config={{ media: [...] }}` doesn't resubscribe on every render.
  const mediaKey = medias ? medias.join(",") : "";

  const queries = useMemo(() => {
    if (!mediaKey || typeof window === "undefined" || !window.matchMedia) {
      return [];
    }

    return mediaKey.split(",").map((media) => {
      return window.matchMedia(`(min-width: ${media}px)`);
    });
  }, [mediaKey]);

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!queries.length) {
        return noop;
      }

      for (const query of queries) {
        query.addEventListener("change", onChange);
      }

      return () => {
        for (const query of queries) {
          query.removeEventListener("change", onChange);
        }
      };
    },
    [queries],
  );

  const getIndex = useCallback(() => {
    let matches = 0;

    for (const query of queries) {
      if (query.matches) {
        matches++;
      }
    }

    return Math.max(0, Math.min(queries.length - 1, matches));
  }, [queries]);

  const idx = useSyncExternalStore(subscribe, getIndex, getServerIndex);

  const columnsValue = columns[idx];
  const columnGapValue = columnGap[idx];
  const rowGapValue = rowGap[idx];

  return useMemo(() => {
    return { columns: columnsValue, columnGap: columnGapValue, rowGap: rowGapValue };
  }, [columnsValue, columnGapValue, rowGapValue]);
}
