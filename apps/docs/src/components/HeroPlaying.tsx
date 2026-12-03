"use client";
// The hero with the web adapters, animating from the start. Loaded by HeroLive on the visitor's
// first interaction; imports only the three components the hero uses.
import { BarChart } from "@framekit/kit/web/BarChart";
import { BrowserFrame } from "@framekit/kit/web/BrowserFrame";
import { Counter } from "@framekit/kit/web/Counter";
import { heroScene, type HeroKit } from "./hero-scene";

const K = { BrowserFrame, Counter, BarChart } as unknown as HeroKit;

export default function HeroPlaying() {
  return heroScene(K, (durationMs, delayMs = 0) => ({ durationMs, delayMs, trigger: "load" }));
}
