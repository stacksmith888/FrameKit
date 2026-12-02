// Plain data shared with the docs site's web twin of CounterShowcase (CounterScene). Kept free
// of Remotion and zod imports so the web page can use it without downloading either.
export const COUNTER_SHOWCASE_DEFAULTS = {
  theme: "dark",
  label: "Monthly recurring revenue",
  from: 0,
  to: 128400,
  prefix: "$",
  suffix: "",
} as const;
