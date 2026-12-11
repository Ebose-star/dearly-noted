import { cn } from "@/lib/utils";
import { fontClass, paperClass, type Letter } from "@/lib/letter-options";
import { WaxSeal } from "./WaxSeal";

export type EnvelopeStage = "sealed" | "breaking" | "opening" | "rising" | "leaving";

const ORDER: EnvelopeStage[] = ["sealed", "breaking", "opening", "rising", "leaving"];

export function Envelope({
  letter,
  stage,
  onOpen,
}: {
  letter: Letter;
  stage: EnvelopeStage;
  onOpen: () => void;
}) {
  const at = (s: EnvelopeStage) => ORDER.indexOf(stage) >= ORDER.indexOf(s);
  return (
    <div
      className="envelope"
      data-broken={at("breaking")}
      data-open={at("opening")}
      data-risen={at("rising")}
      data-leaving={at("leaving")}
    >
      <div className="envelope-back" />
      <div
        className={cn("envelope-letter", paperClass(letter.paper), fontClass(letter.font))}
        aria-hidden="true"
      >
        <p className="truncate text-sm leading-6">Dear {letter.recipient},</p>
        <p className="line-clamp-3 text-xs leading-5 opacity-70">{letter.message}</p>
      </div>
      <div className="envelope-front">
        <p className="envelope-name">{letter.recipient}</p>
      </div>
      <div className="envelope-flap-wrap">
        <div className="envelope-flap" />
      </div>
      <button
        type="button"
        className={cn("envelope-seal", stage === "sealed" && "animate-seal-breathe")}
        onClick={onOpen}
        disabled={stage !== "sealed"}
        aria-label="Break the wax seal to open your letter"
      >
        <span className="seal-half seal-half-l">
          <WaxSeal seal={letter.seal} />
        </span>
        <span className="seal-half seal-half-r">
          <WaxSeal seal={letter.seal} />
        </span>
      </button>
    </div>
  );
}
