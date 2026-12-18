import { useMemo } from 'react';

export function useGridStyles(columns: number, gap: number) {
  return useMemo(
    () => {return {
      display: 'grid',
      alignItems: 'start',
      gridColumnGap: gap,
      gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
    }},
    [columns, gap]
  );
}
