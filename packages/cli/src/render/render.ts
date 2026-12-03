// Renders a template's sizes from a prebuilt Remotion bundle: one browser for all of them, one
// size after another (each already uses every CPU), an MP4 and a PNG poster per size.
import { existsSync, mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  openBrowser,
  renderMedia,
  renderStill,
  selectComposition,
  type LogLevel,
} from "@remotion/renderer";
import type { SizeName } from "../config/schema.js";
import type { Logger } from "../log.js";
import { ensureCachedBrowser } from "./browser.js";

/** The templates render at 30 fps; other rates scale the length (see the templates' timeline). */
const TEMPLATE_FPS = 30;

const COMPOSITION_SIZE: Record<SizeName, string> = {
  landscape: "Landscape",
  square: "Square",
  vertical: "Vertical",
};

export type RenderOptions = {
  /** A Remotion bundle folder (with index.html). */
  bundleDir: string;
  /** Composition id prefix: "Changelog" renders Changelog-Landscape, -Square, -Vertical. */
  template: string;
  /** The props, or the props for each size. */
  inputProps: Record<string, unknown> | ((size: SizeName) => Record<string, unknown>);
  sizes: readonly SizeName[];
  fps: number;
  outDir: string;
  /** File name stem: `<name>-<size>.mp4`. */
  name: string;
  /** Seconds into the video for the poster. */
  posterSeconds: number;
  concurrency?: number;
  /** Render only the first seconds of each video (quick checks, CI). */
  previewSeconds?: number;
  log: Logger;
  logLevel?: LogLevel;
  /** The buyer's own Remotion license key, if any (see the README's privacy notes). */
  remotionLicenseKey?: string;
};

export type RenderedSize = {
  size: SizeName;
  video: string;
  poster: string;
  frames: number;
  seconds: number;
};

/** Every CPU, at most 8 (more rarely helps a 1080p render). */
export function defaultConcurrency(env: NodeJS.ProcessEnv = process.env): number {
  const fromEnv = Number(env.FRAMEKIT_RENDER_CONCURRENCY);
  if (Number.isInteger(fromEnv) && fromEnv > 0) return fromEnv;
  return Math.max(1, Math.min(8, os.availableParallelism()));
}

export function checkBundle(dir: string): void {
  if (!existsSync(path.join(dir, "index.html"))) {
    throw new Error(`${dir} is not a template bundle (no index.html).`);
  }
}

export async function renderTemplate(o: RenderOptions): Promise<RenderedSize[]> {
  const serveUrl = path.resolve(o.bundleDir);
  checkBundle(serveUrl);
  mkdirSync(o.outDir, { recursive: true });
  const logLevel = o.logLevel ?? "warn";
  const concurrency = o.concurrency ?? defaultConcurrency();

  const browserExecutable = await ensureCachedBrowser({
    logLevel,
    onProgress: (p) => o.log.progress("Downloading the browser", p > 1 ? p / 100 : p),
  });
  const browser = await openBrowser("chrome", { browserExecutable, logLevel });
  const results: RenderedSize[] = [];
  try {
    for (const size of o.sizes) {
      const started = performance.now();
      const id = `${o.template}-${COMPOSITION_SIZE[size]}`;
      const inputProps = typeof o.inputProps === "function" ? o.inputProps(size) : o.inputProps;
      const selected = await selectComposition({
        serveUrl,
        id,
        inputProps,
        puppeteerInstance: browser,
        browserExecutable,
        logLevel,
      });
      const composition = {
        ...selected,
        fps: o.fps,
        durationInFrames: Math.max(
          1,
          Math.round((selected.durationInFrames / selected.fps) * o.fps),
        ),
      };
      const video = path.join(o.outDir, `${o.name}-${size}.mp4`);
      const poster = path.join(o.outDir, `poster-${size}.png`);
      const label = `Rendering ${size} (${composition.width}x${composition.height})`;

      await renderMedia({
        serveUrl,
        composition,
        codec: "h264",
        outputLocation: video,
        inputProps,
        puppeteerInstance: browser,
        browserExecutable,
        concurrency,
        ...(o.previewSeconds
          ? {
              frameRange: [
                0,
                Math.min(composition.durationInFrames, Math.round(o.previewSeconds * o.fps)) - 1,
              ] as [number, number],
            }
          : {}),
        overwrite: true,
        logLevel,
        ...(o.remotionLicenseKey ? { licenseKey: o.remotionLicenseKey } : {}),
        onProgress: ({ progress }) => o.log.progress(label, progress),
      });
      await renderStill({
        serveUrl,
        composition,
        output: poster,
        frame: Math.min(Math.round(o.posterSeconds * o.fps), composition.durationInFrames - 1),
        imageFormat: "png",
        inputProps,
        puppeteerInstance: browser,
        browserExecutable,
        overwrite: true,
        logLevel,
        ...(o.remotionLicenseKey ? { licenseKey: o.remotionLicenseKey } : {}),
      });
      const seconds = (performance.now() - started) / 1000;
      o.log.info(`${size}: ${path.basename(video)} in ${seconds.toFixed(1)} s`);
      results.push({ size, video, poster, frames: composition.durationInFrames, seconds });
    }
  } finally {
    await browser.close({ silent: true });
  }
  return results;
}

export { TEMPLATE_FPS };
