export type VirtualLayout = {
  /** Column of each item, by item index. */
  column: Int32Array;
  /** Top offset of each item in px, by item index. */
  top: Float64Array;
  /** Height of each item in px, by item index. */
  height: Float64Array;
  /** Item indexes in each column, top to bottom. */
  columns: number[][];
  /** Height of each column in px, without a trailing gap. */
  columnHeights: number[];
  /** Height of the tallest column in px. */
  totalHeight: number;
};

/**
 * Places every item in the shortest column, in order, like Pinterest does.
 * Runs in O(items × columns) and allocates typed arrays, so 100,000 items take a few ms.
 */
export function createVirtualLayout(
  count: number,
  columns: number,
  rowGap: number,
  getHeight: (index: number) => number,
): VirtualLayout {
  const column = new Int32Array(count);
  const top = new Float64Array(count);
  const height = new Float64Array(count);

  const columnItems = Array.from<number[], number[]>({ length: columns }, () => {
    return [];
  });

  // Next free offset in each column, including the gap after its last item.
  const offsets = Array.from<number>({ length: columns }).fill(0);

  for (let idx = 0; idx < count; idx++) {
    let shortest = 0;

    for (let col = 1; col < columns; col++) {
      if (offsets[col] < offsets[shortest]) {
        shortest = col;
      }
    }

    const itemHeight = getHeight(idx);

    column[idx] = shortest;
    top[idx] = offsets[shortest];
    height[idx] = itemHeight;
    columnItems[shortest].push(idx);
    offsets[shortest] += itemHeight + rowGap;
  }

  const columnHeights = offsets.map((offset, col) => {
    return columnItems[col].length ? offset - rowGap : 0;
  });

  return {
    column,
    top,
    height,
    columns: columnItems,
    columnHeights,
    totalHeight: Math.max(0, ...columnHeights),
  };
}

/**
 * Returns the indexes of the items that overlap the range from `start` to `end` px,
 * sorted by index. Uses a binary search in each column, whose tops only grow.
 */
export function findVisibleItems(layout: VirtualLayout, start: number, end: number): number[] {
  const visible: number[] = [];

  for (const items of layout.columns) {
    // First item whose bottom is past `start`.
    let low = 0;
    let high = items.length;

    while (low < high) {
      const mid = (low + high) >> 1;
      const idx = items[mid];

      if (layout.top[idx] + layout.height[idx] <= start) {
        low = mid + 1;
      } else {
        high = mid;
      }
    }

    for (let pos = low; pos < items.length && layout.top[items[pos]] < end; pos++) {
      visible.push(items[pos]);
    }
  }

  // `visible` is local, so sorting it in place is safe. toSorted needs ES2023.
  // oxlint-disable-next-line unicorn/no-array-sort
  return visible.sort((a, b) => {
    return a - b;
  });
}
