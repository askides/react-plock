export type Pin = {
  id: number;
  /** Width / height of the tile. */
  ratio: number;
  /** One of the tile tones in the stylesheet, 0 to 3. */
  tone: number;
};

const ratios = [
  [3, 4],
  [1, 1],
  [4, 5],
  [2, 3],
  [4, 3],
  [9, 16],
  [3, 2],
];

export function createPin(id: number): Pin {
  // A cheap, stable shuffle, so the same id always looks the same.
  const seed = (id * 2654435761) >>> 0;
  const [width, height] = ratios[seed % ratios.length];

  return { id, ratio: width / height, tone: (seed >>> 8) % 4 };
}

export function createPins(start: number, count: number): Pin[] {
  return Array.from({ length: count }, (_, idx) => {
    return createPin(start + idx + 1);
  });
}

export function pinHeight(pin: Pin, columnWidth: number) {
  return columnWidth / pin.ratio;
}

export function ratioLabel(pin: Pin) {
  const match = ratios.find(([width, height]) => {
    return width / height === pin.ratio;
  });

  return match ? `${match[0]}:${match[1]}` : "";
}
