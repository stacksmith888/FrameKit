// Each template's copy for the docs pages: description, length, scenes and SEO title. Kept out
// of info.ts so the playground doesn't download it; meta.ts joins the two.

export type TemplateCopy = {
  description: string;
  /** Intended length range in seconds; the exact length follows the props. */
  seconds: readonly [number, number];
  /** The scenes, in order, for the docs page. */
  outline: string[];
  /** SEO title for the docs page. */
  seoTitle: string;
};

export const productLaunchCopy = {
  description:
    "A launch video for a SaaS product: title card, a browser demo with a typed prompt, cursor clicks and a toast, a feature list, and a logo outro with a call to action.",
  seconds: [30, 45],
  outline: [
    "TitleCard with eyebrow, title and subtitle",
    "BrowserFrame with your screenshot; a TypingInput prompt, AnimatedCursor clicks and a ToastPop",
    "StaggerList of features",
    "LogoReveal, headline, call-to-action button and URL",
  ],
  seoTitle: "Product launch video template for React and Remotion",
} satisfies TemplateCopy;

export const statsRecapCopy = {
  description:
    "A monthly metrics video for customers, investors or the team: animated KPI cards, a bar chart, a line chart and a branded close.",
  seconds: [20, 30],
  outline: [
    'TitleCard: "<period> in numbers"',
    "2–4 KpiCards with deltas and sparklines",
    "BarChart (horizontal in the vertical format)",
    "LineChart with up to 3 series",
    "LogoReveal and closing line",
  ],
  seoTitle: "Monthly stats recap video template (Remotion, React)",
} satisfies TemplateCopy;

export const changelogCopy = {
  description:
    'A release video: "What\'s new in vX.Y", a staggered list of tagged changes, highlight scenes with a toast or a phone screen, and an outro.',
  seconds: [20, 40],
  outline: [
    'TitleCard: "What\'s new in v<version>"',
    "StaggerList of changes tagged New, Improved or Fixed",
    "1–3 highlights, each with a ToastPop or a PhoneFrame",
    "LogoReveal, HighlightSweep headline and URL",
  ],
  seoTitle: "Changelog video template for React and Remotion",
} satisfies TemplateCopy;

export const yearInReviewCopy = {
  description:
    "A year-end video for customers and the team: the year's headline numbers with sparklines, a stacked area chart of growth, a calendar heatmap of daily activity, what you shipped, and a thank-you.",
  seconds: [30, 60],
  outline: [
    'TitleCard: "<year> in review"',
    "2–4 KpiCards, each with a Sparkline of the months",
    "AreaChart of up to 3 series (optional)",
    "ContributionHeatmap of daily activity with a counting total (optional; two half-years in vertical and square)",
    "StaggerList of highlights (optional)",
    "LogoReveal and thank-you line",
  ],
  seoTitle: "Year in review video template for React and Remotion",
} satisfies TemplateCopy;

export const milestoneCelebrationCopy = {
  description:
    "Celebrate a number you just passed — customers, users, stars, revenue: a big count-up that lands in a confetti burst, the headline that says what it means, an optional map of where they are, and a thank-you.",
  seconds: [12, 25],
  outline: [
    "Counter counting up to the milestone, with a seeded confetti burst as it lands",
    "KineticHeadline headline with emphasized words, and a subline",
    "MapPins of up to 12 places (optional)",
    "LogoReveal, thank-you line and a second burst",
  ],
  seoTitle: "Milestone celebration video template for React and Remotion",
} satisfies TemplateCopy;

export const audiogramCopy = {
  description:
    "A podcast or interview clip for social feeds: cover art and episode title, a waveform that follows the audio, word-by-word captions from the transcript, and a call to listen to the full episode.",
  seconds: [8, 60],
  outline: [
    "Cover art (or the show's initials), show and episode title",
    "AudioWaveform computed from the audio file with @remotion/media-utils (or shaped by the transcript)",
    "Captions from word timestamps, the spoken word highlighted",
    "KineticHeadline call to listen, with the link",
  ],
  seoTitle: "Audiogram video template for React and Remotion",
} satisfies TemplateCopy;

export const speakerAnnouncementCopy = {
  description:
    "Announce a speaker for a meetup, conference, webinar or podcast: a kinetic intro, the speaker with photo, role and talk title over a ticker of topics, when and where, and a sign-up call to action.",
  seconds: [15, 20],
  outline: [
    "KineticHeadline intro with the event name",
    "Speaker photo, LowerThird with name and role, WordReveal talk title, TickerMarquee of topics",
    "KineticHeadline and StaggerList of date, time and place",
    "LogoReveal, KineticHeadline call to action and the sign-up link",
  ],
  seoTitle: "Speaker announcement video template for React and Remotion",
} satisfies TemplateCopy;

export const testimonialReelCopy = {
  description:
    "Two or three customer quotes, each with highlighted key phrases and a lower third with the company and result, bookended by a title and a logo outro.",
  seconds: [15, 30],
  outline: [
    "TitleCard",
    "2–3 QuoteCards with HighlightSweep phrases and a LowerThird",
    "LogoReveal, headline and URL",
  ],
  seoTitle: "Testimonial video template for React and Remotion",
} satisfies TemplateCopy;
