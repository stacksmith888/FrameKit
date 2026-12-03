import Link from "next/link";
import {
  EXAMPLE_SIZES,
  formatSeconds,
  posterSrc,
  previewSrc,
  type ExampleEntry,
} from "@/lib/examples";
import { ExampleCardMedia } from "./ExampleCardMedia";

/** Size and length badges, e.g. "16:9", "9:16", "18.7 s". */
export function ExampleBadges({ example }: { example: ExampleEntry }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5 text-xs">
      {example.sizes.map((s) => (
        <span key={s} className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
          {EXAMPLE_SIZES[s].ratio}
        </span>
      ))}
      <span className="text-slate-600">{formatSeconds(example.seconds)}</span>
    </span>
  );
}

/** A gallery card: poster (a silent clip on hover or focus), title, one line, badges. */
export function ExampleCard({
  example,
  headingLevel = 3,
  priority = false,
}: {
  example: ExampleEntry;
  headingLevel?: 2 | 3;
  priority?: boolean;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  // Cards are 16:9: the landscape poster when there is one, otherwise the first size, fitted.
  const size = example.sizes.includes("landscape") ? "landscape" : example.sizes[0]!;
  return (
    <Link
      href={`/examples/${example.id}`}
      data-ex-category={example.category}
      className="group block overflow-hidden rounded-xl border border-slate-200 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
    >
      <ExampleCardMedia
        poster={posterSrc(example.id, size)}
        preview={previewSrc(example.id)}
        size={size}
        priority={priority}
      />
      <div className="flex flex-col gap-1.5 p-4">
        <Heading className="m-0 text-base font-semibold group-hover:text-indigo-600">
          {example.title}
        </Heading>
        <p className="m-0 text-sm text-slate-600">{example.description}</p>
        <ExampleBadges example={example} />
      </div>
    </Link>
  );
}
