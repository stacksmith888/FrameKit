// The "screen recording" this example plays: a fictional analytics dashboard (Tallyhouse) built
// from kit components, with a cursor looking around, rendered once to recording.mp4:
//
//   pnpm --filter @framekit/studio exec remotion render screen-recording-explainer-recording \
//     src/examples/product-demos/screen-recording-explainer/recording.mp4 --muted --crf=30
//
// Swap recording.mp4 for a real screen capture of your product (1280×800 or any 16:10 size)
// and adjust the regions in props.json. All numbers here are sample data.
import {
  AnimatedCursor,
  BarChart,
  DashboardMockup,
  LineChart,
  useSeconds,
} from "@framekit/kit/remotion";
import { presets, ThemeProvider } from "@framekit/kit/theme";
import { AbsoluteFill } from "remotion";

export const RECORDING = { width: 1280, height: 800, seconds: 14 } as const;

export function RecordingSource() {
  const s = useSeconds();
  return (
    <ThemeProvider theme={presets.light} className="h-full w-full bg-fk-background">
      <AbsoluteFill>
        <DashboardMockup
          title="Tallyhouse"
          nav={["Overview", "Pages", "Sources", "Goals", "Settings"]}
          activeNav={0}
          metrics={[
            { label: "Visitors", value: "18,240", change: 12.4 },
            { label: "Sign-ups", value: "1,106", change: 8.1 },
            { label: "Bounce rate", value: "38%", change: -3.2 },
          ]}
          panelTitles={["Visitors per day", "Top pages"]}
          panels={[
            <LineChart
              key="line"
              series={[{ name: "Visitors", values: [2100, 2380, 2290, 2650, 2810, 2540, 3020] }]}
              labels={["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
              height="100%"
              showLegend={false}
              durationInFrames={s(1.6)}
              delayInFrames={s(1.2)}
            />,
            <BarChart
              key="bars"
              data={[
                { label: "/pricing", value: 4210 },
                { label: "/docs", value: 3380 },
                { label: "/blog", value: 2470 },
                { label: "/signup", value: 1890 },
              ]}
              orientation="horizontal"
              height="100%"
              durationInFrames={s(1.4)}
              delayInFrames={s(1.5)}
            />,
          ]}
          aspectRatio="16 / 10"
          durationInFrames={s(2)}
          className="w-full text-[17px]"
        />
        <AnimatedCursor
          waypoints={[
            { x: 88, y: 92 },
            { x: 36, y: 22, pause: 1.6 },
            { x: 60, y: 22, pause: 1.2 },
            { x: 40, y: 62, click: true, pause: 1.8 },
            { x: 80, y: 58, click: true, pause: 1.6 },
            { x: 92, y: 90 },
          ]}
          size={26}
          durationInFrames={s(11)}
          delayInFrames={s(2.6)}
        />
      </AbsoluteFill>
    </ThemeProvider>
  );
}
