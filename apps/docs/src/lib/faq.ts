export type Faq = { q: string; a: string };

export const FAQ: Faq[] = [
  {
    q: "What does “web and video from the same code” mean?",
    a: "Every component is a pure function of a progress value from 0 to 1. On the web, progress comes from requestAnimationFrame when the component loads or scrolls into view. In Remotion, it comes from the current frame. Same props, same markup, same theme, so the chart on your landing page and the one in your launch video match exactly.",
  },
  {
    q: "Do I need Remotion?",
    a: "No. The web components only need React and Tailwind, and the web entry point never imports Remotion. You need Remotion only to render videos.",
  },
  {
    q: "Do I need a Remotion license?",
    a: "Remotion is free for individuals and companies of up to 3 people. Larger companies need a Remotion Company License from remotion.dev/pricing. A FrameKit license does not include a Remotion license.",
  },
  {
    q: "Which stack does FrameKit need?",
    a: "React 19 and Tailwind CSS v4. The docs site uses Next.js App Router; any React setup works. Video rendering uses Remotion 4.",
  },
  {
    q: "How do I install it?",
    a: "Free components install with the shadcn CLI, which copies the source into your project, or with npm. After you buy, you get a license key by email: add it to your environment and the shadcn CLI installs Pro components from the private FrameKit registry. Pro and Team also include access to the private GitHub repository and a zip download of the templates.",
  },
  {
    q: "Can I use FrameKit in client projects?",
    a: "Yes. Every paid license covers unlimited personal and client projects. The videos and sites you make belong to you or your client. You may not resell or redistribute FrameKit itself as a component kit, template pack or library.",
  },
  {
    q: "Does it respect reduced motion?",
    a: "Yes. When the visitor prefers reduced motion, web components skip straight to their final state. Charts expose their data to screen readers, and counters expose their final value.",
  },
  {
    q: "Are renders deterministic?",
    a: "Yes. Components never use timers, CSS animations or unseeded randomness, so every frame renders the same way every time, on any machine.",
  },
];
