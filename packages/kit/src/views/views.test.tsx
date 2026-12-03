// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { fixtures } from "../test/fixtures.js";
import { AnimatedCursorView } from "./AnimatedCursorView.js";
import { BrowserFrameView } from "./BrowserFrameView.js";
import { CodeTyperView } from "./CodeTyperView.js";
import { LogoRevealView } from "./LogoRevealView.js";
import { StaggerListView } from "./StaggerListView.js";
import { ToastPopView } from "./ToastPopView.js";
import { TypingInputView } from "./TypingInputView.js";
import { BarChartView } from "./BarChartView.js";
import { CaptionsView } from "./CaptionsView.js";
import { ComparisonBarsView } from "./ComparisonBarsView.js";
import { HighlightSweepView } from "./HighlightSweepView.js";
import { KpiCardView } from "./KpiCardView.js";
import { LineChartView } from "./LineChartView.js";
import { AreaChartView } from "./AreaChartView.js";
import { ContributionHeatmapView } from "./ContributionHeatmapView.js";
import { SparklineView } from "./SparklineView.js";
import { ImageProvider } from "./media.js";
import { ProgressRingView } from "./ProgressRingView.js";
import { QuoteCardView } from "./QuoteCardView.js";
import { TitleCardView } from "./TitleCardView.js";
import { TypewriterView } from "./TypewriterView.js";
import { WordRevealView } from "./WordRevealView.js";
import { DataNoteView } from "./DataNoteView.js";
import { GradientBackdropView } from "./GradientBackdropView.js";
import { SegmentedProgressView } from "./SegmentedProgressView.js";

afterEach(cleanup);

describe("charts are accessible images", () => {
  it.each([
    [
      "BarChart",
      () => <BarChartView progress={0} {...fixtures.BarChart} />,
      /^Bar chart\. Jan: 120/,
    ],
    [
      "LineChart",
      () => <LineChartView progress={0} {...fixtures.LineChart} />,
      /^Line chart\. Revenue: 12, 18/,
    ],
    [
      "ProgressRing",
      () => <ProgressRingView progress={0} {...fixtures.ProgressRing} />,
      /^Goal: 72%/,
    ],
    [
      "ComparisonBars",
      () => <ComparisonBarsView progress={0} {...fixtures.ComparisonBars} />,
      /^Comparison chart, Before versus After\. Build time \(s\): 92 to 31/,
    ],
    [
      "AreaChart",
      () => <AreaChartView progress={0} {...fixtures.AreaChart} />,
      /^Stacked area chart\. Pro: 12, 18, 15, 27; Team: 4, 6, 9, 12\. Total: 16/,
    ],
    [
      "ContributionHeatmap",
      () => <ContributionHeatmapView progress={0} {...fixtures.ContributionHeatmap} />,
      /^Calendar heatmap\. 91 commits from 2026-01-01/,
    ],
    [
      "Sparkline",
      () => <SparklineView progress={0} {...fixtures.Sparkline} />,
      /^Trend of 7 values from 3 to 16, ending at 16/,
    ],
  ])("%s has role=img and a final-value aria-label even at progress 0", (_n, el, label) => {
    render(el());
    expect(screen.getAllByRole("img")[0]!.getAttribute("aria-label")).toMatch(label);
  });

  it("ariaLabel overrides the generated description", () => {
    render(<BarChartView progress={1} {...fixtures.BarChart} ariaLabel="Signups by month" />);
    expect(screen.getByRole("img", { name: "Signups by month" })).toBeTruthy();
  });

  it("ContributionHeatmap draws one cell per day and month labels", () => {
    const { container } = render(
      <ContributionHeatmapView progress={1} {...fixtures.ContributionHeatmap} />,
    );
    expect(container.querySelectorAll("[style*='transform']").length).toBe(28);
    expect(container.textContent).toContain("Jan");
    expect(container.textContent).toContain("Less");
  });

  it("horizontal bar chart renders one row per datum", () => {
    const { container } = render(
      <BarChartView progress={1} {...fixtures.BarChart} orientation="horizontal" />,
    );
    expect(container.querySelectorAll(".grid")).toHaveLength(4);
    expect(container.textContent).toContain("240");
  });

  it("donut lists its segments", () => {
    render(
      <ProgressRingView
        progress={1}
        segments={[
          { label: "Pro", value: 60 },
          { label: "Free", value: 40 },
        ]}
      />,
    );
    expect(screen.getByRole("list").textContent).toBe("Pro60Free40");
  });
});

