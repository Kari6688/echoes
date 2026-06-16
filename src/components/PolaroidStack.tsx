import type { CSSProperties } from "react";
import type { Fragment } from "../lib/types";

const ROTATIONS = [-9, 6, -4, 8, -7, 3, -5, 5, -2, 7];
const SHIFTS = [
  { x: 0, y: 0 },
  { x: 28, y: -12 },
  { x: -22, y: 8 },
  { x: 44, y: 4 },
  { x: -38, y: -6 },
  { x: 14, y: 16 },
  { x: -8, y: -18 },
  { x: 52, y: -8 },
  { x: -48, y: 10 },
  { x: 20, y: -4 },
];

interface Props {
  fragments: Fragment[];
  max?: number;
  size?: "lg" | "sm";
}

export default function PolaroidStack({ fragments, max = 8, size = "lg" }: Props) {
  const items = [...fragments]
    .sort((a, b) => b.addedAt - a.addedAt)
    .slice(0, max);

  if (items.length === 0) {
    return (
      <div className={`polaroid-stack polaroid-stack--${size} is-empty`}>
        <div className="polaroid polaroid--ghost" style={{ "--rot": "-6deg" } as CSSProperties} />
        <div className="polaroid polaroid--ghost" style={{ "--rot": "4deg" } as CSSProperties} />
        <div className="polaroid polaroid--ghost" style={{ "--rot": "-2deg" } as CSSProperties} />
      </div>
    );
  }

  return (
    <div className={`polaroid-stack polaroid-stack--${size}`}>
      {items.map((f, i) => {
        const shift = SHIFTS[i % SHIFTS.length];
        const rot = ROTATIONS[i % ROTATIONS.length];
        return (
          <figure
            key={f.id}
            className="polaroid"
            style={
              {
                "--rot": `${rot}deg`,
                "--x": `${shift.x}px`,
                "--y": `${shift.y}px`,
                "--z": i,
              } as CSSProperties
            }
          >
            <img src={f.dataUrl} alt="" />
          </figure>
        );
      })}
    </div>
  );
}
