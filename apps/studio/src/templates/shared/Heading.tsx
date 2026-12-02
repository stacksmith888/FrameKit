import * as R from "@framekit/kit/remotion";
import { useFormat } from "./format";

/** Eyebrow + title used at the top of chart and list scenes. Built from kit components. */
export function Heading({
  eyebrow,
  title,
  delay = 0.1,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  delay?: number;
  align?: "left" | "center";
}) {
  const s = R.useSeconds();
  const format = useFormat();
  const size = format === "landscape" ? "text-[64px]" : "text-[68px]";
  return (
    <div
      className={align === "center" ? "flex flex-col items-center text-center" : "flex flex-col"}
    >
      {eyebrow && (
        <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(delay)}>
          <div className="mb-4 text-[28px] font-semibold tracking-[0.12em] text-fk-primary uppercase">
            {eyebrow}
          </div>
        </R.Enter>
      )}
      <R.WordReveal
        as="h2"
        text={title}
        durationInFrames={s(1)}
        delayInFrames={s(delay + 0.15)}
        className={`m-0 ${size} leading-[1.05] font-bold tracking-tight`}
      />
    </div>
  );
}
