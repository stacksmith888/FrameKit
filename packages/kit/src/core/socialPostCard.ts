import { ease } from "./easing.js";
import { numberFormatter } from "./format.js";
import { clamp01, segment } from "./math.js";

export type SocialPostCardProps = {
  /** Display name. */
  author: string;
  /** Handle, e.g. "@acme". */
  handle?: string;
  /** Avatar image URL. Empty: initials. */
  avatar?: string;
  /** Show a check badge after the name. Default `false`. */
  verified?: boolean;
  /** Time label, e.g. "2h" or "Mar 12". */
  time?: string;
  /** The post. #hashtags, @mentions and links are highlighted. */
  text: string;
  /** An attached image URL. */
  image?: string;
  /** Counts that tick up at the end. */
  replies?: number;
  reposts?: number;
  likes?: number;
  /** Fill the like icon with a pop at the end. Default `true`. */
  liked?: boolean;
  /** Compact numbers ("1.2K"). Default `true`. */
  compact?: boolean;
};

export type PostToken = { text: string; kind: "text" | "tag" | "mention" | "link" };

export type SocialPostCardState = {
  card: { opacity: number; y: number; scale: number };
  /** The post split into highlighted runs, each with its reveal opacity. */
  tokens: Array<PostToken & { opacity: number }>;
  imageOpacity: number;
  stats: { replies: string; reposts: string; likes: string; opacity: number };
  /** Like pop: 0..1 fill, with a scale bump. */
  like: { fill: number; scale: number };
  initials: string;
  description: string;
};

/** Splits post text into plain runs, #tags, @mentions and links. */
export function tokenizePost(text: string): PostToken[] {
  const out: PostToken[] = [];
  const re =
    /(https?:\/\/\S+|\b[a-z0-9-]+\.(?:com|dev|io|app|co|org|net)(?:\/\S*)?|#[\p{L}\p{N}_]+|@[\p{L}\p{N}_]+)/giu;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index! > last) out.push({ text: text.slice(last, m.index), kind: "text" });
    const t = m[0];
    out.push({ text: t, kind: t.startsWith("#") ? "tag" : t.startsWith("@") ? "mention" : "link" });
    last = m.index! + t.length;
  }
  if (last < text.length) out.push({ text: text.slice(last), kind: "text" });
  return out;
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => Array.from(w)[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** Pure state of a social post card: card rises, text reveals, counts tick up, like pops. */
export function socialPostCardState(progress: number, p: SocialPostCardProps): SocialPostCardState {
  const prog = clamp01(progress);
  const fmt = numberFormatter({
    format:
      (p.compact ?? true)
        ? (n: number) =>
            n >= 1e6
              ? `${Math.round(n / 1e5) / 10}M`
              : n >= 1e4
                ? `${Math.round(n / 1e3)}K`
                : n >= 1e3
                  ? `${Math.round(n / 100) / 10}K`
                  : String(Math.round(n))
        : undefined,
  });
  const card = ease(segment(prog, 0, 0.25));
  const textT = segment(prog, 0.15, 0.55);
  const tokens = tokenizePost(p.text ?? "");
  const total = tokens.reduce((n, t) => n + t.text.length, 0) || 1;
  let seen = 0;
  const revealed = tokens.map((t) => {
    const start = seen / total;
    seen += t.text.length;
    return { ...t, opacity: ease(clamp01((textT - start) * 4)) };
  });
  const countT = ease(segment(prog, 0.55, 0.9));
  const likeT = segment(prog, 0.82, 0.95);
  const liked = p.liked ?? true;
  const count = (n?: number) => (n === undefined ? "" : fmt(n * countT));
  return {
    card: { opacity: card, y: (1 - card) * 1.2, scale: 0.96 + 0.04 * card },
    tokens: revealed,
    imageOpacity: ease(segment(prog, 0.4, 0.6)),
    stats: {
      replies: count(p.replies),
      reposts: count(p.reposts),
      likes: count(p.likes),
      opacity: ease(segment(prog, 0.5, 0.6)),
    },
    like: liked
      ? { fill: likeT > 0 ? 1 : 0, scale: 1 + Math.sin(Math.PI * likeT) * 0.35 }
      : { fill: 0, scale: 1 },
    initials: initialsOf(p.author ?? ""),
    description: `Post by ${p.author}${p.handle ? ` (${p.handle})` : ""}: ${p.text}${
      p.likes !== undefined ? `. ${fmt(p.likes)} likes` : ""
    }`,
  };
}
