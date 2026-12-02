import { CounterDemo } from "@/components/CounterDemo";

const usage = `// Web: animates when scrolled into view
import { Counter } from "@framekit/kit/web";
<Counter from={0} to={128400} prefix="$" durationMs={2000} />

// Video: progress comes from the current frame
import { Counter } from "@framekit/kit/remotion";
<Counter from={0} to={128400} prefix="$" durationInFrames={60} />`;

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-6 py-16">
      <header className="max-w-2xl space-y-4">
        <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase">FrameKit</p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          One component. Web and video.
        </h1>
        <p className="text-lg text-slate-600">
          The same AnimatedCounter, with the same props and theme, running live on the left and
          rendered frame by frame by Remotion on the right.
        </p>
      </header>

      <CounterDemo />

      <pre className="overflow-x-auto rounded-xl bg-slate-950 p-5 font-mono text-sm leading-relaxed text-slate-100">
        <code>{usage}</code>
      </pre>
    </main>
  );
}
