"use client";
// A Link that prefetches on intent (hover, focus or touch) instead of whenever it is on screen.
// For links every page shows on load (the header) and links to heavy routes (the playground:
// Remotion, the Player, zod): with the default viewport prefetch, opening any page would also
// download and run their code right after load, which slows phones down.
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

export function IntentLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  const prefetch = () => router.prefetch(href);
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onPointerEnter={prefetch}
      onFocus={prefetch}
      onTouchStart={prefetch}
    />
  );
}
