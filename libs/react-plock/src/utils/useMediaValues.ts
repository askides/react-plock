import { useState, useEffect } from "react";

export function useMediaValues(
  medias: number[] | undefined,
  columns: number[],
  columnGap: number[],
  rowGap: number[],
) {
  const [values, setValues] = useState({ columns: 0, columnGap: 1, rowGap: 1 });

  useEffect(() => {
    if (!medias) {
      setValues({
        columns: columns[0],
        columnGap: columnGap[0],
        rowGap: rowGap[0],
      });

      return;
    }

    const mediaQueries = medias.map((media) => {
      return window.matchMedia(`(min-width: ${media}px)`);
    });

    const onSizeChange = () => {
      let matches = 0;

      mediaQueries.forEach((mediaQuery) => {
        if (mediaQuery.matches) {
          matches++;
        }
      });

      // Update Values
      const idx = Math.min(mediaQueries.length - 1, Math.max(0, matches));

      setValues({
        columns: columns[idx],
        columnGap: columnGap[idx],
        rowGap: rowGap[idx],
      });
    };

    // Initial Call
    onSizeChange();

    // Apply Listeners
    for (const mediaQuery of mediaQueries) {
      mediaQuery.addEventListener("change", onSizeChange);
    }

    return () => {
      for (const mediaQuery of mediaQueries) {
        mediaQuery.removeEventListener("change", onSizeChange);
      }
    };
  }, [medias, columns, columnGap, rowGap]);

  return values;
}
