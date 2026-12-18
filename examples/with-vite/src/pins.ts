export type Pin = {
  id: number;
  /** Width / height of the tile. */
  ratio: number;
  /** Start and end colours of the tile's gradient. */
  from: string;
  to: string;
};

const palettes = [
  ["#ff9a8b", "#ff6a88"],
  ["#a18cd1", "#fbc2eb"],
  ["#84fab0", "#8fd3f4"],
  ["#fccb90", "#d57eeb"],
  ["#43e97b", "#38f9d7"],
  ["#fa709a", "#fee140"],
  ["#30cfd0", "#330867"],
  ["#5ee7df", "#b490ca"],
  ["#f6d365", "#fda085"],
  ["#667eea", "#764ba2"],
  ["#89f7fe", "#66a6ff"],
  ["#fddb92", "#d1fdff"],
];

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

  const [from, to] = palettes[(seed >>> 8) % palettes.length];

  return { id, ratio: width / height, from, to };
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
