export type Pin = {
  id: number;
  title: string;
  author: string;
  /** Width / height of the artwork. */
  ratio: number;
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

const adjectives = ["Quiet", "Golden", "Velvet", "Electric", "Misty", "Paper", "Coral", "Lunar"];
const nouns = ["Harbor", "Garden", "Canyon", "Studio", "Meadow", "Skyline", "Lagoon", "Atlas"];
const authors = ["Ada", "Bruno", "Chiara", "Dev", "Elif", "Femi", "Greta", "Hiro", "Iris"];

/** Height of the caption under each artwork, in px. Fixed, so tile heights are known up front. */
export const CAPTION_HEIGHT = 56;

export function createPin(id: number): Pin {
  // A cheap, stable shuffle, so the same id always looks the same.
  const seed = (id * 2654435761) >>> 0;
  const [from, to] = palettes[seed % palettes.length];

  return {
    id,
    title: `${adjectives[(seed >>> 4) % adjectives.length]} ${nouns[(seed >>> 8) % nouns.length]}`,
    author: authors[(seed >>> 12) % authors.length],
    // Between 0.6 (tall) and 1.4 (wide), like photos.
    ratio: 0.6 + ((seed >>> 16) % 81) / 100,
    from,
    to,
  };
}

export function createPins(start: number, count: number): Pin[] {
  return Array.from({ length: count }, (_, idx) => {
    return createPin(start + idx + 1);
  });
}

export function pinHeight(pin: Pin, columnWidth: number) {
  return columnWidth / pin.ratio + CAPTION_HEIGHT;
}
