"use client";

import { useEffect, useRef, useState } from "react";

/** Copies the playground's current link (kept up to date in the address bar). */
export function ShareButton({
  url,
  localImages,
  onShare,
}: {
  url: string;
  localImages: boolean;
  onShare: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="flex items-center gap-2">
      {localImages && (
        <span className="text-xs text-slate-500" id="pg-share-note">
          Local images aren&apos;t included in share links.
        </span>
      )}
      <button
        type="button"
        aria-describedby={localImages ? "pg-share-note" : undefined}
        onClick={async () => {
          onShare();
          await navigator.clipboard.writeText(new URL(url, window.location.origin).href);
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(false), 1500);
        }}
        className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
      >
        {copied ? "Link copied" : "Share"}
      </button>
      <span role="status" className="sr-only">
        {copied ? "Share link copied to the clipboard" : ""}
      </span>
    </div>
  );
}
