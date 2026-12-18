import { CAPTION_HEIGHT, type Pin } from "../pins";

export function PinCard({ pin }: { pin: Pin }) {
  return (
    <article className="pin">
      <div
        className="pin-art"
        style={{
          aspectRatio: pin.ratio,
          backgroundImage: `linear-gradient(135deg, ${pin.from}, ${pin.to})`,
        }}
      >
        <span className="pin-id">#{pin.id}</span>
      </div>
      <div className="pin-caption" style={{ height: CAPTION_HEIGHT }}>
        <span className="pin-avatar" style={{ backgroundColor: pin.from }}>
          {pin.author[0]}
        </span>
        <span className="pin-text">
          <strong>{pin.title}</strong>
          <span>{pin.author}</span>
        </span>
      </div>
    </article>
  );
}
