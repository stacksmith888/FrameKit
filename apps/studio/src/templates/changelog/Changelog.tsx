import * as R from "@framekit/kit/remotion";
import { useFormat } from "../shared/format";
import { Heading } from "../shared/Heading";
import { asset, Center } from "../shared/Stage";
import { changelogMeta } from "../meta";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import { type ChangelogHighlight, type ChangelogProps } from "./schema";

type P = ChangelogProps;

const TAG: Record<
  Exclude<P["changes"][number]["type"], "more">,
  { label: string; color: string }
> = {
  new: { label: "New", color: "var(--fk-primary)" },
  improved: { label: "Improved", color: "var(--fk-accent)" },
  fixed: { label: "Fixed", color: "var(--fk-positive)" },
};

const PILL = "w-[6.6em] shrink-0 rounded-full py-[0.15em] text-center text-[0.6em]";

function Intro({ p }: { p: P }) {
  const s = R.useSeconds();
  const size = { vertical: "text-[54px]", square: "text-[48px]", landscape: "text-[50px]" }[
    useFormat()
  ];
  return (
    <Center>
      <R.TitleCard
        eyebrow={p.date}
        title={`What's new in v${p.version}`}
        subtitle={p.product.name}
        durationInFrames={s(2.2)}
        delayInFrames={s(0.3)}
        className={`max-w-[22em] ${size}`}
      />
    </Center>
  );
}

/**
 * The square frame holds about eight rows of change text at full size; longer lists get smaller
 * text. A row holds about 30 characters there.
 */
function squareSize(changes: P["changes"]): string {
  const rows = changes.reduce(
    (n, c) => n + Math.ceil(c.title.length / 30) + (c.description ? 1 : 0),
    0,
  );
  return rows <= 8 ? "text-[42px]" : rows <= 10 ? "text-[34px]" : "text-[30px]";
}

function Changes({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const items = p.changes.map((c) => (
    <div key={c.title} className="flex items-baseline gap-[0.6em]">
      {c.type === "more" ? (
        // No tag, but aligned with the tagged lines.
        <span className={PILL} aria-hidden />
      ) : (
        <span
          className={`${PILL} font-bold tracking-wide uppercase`}
          style={{
            color: TAG[c.type].color,
            background: `color-mix(in srgb, ${TAG[c.type].color} 14%, transparent)`,
          }}
        >
          {TAG[c.type].label}
        </span>
      )}
      <span className="flex flex-col">
        <span className={c.type === "more" ? "font-semibold text-fk-muted" : "font-semibold"}>
          {c.title}
        </span>
        {c.description && <span className="text-[0.75em] text-fk-muted">{c.description}</span>}
      </span>
    </div>
  ));
  return (
    <div className="flex flex-1 flex-col justify-center gap-14">
      <Heading eyebrow={`v${p.version}`} title="In this release" />
      <R.StaggerList
        items={items}
        effect="slide-left"
        gap="0.8em"
        durationInFrames={s(0.45 * p.changes.length + 0.6)}
        delayInFrames={s(0.9)}
        className={
          format === "landscape"
            ? "text-[40px]"
            : format === "square"
              ? squareSize(p.changes)
              : "text-[42px]"
        }
      />
    </div>
  );
}

function Highlight({ h, p }: { h: ChangelogHighlight; p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const landscape = format === "landscape";
  const visual =
    h.kind === "toast" ? (
      <div
        className={
          { vertical: "text-[34px]", square: "text-[30px]", landscape: "text-[38px]" }[format]
        }
      >
        <R.ToastPop
          title={h.toastTitle}
          description={h.toastDescription}
          variant={h.variant}
          from="bottom"
          showTimer
          durationInFrames={s(2.8)}
          delayInFrames={s(1)}
        />
      </div>
    ) : (
      <R.PhoneFrame
        screenshot={asset(h.screenshot)}
        screenshotAlt={h.title}
        scroll={0.45}
        width={{ vertical: 520, square: 330, landscape: 380 }[format]}
        durationInFrames={s(3.6)}
        delayInFrames={s(0.6)}
      />
    );
  return (
    <div
      className={
        landscape
          ? "flex flex-1 items-center justify-between gap-20"
          : "flex flex-1 flex-col items-center justify-center gap-14"
      }
    >
      <div className={landscape ? "flex w-[760px] flex-col gap-8" : "flex flex-col gap-8"}>
        <Heading eyebrow={`New in v${p.version}`} title={h.title} />
        <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(1.1)}>
          <div className="text-[36px] leading-snug text-fk-muted">{h.caption}</div>
        </R.Enter>
      </div>
      <div className={landscape ? "flex w-[760px] justify-center" : "flex justify-center"}>
        {visual}
      </div>
    </div>
  );
}

function Outro({ p }: { p: P }) {
  const s = R.useSeconds();
  return (
    <Center className="gap-14 text-center">
      <R.LogoReveal
        logo={asset(p.product.logo)}
        name={p.product.name}
        tagline={`v${p.version} · ${p.date}`}
        durationInFrames={s(1.8)}
        delayInFrames={s(0.2)}
        className="text-[40px]"
      />
      <R.HighlightSweep
        as="h2"
        text={p.outro.headline}
        highlight={p.outro.headline}
        durationInFrames={s(0.9)}
        delayInFrames={s(2)}
        className="m-0 text-[60px] font-bold tracking-tight"
      />
      <R.Typewriter
        as="div"
        text={p.product.url}
        durationInFrames={s(1.2)}
        delayInFrames={s(2.6)}
        className="font-fk-mono text-[34px] text-fk-muted"
      />
    </Center>
  );
}

export const changelog = defineTemplate<P>({
  ...changelogMeta,
  scenes: (p): Scene[] => [
    { id: "intro", seconds: 4, render: () => <Intro p={p} /> },
    {
      id: "changes",
      seconds: 3.5 + 0.8 * p.changes.length,
      render: () => <Changes p={p} />,
    },
    ...p.highlights.map((h, i) => ({
      id: `highlight-${i + 1}`,
      seconds: 5.5,
      render: () => <Highlight h={h} p={p} />,
    })),
    { id: "outro", seconds: 5, render: () => <Outro p={p} /> },
  ],
});