describe("text components read the full text to screen readers", () => {
  it.each([
    [
      "WordReveal",
      <WordRevealView key="w" progress={0} {...fixtures.WordReveal} />,
      fixtures.WordReveal.text,
    ],
    [
      "Typewriter",
      <TypewriterView key="t" progress={0} {...fixtures.Typewriter} />,
      fixtures.Typewriter.text,
    ],
  ])("%s", (_n, el, text) => {
    const { container } = render(el);
    expect(container.querySelector(".sr-only")?.textContent).toBe(text);
  });

  it("Typewriter keeps the untyped text laid out invisibly", () => {
    const { container } = render(<TypewriterView progress={0.5} {...fixtures.Typewriter} />);
    const visible = container.querySelector("[aria-hidden] > span")!.textContent!;
    const rest = container.querySelector(".invisible")!.textContent!;
    expect(visible + rest).toBe(fixtures.Typewriter.text);
  });

  it("Captions in char mode types a word out with a caret, keeping its space", () => {
    // "rebuilt" is spoken from 200 to 600 ms of a 1200 + 700 ms clip: at 400 ms it is half typed.
    const { container } = render(
      <CaptionsView progress={400 / 1900} mode="char" align="start" {...fixtures.Captions} />,
    );
    const root = container.firstElementChild!;
    expect(root.getAttribute("aria-label")).toBe("We rebuilt the editor");
    expect(root.className).toContain("items-start");
    expect(root.textContent).toBe("We rebuilt the editor");
    const hidden = [...container.querySelectorAll(".invisible")].map((e) => e.textContent);
    expect(hidden).toEqual(["ilt", "the", "editor"]);
    expect(container.querySelectorAll(".w-0")).toHaveLength(1);
  });

  it("HighlightSweep marks the phrase and keeps the text readable", () => {
    const { container } = render(
      <HighlightSweepView progress={0.5} {...fixtures.HighlightSweep} />,
    );
    expect(container.querySelector("mark")?.textContent).toBe("in half");
    expect(container.textContent).toBe(fixtures.HighlightSweep.text);
  });

  it("WordReveal renders the chosen element", () => {
    const { container } = render(<WordRevealView progress={1} text="Hi" as="h1" />);
    expect(container.querySelector("h1")).not.toBeNull();
  });
});

describe("composed cards", () => {
  it("KpiCard announces the final value and the delta", () => {
    render(<KpiCardView progress={0} {...fixtures.KpiCard} />);
    expect(screen.getByText("$48,200", { selector: ".sr-only" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "up 12.4% vs last month" })).toBeTruthy();
  });

  it("TitleCard renders eyebrow, an h2 title and subtitle", () => {
    const { container } = render(<TitleCardView progress={1} {...fixtures.TitleCard} />);
    expect(container.querySelector("h2 .sr-only")?.textContent).toBe("Meet FrameKit 2.0");
    expect(container.textContent).toContain("Launch week");
    expect(container.textContent).toContain(fixtures.TitleCard.subtitle);
  });

  it("QuoteCard shows initials without an avatar, and uses the provided image component", () => {
    const { container, rerender } = render(<QuoteCardView progress={1} {...fixtures.QuoteCard} />);
    expect(container.textContent).toContain("AP");
    const Img = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
      <img data-custom="" {...props} />
    );
    rerender(
      <ImageProvider value={Img}>
        <QuoteCardView progress={1} {...fixtures.QuoteCard} avatar="/a.png" />
      </ImageProvider>,
    );
    expect(container.querySelector("img[data-custom]")?.getAttribute("src")).toBe("/a.png");
  });

  it("QuoteCard renderQuote replaces the default quote body", () => {
    const { container } = render(
      <QuoteCardView progress={1} {...fixtures.QuoteCard} renderQuote={(p) => <b>custom {p}</b>} />,
    );
    expect(container.querySelector("blockquote")?.textContent).toBe("custom 1");
  });
});

