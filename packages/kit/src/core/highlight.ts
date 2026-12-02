/**
 * A tiny deterministic syntax tokenizer for code typing animations. It is not a parser:
 * it colors the usual suspects (comments, strings, keywords, numbers, JSX tags, functions)
 * well enough for marketing visuals, identically on web and in video.
 */
export type CodeLanguage = "tsx" | "ts" | "js" | "jsx" | "bash" | "json" | "css" | "text";

export type TokenType =
  | "plain"
  | "comment"
  | "string"
  | "number"
  | "keyword"
  | "function"
  | "type"
  | "tag"
  | "attr"
  | "property"
  | "punctuation";

export type Token = { text: string; type: TokenType };

const JS_KEYWORDS =
  "import|from|export|default|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|await|async|new|type|interface|extends|implements|class|true|false|null|undefined|as|of|in|typeof|this|try|catch|finally|throw|yield|satisfies|readonly|void";

type Rule = [RegExp, TokenType | ((m: string, rest: string) => TokenType)];

const jsRules: Rule[] = [
  [/^\/\/[^\n]*/, "comment"],
  [/^\/\*[\s\S]*?\*\//, "comment"],
  [/^"(?:\\.|[^"\\\n])*"|^'(?:\\.|[^'\\\n])*'|^`(?:\\.|[^`\\])*`/, "string"],
  [/^<\/?[A-Za-z][\w.]*/, "tag"],
  [/^\d[\d_]*(?:\.\d+)?/, "number"],
  [new RegExp(`^(?:${JS_KEYWORDS})\\b`), "keyword"],
  [
    /^[A-Za-z_$][\w$]*/,
    (m, rest) =>
      /^\s*\(/.test(rest)
        ? "function"
        : /^=[^=>]/.test(rest)
          ? "attr"
          : /^[A-Z]/.test(m)
            ? "type"
            : "plain",
  ],
  [/^[{}()[\];,.<>/=+\-*:?!&|%^~]+/, "punctuation"],
];

const bashRules: Rule[] = [
  [/^#[^\n]*/, "comment"],
  [/^"(?:\\.|[^"\\\n])*"|^'[^'\n]*'/, "string"],
  [/^--?[\w-]+/, "attr"],
  [/^(?:npx|npm|pnpm|yarn|bun|git|cd|node|curl)\b/, "function"],
  [/^\d+(?:\.\d+)*/, "number"],
  [/^[|&;><]+/, "punctuation"],
];

const jsonRules: Rule[] = [
  [/^"(?:\\.|[^"\\\n])*"(?=\s*:)/, "property"],
  [/^"(?:\\.|[^"\\\n])*"/, "string"],
  [/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/, "number"],
  [/^(?:true|false|null)\b/, "keyword"],
  [/^[{}[\],:]/, "punctuation"],
];

const cssRules: Rule[] = [
  [/^\/\*[\s\S]*?\*\//, "comment"],
  [/^"(?:\\.|[^"\\\n])*"|^'[^'\n]*'/, "string"],
  [/^@[\w-]+/, "keyword"],
  [/^[\w-]+(?=\s*:)/, "property"],
  [/^#[0-9a-fA-F]{3,8}\b|^-?\d+(?:\.\d+)?(?:px|rem|em|%|s|ms|vh|vw|deg)?/, "number"],
  [/^[.#]?[A-Za-z_][\w-]*/, "tag"],
  [/^[{}();:,>+~]/, "punctuation"],
];

const RULES: Record<CodeLanguage, Rule[]> = {
  tsx: jsRules,
  ts: jsRules,
  js: jsRules,
  jsx: jsRules,
  bash: bashRules,
  json: jsonRules,
  css: cssRules,
  text: [],
};

/** Splits code into colored tokens. Concatenating all token texts returns the input exactly. */
export function tokenize(code: string, language: CodeLanguage = "tsx"): Token[] {
  const rules = RULES[language];
  const out: Token[] = [];
  let i = 0;
  const push = (text: string, type: TokenType) => {
    const last = out[out.length - 1];
    if (last && last.type === type) last.text += text;
    else out.push({ text, type });
  };
  while (i < code.length) {
    const rest = code.slice(i);
    let matched = false;
    if (!/^\s/.test(rest)) {
      for (const [re, type] of rules) {
        const m = re.exec(rest);
        if (m && m[0].length) {
          const text = m[0];
          push(text, typeof type === "function" ? type(text, rest.slice(text.length)) : type);
          i += text.length;
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      push(code[i]!, "plain");
      i += 1;
    }
  }
  return out;
}
