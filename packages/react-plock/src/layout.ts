/** Deals item indexes into columns in turn: 0, 1, 2, 0, 1, 2… */
export function createColumns(count: number, columns: number): number[][] {
  const result = Array.from<number[], number[]>({ length: columns }, () => {
    return [];
  });

  for (let idx = 0; idx < count; idx++) {
    result[idx % columns].push(idx);
  }

  return result;
}

/** Puts each item index, in order, into the column that is shortest so far. */
export function createBalancedColumns(
  count: number,
  columns: number,
  getHeight: (index: number) => number,
): number[][] {
  const result = Array.from<number[], number[]>({ length: columns }, () => {
    return [];
  });

  const heights = Array.from<number>({ length: columns }).fill(0);

  for (let idx = 0; idx < count; idx++) {
    let shortest = 0;

    for (let col = 1; col < columns; col++) {
      if (heights[col] < heights[shortest]) {
        shortest = col;
      }
    }

    result[shortest].push(idx);
    heights[shortest] += getHeight(idx);
  }

  return result;
}