describe("mockups expose their final content", () => {
  it("TypingInput is an image labelled with the full text, even at progress 0", () => {
    render(<TypingInputView progress={0} {...fixtures.TypingInput} />);
    expect(screen.getByRole("img", { name: "Work email: ada@northwind.io" })).toBeTruthy();
  });

  it("CodeTyper gives screen readers the full code while typing", () => {
    const { container } = render(<CodeTyperView progress={0.3} {...fixtures.CodeTyper} />);
    expect(container.querySelector(".sr-only")?.textContent).toBe(fixtures.CodeTyper.code);
  });

  it("ToastPop is a status message", () => {
    render(<ToastPopView progress={1} {...fixtures.ToastPop} />);
    expect(screen.getByRole("status").textContent).toContain("Deploy finished");
  });

  it("BrowserFrame screenshot keeps its alt text; children draw over it", () => {
    render(<BrowserFrameView progress={1} {...fixtures.BrowserFrame} />);
    expect(screen.getByAltText("Acme dashboard")).toBeTruthy();
    cleanup();
    const { container } = render(
      <BrowserFrameView progress={1} {...fixtures.BrowserFrame}>
        <p>live</p>
      </BrowserFrameView>,
    );
    const img = container.querySelector("img")!;
    expect(img).not.toBeNull();
    // The overlay comes after the screenshot, so it paints on top.
    expect(img.compareDocumentPosition(container.querySelector("p")!)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("StaggerList renders a real list; markers are hidden from screen readers", () => {
    render(<StaggerListView progress={1} {...fixtures.StaggerList} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("list").textContent).toBe("FastTypedDeterministic");
  });

  it("LogoReveal names the logo image", () => {
    render(<LogoRevealView progress={1} {...fixtures.LogoReveal} />);
    expect(screen.getByAltText("Acme")).toBeTruthy();
  });

  it("AnimatedCursor is decorative", () => {
    const { container } = render(
      <AnimatedCursorView progress={0.5} {...fixtures.AnimatedCursor} />,
    );
    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("segments, backdrop and data note", () => {
  it("SegmentedProgress is an image that says which part is playing", () => {
    render(<SegmentedProgressView progress={0.5} {...fixtures.SegmentedProgress} />);
    const bar = screen.getByRole("img");
    expect(bar.getAttribute("aria-label")).toBe("Progress: part 3 of 5.");
    expect(bar.children).toHaveLength(5);
    const fill = (i: number) => (bar.children[i]!.firstElementChild as HTMLElement).style.width;
    expect([fill(0), fill(1), fill(2), fill(4)]).toEqual(["100%", "100%", "50%", "0%"]);
  });

  it("GradientBackdrop is its own background, with the content on top", () => {
    const { container } = render(
      <GradientBackdropView progress={0.25} {...fixtures.GradientBackdrop}>
        <h2>Launch day</h2>
      </GradientBackdropView>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.background).toContain("radial-gradient");
    expect(screen.getByRole("heading", { name: "Launch day" }).parentElement).toBe(root);
  });

  it("DataNote is a readable note even before it fades in", () => {
    render(<DataNoteView progress={0} {...fixtures.DataNote} />);
    expect(screen.getByRole("note").textContent).toBe("Sample data · fictional company");
  });
});
