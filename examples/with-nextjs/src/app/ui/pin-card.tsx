import { type Pin, ratioLabel } from "../pins";

export function PinCard({ pin }: { pin: Pin }) {
  return (
    <div
      className="tile"
      style={{
        aspectRatio: pin.ratio,
        backgroundImage: `linear-gradient(135deg, ${pin.from}, ${pin.to})`,
      }}
    >
      <span className="tile-id">#{pin.id}</span>
      <span className="tile-ratio">{ratioLabel(pin)}</span>
    </div>
  );
}
