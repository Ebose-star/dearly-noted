import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { fontClass, paperClass, type FontId, type PaperId } from "@/lib/letter-options";

function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <path className="floral-stem" strokeWidth="1.4" d="M4 6c22 10 44 30 58 62M30 22c12-4 26-2 36 6M44 38c-4 12-2 26 6 36" />
      <ellipse className="floral-leaf" cx="22" cy="10" rx="10" ry="4" transform="rotate(8 22 10)" />
      <ellipse className="floral-leaf" cx="14" cy="24" rx="9" ry="3.6" transform="rotate(62 14 24)" />
      <ellipse className="floral-leaf" cx="52" cy="24" rx="9" ry="3.6" transform="rotate(-8 52 24)" />
      <ellipse className="floral-leaf" cx="40" cy="56" rx="9" ry="3.6" transform="rotate(78 40 56)" />
      <ellipse className="floral-leaf" cx="60" cy="52" rx="8" ry="3.2" transform="rotate(50 60 52)" />
      {[
        { x: 70, y: 30, r: 5.2 },
        { x: 50, y: 78, r: 4.6 },
        { x: 66, y: 72, r: 6 },
      ].map((f) => (
        <g key={`${f.x}-${f.y}`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle
              key={a}
              className="floral-petal"
              cx={f.x}
              cy={f.y - f.r}
              r={f.r * 0.78}
              transform={`rotate(${a} ${f.x} ${f.y})`}
            />
          ))}
          <circle className="floral-heart" cx={f.x} cy={f.y} r={f.r * 0.45} />
        </g>
      ))}
    </svg>
  );
}

export function PaperSheet({
  paper,
  font,
  className,
  children,
}: {
  paper: PaperId;
  font: FontId;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("sheet", paperClass(paper), fontClass(font), className)}>
      {paper === "floral" && (
        <>
          <Sprig className="pointer-events-none absolute -left-1 -top-1 h-28 w-28 opacity-75" />
          <Sprig className="pointer-events-none absolute -bottom-1 -right-1 h-28 w-28 rotate-180 opacity-75" />
        </>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
