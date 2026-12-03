// The Pro preview mark over the video panel (the Player, or the still shown before play).
// Its own module so the still doesn't need the Player's code.
import { WATERMARK_TEXT } from "../gating";

/** The Pro preview mark, over the video only; the Player stays usable underneath. */
export function Watermark() {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
      data-testid="pg-watermark"
    >
      <span className="-rotate-12 rounded-md border border-white/30 bg-slate-950/35 px-4 py-2 text-[clamp(14px,3.2vw,30px)] font-bold tracking-wide whitespace-nowrap text-white/80 shadow-sm backdrop-blur-[1px] select-none">
        {WATERMARK_TEXT}
      </span>
    </div>
  );
}
