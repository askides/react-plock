import { type Pin, ratioLabel } from "../pins";

export function PinCard({ pin }: { pin: Pin }) {
  return (
    <div className={`tile tone-${pin.tone}`} style={{ aspectRatio: pin.ratio }}>
      <span className="tile-id">{pin.id}</span>
      <span className="tile-ratio">{ratioLabel(pin)}</span>
    </div>
  );
}
