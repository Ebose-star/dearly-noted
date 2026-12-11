import { cn } from "@/lib/utils";
import { sealClass, type SealId } from "@/lib/letter-options";

export function WaxSeal({ seal, className }: { seal: SealId; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={cn(sealClass(seal), "block h-full w-full", className)}
    >
      <path
        className="seal-body"
        d="M50 4c9-2 16 4 24 7 9 3 15 10 17 19 2 8 6 15 4 24-2 9-5 17-12 23-6 6-12 13-21 15-9 2-18 2-26-2-8-4-17-7-22-15C9 67 3 59 4 50c0-9 1-18 7-25 5-7 11-14 19-17 7-3 13-3 20-4z"
      />
      <circle className="seal-well" cx="50" cy="50" r="31" />
      <circle className="seal-ring" cx="50" cy="50" r="31" strokeWidth="2.5" />
      <circle className="seal-ring" cx="50" cy="50" r="25" strokeWidth="0.8" strokeDasharray="1.5 3" />
      <path
        className="seal-emblem"
        d="M50 65C33 53 35 38 44 38c4 0 6 3 6 6 0-3 2-6 6-6 9 0 11 15-6 27z"
      />
      <ellipse className="seal-shine" cx="33" cy="24" rx="13" ry="5" transform="rotate(-38 33 24)" />
    </svg>
  );
}
