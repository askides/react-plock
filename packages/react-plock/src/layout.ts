export function asList(data: number | number[]) {
  return Array.isArray(data) ? data : [data];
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
      if (idx < data[jdx].length) {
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
