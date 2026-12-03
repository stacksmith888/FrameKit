// `framekit render changelog`: release notes → props.json → one MP4 and one poster per size.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseReleaseNotes } from "../changelog/parse.js";
import { toChangelogProps, type ChangelogProps } from "../changelog/index.js";
import type { ParsedChangelog } from "../changelog/types.js";
import { loadConfig } from "../config/load.js";
import type { BrandConfigInput, SizeName } from "../config/schema.js";
import { fetchRelease, type Release } from "../github/release.js";
import type { Logger } from "../log.js";
import { renderTemplate, type RenderedSize } from "../render/render.js";
import { ensureBundle, type BundleResult } from "../bundle/download.js";
import { apiUrl } from "../license.js";

/** Seconds into the Changelog video that make a good poster (the change list, fully in). */
export const CHANGELOG_POSTER_SECONDS = 7.5;

export type ChangelogOptions = {
  /** Repository root (config and logo paths are relative to it). */
  root: string;
  /** Release tag, e.g. v2.4.0, or "latest" (GitHub only). */
  release: string;
  /** owner/name; defaults to GITHUB_REPOSITORY. */
  repo?: string;
  /** Read the notes from this file instead of GitHub. */
  notesFile?: string;
  /** Release date for notes from a file (ISO); defaults to the notes' own date, then today. */
  date?: string;
  outDir: string;
  configPath?: string;
  overrides?: Partial<BrandConfigInput>;
  /** A template bundle folder; by default the CLI downloads it with FRAMEKIT_LICENSE_KEY. */
  bundleDir?: string;
  /** Write props.json and stop. */
  propsOnly?: boolean;
  concurrency?: number;
  /** Render only the first seconds of each video. */
  previewSeconds?: number;
  env?: NodeJS.ProcessEnv;
  fetch?: typeof fetch;
  /** Waits between download retries (tests). */
  sleep?: (ms: number) => Promise<void>;
  log: Logger;
};

export type ChangelogResult = {
  parsed: ParsedChangelog;
  /** The props of every size but square (written to props.json). */
  props: ChangelogProps;
  /** Props per rendered size (square may list fewer changes: props-square.json). */
  propsBySize: Partial<Record<SizeName, ChangelogProps>>;
  propsFile: string;
  /** Where the template came from: a folder given, or the download (see ensureBundle). */
  bundle?: {
    dir: string;
    source: BundleResult["source"] | "local";
    id?: string;
    sha256?: string;
  };
  /** The release page, when known. */
  releaseUrl?: string;
  /** Written when the square video lists fewer changes. */
  squarePropsFile?: string;
  rendered: RenderedSize[];
  seconds: number;
};

const fileStem = (version: string) => `changelog-v${version}`.replace(/[^\w.-]+/g, "-");

export async function renderChangelog(o: ChangelogOptions): Promise<ChangelogResult> {
  const started = performance.now();
  const env = o.env ?? process.env;
  const { config, logo } = await loadConfig({
    root: o.root,
    ...(o.configPath ? { configPath: o.configPath } : {}),
    ...(o.overrides ? { overrides: o.overrides } : {}),
  });
  const repo = o.repo || env.GITHUB_REPOSITORY || undefined;

  let release: Release;
  if (o.notesFile) {
    release = {
      tag: o.release,
      name: "",
      body: await readFile(path.resolve(o.root, o.notesFile), "utf8"),
      url: repo ? `https://github.com/${repo}/releases/tag/${encodeURIComponent(o.release)}` : "",
      ...(o.date ? { publishedAt: o.date } : {}),
    };
  } else {
    if (!repo) throw new Error("Pass --repo owner/name (or --notes-file).");
    o.log.info(`Reading release ${o.release} of ${repo}…`);
    release = await fetchRelease({
      repo,
      tag: o.release,
      ...(env.GITHUB_TOKEN || env.GH_TOKEN ? { token: env.GITHUB_TOKEN || env.GH_TOKEN } : {}),
      ...(env.GITHUB_API_URL ? { apiUrl: env.GITHUB_API_URL } : {}),
      ...(o.fetch ? { fetch: o.fetch } : {}),
    });
  }

  const parsed = parseReleaseNotes(release.body, {
    tag: release.tag,
    ...(release.publishedAt ? { date: release.publishedAt } : {}),
    ...(release.name ? { title: release.name } : {}),
  });
  const brand = {
    productName: config.productName ?? repo?.split("/")[1] ?? path.basename(path.resolve(o.root)),
    theme: config.theme,
    maxItems: config.maxItems,
    ...(config.accentColor ? { accent: config.accentColor } : {}),
    ...(logo ? { logo } : {}),
    ...(config.outro?.url || release.url ? { url: config.outro?.url || release.url } : {}),
    ...(config.outro?.text ? { outroText: config.outro.text } : {}),
  };
  const props = toChangelogProps(parsed, brand);
  const propsBySize = Object.fromEntries(
    config.sizes.map((size) => [size, toChangelogProps(parsed, { ...brand, size })]),
  ) as Partial<Record<SizeName, ChangelogProps>>;
  const count = parsed.sections.reduce((n, s) => n + s.items.length, 0);
  o.log.info(
    `v${parsed.version}: ${count} change(s), ${props.changes.length} line(s) in the video.`,
  );

  await mkdir(o.outDir, { recursive: true });
  const propsFile = path.join(o.outDir, "props.json");
  await writeFile(propsFile, `${JSON.stringify(props, null, 2)}\n`);
  const square = propsBySize.square;
  let squarePropsFile: string | undefined;
  if (square && JSON.stringify(square) !== JSON.stringify(props)) {
    squarePropsFile = path.join(o.outDir, "props-square.json");
    await writeFile(squarePropsFile, `${JSON.stringify(square, null, 2)}\n`);
  }

  let rendered: RenderedSize[] = [];
  let bundle: ChangelogResult["bundle"];
  if (!o.propsOnly) {
    if (o.bundleDir) bundle = { dir: o.bundleDir, source: "local" };
    else {
      const got = await ensureBundle({
        slug: "changelog",
        key: env.FRAMEKIT_LICENSE_KEY,
        api: apiUrl(env),
        log: o.log,
        env,
        ...(o.fetch ? { fetch: o.fetch } : {}),
        ...(o.sleep ? { sleep: o.sleep } : {}),
      });
      o.log.info(
        got.source === "download"
          ? `Downloaded the ${got.id} template.`
          : `Using the cached ${got.id} template.`,
      );
      bundle = { dir: got.dir, source: got.source, id: got.id, sha256: got.sha256 };
    }
    rendered = await renderTemplate({
      bundleDir: bundle.dir,
      template: "Changelog",
      inputProps: (size) => propsBySize[size] ?? props,
      sizes: config.sizes,
      fps: config.fps,
      outDir: o.outDir,
      name: fileStem(parsed.version),
      posterSeconds: CHANGELOG_POSTER_SECONDS,
      log: o.log,
      ...(o.concurrency ? { concurrency: o.concurrency } : {}),
      ...(o.previewSeconds ? { previewSeconds: o.previewSeconds } : {}),
      ...(env.REMOTION_LICENSE_KEY ? { remotionLicenseKey: env.REMOTION_LICENSE_KEY } : {}),
    });
  }
  return {
    parsed,
    props,
    propsBySize,
    propsFile,
    ...(bundle ? { bundle } : {}),
    ...(release.url ? { releaseUrl: release.url } : {}),
    ...(squarePropsFile ? { squarePropsFile } : {}),
    rendered,
    seconds: (performance.now() - started) / 1000,
  };
}
