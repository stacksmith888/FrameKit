import * as R from "@framekit/kit/remotion";
import { appPreviewMeta } from "../meta";
import { useByFormat, useFormat } from "../shared/format";
import { asset, Center } from "../shared/Stage";
import { defineTemplate } from "../shared/template";
import type { Scene } from "../shared/timeline";
import type { AppPreviewProps } from "./schema";

type P = AppPreviewProps;

const SCREEN_SECONDS = 3;

/** Phone width per format: vertical is the main format, so the phone is largest there. */
function usePhoneWidth() {
  return useByFormat({ vertical: 560, square: 340, landscape: 380 });
}

function Intro({ p }: { p: P }) {
  const s = R.useSeconds();
  return (
    <Center className="gap-12 text-center">
      <R.LogoReveal
        logo={asset(p.app.icon)}
        name={p.app.name}
        durationInFrames={s(1.6)}
        delayInFrames={s(0.2)}
        className="text-[64px]"
      />
      <R.WordReveal
        text={p.app.tagline}
        durationInFrames={s(1)}
        delayInFrames={s(1.3)}
        className="max-w-[14em] text-[60px] font-semibold text-balance"
      />
    </Center>
  );
}

function Screen({ p, i }: { p: P; i: number }) {
  const s = R.useSeconds();
  const format = useFormat();
  const width = usePhoneWidth();
  const screen = p.screens[i]!;
  const side = format !== "vertical";
  return (
    <Center className={side ? "flex-row gap-24" : "gap-14"}>
      <div className={side ? "max-w-[10em] text-[72px]" : "text-center text-[68px]"}>
        <R.Enter effect="fade" durationInFrames={s(0.4)}>
          <div className="mb-3 text-[0.42em] font-semibold tracking-[0.12em] text-fk-primary uppercase">
            {i + 1} / {p.screens.length}
          </div>
        </R.Enter>
        <R.WordReveal
          as="h2"
          text={screen.caption}
          durationInFrames={s(0.9)}
          delayInFrames={s(0.2)}
          className="m-0 leading-[1.08] font-bold tracking-tight text-balance"
        />
      </div>
      <R.PhoneFrame
        screenshot={asset(screen.screenshot)}
        scroll={0.35}
        width={width}
        enter={i === 0 ? "rise" : "fade"}
        durationInFrames={s(SCREEN_SECONDS - 0.4)}
      />
    </Center>
  );
}

function Notifications({ p }: { p: P }) {
  const s = R.useSeconds();
  const format = useFormat();
  const width = usePhoneWidth();
  const list = p.notifications!;
  return (
    <Center className={format === "vertical" ? "gap-14" : "flex-row gap-24"}>
      <R.KineticHeadline
        text="Never miss a change"
        effect="mask"
        durationInFrames={s(1)}
        delayInFrames={s(0.1)}
        className={`max-w-[8em] ${format === "vertical" ? "text-center text-[80px]" : "text-[84px]"}`}
      />
      <R.PhoneFrame
        screenshot={asset(p.screens[0]!.screenshot)}
        enter="fade"
        width={width}
        durationInFrames={s(0.5)}
      >
        <div className="absolute inset-0 bg-black/50" aria-hidden="true" />
        <div className="absolute inset-x-[0.6em] top-[3.2em] text-[0.74em]">
          <R.NotificationStack
            notifications={list.map((n) => ({ ...n, app: p.app.name }))}
            visible={3}
            durationInFrames={s(0.9 * list.length + 0.4)}
            delayInFrames={s(0.5)}
          />
        </div>
      </R.PhoneFrame>
    </Center>
  );
}

function Review({ p }: { p: P }) {
  const s = R.useSeconds();
  const r = p.review!;
  return (
    <Center>
      <R.SocialPostCard
        author={r.author}
        handle={r.handle}
        avatar={asset(r.avatar)}
        text={r.text}
        likes={r.likes}
        durationInFrames={s(2.4)}
        delayInFrames={s(0.2)}
        className={useByFormat({
          vertical: "w-full text-[38px]",
          square: "w-[860px] text-[32px]",
          landscape: "w-[1100px] text-[34px]",
        })}
      />
    </Center>
  );
}

function Cta({ p }: { p: P }) {
  const s = R.useSeconds();
  const cta = p.cta ?? "Get the app";
  return (
    <Center className="gap-12 text-center">
      <R.LogoReveal
        logo={asset(p.app.icon)}
        name={p.app.name}
        durationInFrames={s(1.4)}
        delayInFrames={s(0.2)}
        className="text-[44px]"
      />
      <R.KineticHeadline
        text={cta}
        emphasis={[cta.split(/\s+/).at(-1) ?? ""]}
        effect="slam"
        durationInFrames={s(1.2)}
        delayInFrames={s(1)}
        className="text-[104px]"
      />
      <R.Enter effect="rise" durationInFrames={s(0.6)} delayInFrames={s(2)}>
        <div className="flex flex-col items-center gap-4">
          <div className="text-[44px] font-semibold text-fk-primary">{p.app.url}</div>
          {p.app.availability && (
            <div className="text-[32px] text-fk-muted">{p.app.availability}</div>
          )}
        </div>
      </R.Enter>
    </Center>
  );
}

export const appPreview = defineTemplate<P>({
  ...appPreviewMeta,
  scenes: (p): Scene[] => [
    { id: "intro", seconds: 3, render: () => <Intro p={p} /> },
    ...p.screens.map((_, i) => ({
      id: `screen-${i + 1}`,
      seconds: SCREEN_SECONDS,
      render: () => <Screen p={p} i={i} />,
    })),
    ...(p.notifications?.length
      ? [
          {
            id: "notifications",
            seconds: 2 + p.notifications.length * 0.9,
            render: () => <Notifications p={p} />,
          },
        ]
      : []),
    ...(p.review ? [{ id: "review", seconds: 4, render: () => <Review p={p} /> }] : []),
    { id: "cta", seconds: 4, render: () => <Cta p={p} /> },
  ],
});
