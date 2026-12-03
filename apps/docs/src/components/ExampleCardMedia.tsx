"use client";
// A gallery card's picture: the poster, and a short silent clip that plays while the card is
// hovered or focused (not for visitors who prefer reduced motion). The clip isn't downloaded
// until then (preload="none").
import { useEffect, useRef, useState } from "react";

export function ExampleCardMedia({
  poster,
  preview,
  size,
  priority,
}: {
  poster: string;
  preview: string;
  /** Square and vertical videos are fitted whole into the card's 16:9 box. */
  size: "landscape" | "vertical" | "square";
  priority: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const card = box.current?.closest("a");
    const v = video.current;
    if (!card || !v) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => {
      if (reduced.matches) return;
      v.currentTime = 0;
      void v.play().then(
        () => setPlaying(true),
        () => {},
      );
    };
    const stop = () => {
      v.pause();
      setPlaying(false);
    };
    card.addEventListener("pointerenter", start);
    card.addEventListener("pointerleave", stop);
    card.addEventListener("focus", start);
    card.addEventListener("blur", stop);
    return () => {
      card.removeEventListener("pointerenter", start);
      card.removeEventListener("pointerleave", stop);
      card.removeEventListener("focus", start);
      card.removeEventListener("blur", stop);
    };
  }, []);

  const fit = size === "landscape" ? "h-full w-full object-cover" : "h-full w-auto";
  const [w, h] = { landscape: [960, 540], vertical: [540, 960], square: [540, 540] }[size];
  return (
    <div ref={box} className="relative flex aspect-video items-center justify-center bg-slate-950">
      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size still, served as is */}
      <img
        src={poster}
        alt=""
        width={w}
        height={h}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={fit}
      />
      <video
        ref={video}
        src={preview}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        className={`absolute ${fit} transition-opacity duration-200 ${playing ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
