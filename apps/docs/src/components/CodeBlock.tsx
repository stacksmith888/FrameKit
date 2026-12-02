import { codeToHtml } from "shiki";
import { CopyButton } from "./CopyButton";

/** Syntax-highlighted code (rendered on the server with Shiki) with a copy button. */
export async function CodeBlock({
  code,
  lang = "tsx",
  title,
}: {
  code: string;
  lang?: string;
  title?: string;
}) {
  const html = await codeToHtml(code, { lang, theme: "github-dark-default" });
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1117]">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
        <span>{title ?? lang}</span>
        <CopyButton text={code} />
      </div>
      <div
        className="overflow-x-auto p-4 text-sm leading-relaxed [&_pre]:!bg-transparent"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
