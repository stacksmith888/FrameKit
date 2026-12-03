"use client";

// Controls generated from fields (see fields.ts). One `FieldControl` dispatches on the field
// kind; lists, objects and unions recurse through it. Every control is labelled, keyboard
// operable and shows its validation error inline.
import { useId, useRef, useState, type ReactNode } from "react";
import type {
  BooleanField,
  ColorField,
  EnumField,
  Field,
  ImageField,
  ListField,
  NumberField,
  NumberListField,
  ObjectField,
  TextField,
  UnionField,
  TranscriptField,
  AudioSamplesField,
  AudioFileField,
  RegionsField,
} from "../fields";
import {
  formatSeconds,
  loudnessFromChannels,
  parseTranscriptJson,
  retimeText,
  transcriptToText,
  type TimedWord,
} from "../media";
import {
  emptyValue,
  fieldPath,
  getIn,
  hasErrorsUnder,
  pathKey,
  sameValue,
  type Errors,
  type Path,
  type Values,
} from "../values";

export type Change = (path: Path, value: unknown) => void;

type Ctx = {
  values: Values;
  initial: Values;
  errors: Errors;
  onChange: Change;
  /** Theme preset of the preview, so color swatches show the token's real color. */
  theme: string;
};

type ControlProps<F extends Field> = Ctx & { field: F; path: Path };

const INPUT =
  "w-full min-w-0 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-200 aria-invalid:border-red-500";
const SMALL_BUTTON =
  "rounded-md border border-slate-200 px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-40";

const domId = (prefix: string, path: Path) =>
  `${prefix}-${pathKey(path).replace(/[^a-zA-Z0-9-]/g, "_") || "root"}`;

/** Label, help, error and "Reset" around one control. */
function Shell({
  id,
  label,
  help,
  error,
  path,
  ctx,
  as = "label",
  children,
}: {
  id: string;
  label: string;
  help?: string;
  error?: string;
  path: Path;
  ctx: Ctx;
  /** `legend` for grouped controls (radios, switches); `label` targets the input with `id`. */
  as?: "label" | "legend";
  children: ReactNode;
}) {
  const value = getIn(ctx.values, path);
  const initial = getIn(ctx.initial, path);
  const changed = !sameValue(value, initial);
  const heading =
    as === "label" ? (
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
    ) : (
      <legend id={`${id}-label`} className="float-left text-sm font-medium text-slate-700">
        {label}
      </legend>
    );
  const body = (
    <>
      <div className="flex min-h-6 items-center justify-between gap-2">
        {heading}
        {changed && (
          <button
            type="button"
            className={SMALL_BUTTON}
            onClick={() =>
              ctx.onChange(path, initial === undefined ? undefined : structuredClone(initial))
            }
            aria-label={`Reset ${label}`}
          >
            Reset
          </button>
        )}
      </div>
      <div className="clear-both">{children}</div>
      {help && (
        <p id={`${id}-help`} className="m-0 text-xs text-slate-500">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="m-0 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </>
  );
  return as === "legend" ? (
    <fieldset className="m-0 min-w-0 space-y-1 border-0 p-0">{body}</fieldset>
  ) : (
    <div className="space-y-1">{body}</div>
  );
}

function describedBy(id: string, help?: string, error?: string) {
  return [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
}

function NumberControl({ field, path, ...ctx }: ControlProps<NumberField>) {
  const id = domId("pg", path);
  const error = ctx.errors.get(pathKey(path));
  const value = getIn(ctx.values, path);
  const num = typeof value === "number" ? value : undefined;
  // The text box keeps what the user typed ("1.", "") while the value stays a number.
  const [text, setText] = useState(num === undefined ? "" : String(num));
  // When the value changes from outside (Reset, undo), show it, unless the text already means it.
  const [seen, setSeen] = useState(num);
  if (seen !== num) {
    setSeen(num);
    if (!(text !== "" && Number(text) === num)) setText(num === undefined ? "" : String(num));
  }
  const commit = (raw: string) => {
    setText(raw);
    if (raw.trim() === "") return ctx.onChange(path, undefined);
    const n = Number(raw);
    ctx.onChange(path, Number.isFinite(n) ? n : raw);
  };
  const hasSlider = field.sliderMin !== undefined && field.sliderMax !== undefined;
  return (
    <Shell id={id} label={field.label} help={field.help} error={error} path={path} ctx={ctx}>
      <div className="flex items-center gap-2">
        {hasSlider && (
          <input
            type="range"
            aria-label={`${field.label} slider`}
            min={field.sliderMin}
            max={field.sliderMax}
            step={field.step}
            value={num ?? (field.schemaDefault as number | undefined) ?? field.sliderMin}
            onChange={(e) => commit(e.target.value)}
            className="h-6 min-w-0 flex-1 accent-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-500"
          />
        )}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={field.min}
          max={field.max}
          step={field.step}
          value={text}
          placeholder={field.schemaDefault !== undefined ? String(field.schemaDefault) : "auto"}
          onChange={(e) => commit(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, field.help, error)}
          className={`${hasSlider ? INPUT.replace("w-full", "w-24 flex-none") : INPUT} tabular-nums`}
        />
      </div>
    </Shell>
  );
}

function TextControl({ field, path, ...ctx }: ControlProps<TextField>) {
  const id = domId("pg", path);
  const error = ctx.errors.get(pathKey(path));
  const value = getIn(ctx.values, path);
  const onText = (raw: string) =>
    ctx.onChange(path, raw === "" && field.optional ? undefined : raw);
  const common = {
    id,
    value: typeof value === "string" ? value : "",
    maxLength: field.maxLength,
    placeholder: field.schemaDefault !== undefined ? String(field.schemaDefault) : undefined,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy(id, field.help, error),
    className: INPUT,
  } as const;
  return (
    <Shell id={id} label={field.label} help={field.help} error={error} path={path} ctx={ctx}>
      {field.multiline ? (
        <textarea
          {...common}
          rows={Math.min(8, Math.max(2, common.value.split("\n").length))}
          onChange={(e) => onText(e.target.value)}
          className={`${INPUT} resize-y font-mono text-xs leading-relaxed`}
        />
      ) : (
        <input type="text" {...common} onChange={(e) => onText(e.target.value)} />
      )}
    </Shell>
  );
}

function EnumControl({ field, path, ...ctx }: ControlProps<EnumField>) {
  const id = domId("pg", path);
  const error = ctx.errors.get(pathKey(path));
  const value = getIn(ctx.values, path);
  const current = typeof value === "string" ? value : (field.schemaDefault as string | undefined);
  if (field.options.length <= 4) {
    return (
      <Shell
        id={id}
        as="legend"
        label={field.label}
        help={field.help}
        error={error}
        path={path}
        ctx={ctx}
      >
        <div className="flex rounded-md bg-slate-100 p-0.5">
          {field.options.map((opt) => (
            <label
              key={opt}
              className="flex-1 cursor-pointer rounded px-2 py-1 text-center text-xs text-slate-600 has-checked:bg-white has-checked:font-semibold has-checked:text-slate-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-indigo-500"
            >
              <input
                type="radio"
                name={id}
                value={opt}
                checked={current === opt}
                onChange={() => ctx.onChange(path, opt)}
                className="sr-only"
              />
              {opt}
            </label>
          ))}
        </div>
      </Shell>
    );
  }
  return (
    <Shell id={id} label={field.label} help={field.help} error={error} path={path} ctx={ctx}>
      <select
        id={id}
        value={typeof value === "string" ? value : ""}
        onChange={(e) => ctx.onChange(path, e.target.value === "" ? undefined : e.target.value)}
        aria-describedby={describedBy(id, field.help, error)}
        className={INPUT}
      >
        {(field.optional || value === undefined) && (
          <option value="">
            {field.schemaDefault !== undefined
              ? `Default (${String(field.schemaDefault)})`
              : "None"}
          </option>
        )}
        {field.options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </Shell>
  );
}

function BooleanControl({ field, path, ...ctx }: ControlProps<BooleanField>) {
  const id = domId("pg", path);
  const value = getIn(ctx.values, path);
  const on = typeof value === "boolean" ? value : field.schemaDefault === true;
  return (
    <Shell id={id} label={field.label} help={field.help} path={path} ctx={ctx}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        aria-describedby={describedBy(id, field.help)}
        onClick={() => ctx.onChange(path, !on)}
        className="relative inline-flex h-5 w-9 items-center rounded-full bg-slate-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 aria-checked:bg-indigo-600"
      >
        <span
          aria-hidden="true"
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-4.5" : "translate-x-0.5"}`}
        />
      </button>
    </Shell>
  );
}

const HEX = /^#[0-9a-f]{6}$/i;

function ColorControl({ field, path, ...ctx }: ControlProps<ColorField>) {
  const id = domId("pg", path);
  const error = ctx.errors.get(pathKey(path));
  const value = getIn(ctx.values, path);
  const str = typeof value === "string" ? value : undefined;
  const isToken = str !== undefined && field.tokens.includes(str);
  const mode = str === undefined ? "" : isToken ? str : "__custom";
  return (
    <Shell id={id} label={field.label} help={field.help} error={error} path={path} ctx={ctx}>
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="h-7 w-7 flex-none rounded-md border border-slate-300"
          style={{ background: str ? (isToken ? `var(--fk-${str})` : str) : "transparent" }}
          data-fk-theme={ctx.theme}
        />
        <select
          id={id}
          value={mode}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "__custom") ctx.onChange(path, isToken || !str ? "#7c83ff" : str);
            else ctx.onChange(path, v === "" ? undefined : v);
          }}
          aria-describedby={describedBy(id, field.help, error)}
          className={INPUT}
        >
          {(field.optional || str === undefined) && (
            <option value="">
              {field.schemaDefault !== undefined
                ? `Default (${String(field.schemaDefault)})`
                : "Auto"}
            </option>
          )}
          <optgroup label="Theme colors">
            {field.tokens.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </optgroup>
          <option value="__custom">Custom color…</option>
        </select>
      </div>
      {mode === "__custom" && (
        <div className="mt-2 flex items-center gap-2">
          <input
            type="color"
            aria-label={`${field.label} picker`}
            value={str && HEX.test(str) ? str : "#000000"}
            onChange={(e) => ctx.onChange(path, e.target.value)}
            className="h-8 w-10 flex-none cursor-pointer rounded border border-slate-300 bg-white focus-visible:outline-2 focus-visible:outline-indigo-500"
          />
          <input
            type="text"
            aria-label={`${field.label} value`}
            value={str ?? ""}
            onChange={(e) => ctx.onChange(path, e.target.value)}
            aria-invalid={error ? true : undefined}
            className={`${INPUT} font-mono`}
            spellCheck={false}
          />
        </div>
      )}
    </Shell>
  );
}

/** Local files become object URLs in this browser tab only; nothing is uploaded. */
function ImageControl({ field, path, ...ctx }: ControlProps<ImageField>) {
  const id = domId("pg", path);
  const error = ctx.errors.get(pathKey(path));
  const value = getIn(ctx.values, path);
  const str = typeof value === "string" ? value : "";
  const fileRef = useRef<HTMLInputElement>(null);
  const isLocal = str.startsWith("blob:");
  return (
    <Shell id={id} label={field.label} help={field.help} error={error} path={path} ctx={ctx}>
      <div className="flex items-center gap-2">
        {str ? (
          // eslint-disable-next-line @next/next/no-img-element -- user-provided preview thumbnail
          <img
            src={resolvePreviewSrc(str)}
            alt=""
            className="h-8 w-8 flex-none rounded border border-slate-200 object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="h-8 w-8 flex-none rounded border border-dashed border-slate-300"
          />
        )}
        <input
          id={id}
          type="text"
          inputMode="url"
          value={isLocal ? "" : str}
          placeholder={isLocal ? "Local file (this tab only)" : "https://… or /templates/…"}
          onChange={(e) =>
            ctx.onChange(path, e.target.value === "" && field.optional ? undefined : e.target.value)
          }
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, field.help, error)}
          className={INPUT}
          spellCheck={false}
        />
        <button
          type="button"
          className={`${SMALL_BUTTON} flex-none py-1.5`}
          onClick={() => fileRef.current?.click()}
        >
          File…
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (isLocal) URL.revokeObjectURL(str);
            ctx.onChange(path, URL.createObjectURL(file));
            e.target.value = "";
          }}
        />
      </div>
    </Shell>
  );
}

/** Template sample images are paths inside the studio's public/ folder, served at the site root. */
function resolvePreviewSrc(src: string) {
  return /^(https?:|data:|blob:|\/)/.test(src) ? src : `/${src}`;
}

function NumberListControl({ field, path, ...ctx }: ControlProps<NumberListField>) {
  const id = domId("pg", path);
  const value = getIn(ctx.values, path);
  const list = Array.isArray(value) ? (value as unknown[]) : undefined;
  const asText = (l?: unknown[]) => (l ? l.join(", ") : "");
  const [text, setText] = useState(asText(list));
  const [localError, setLocalError] = useState<string>();
  const listKey = JSON.stringify(list ?? null);
  const [seen, setSeen] = useState(listKey);
  if (seen !== listKey) {
    setSeen(listKey);
    if (JSON.stringify(parseNumbers(text) ?? null) !== listKey) setText(asText(list));
  }
  const error = localError ?? ctx.errors.get(pathKey(path)) ?? firstChildError(ctx.errors, path);
  const help = field.help ?? "Numbers separated by commas";
  return (
    <Shell id={id} label={field.label} help={help} error={error} path={path} ctx={ctx}>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (e.target.value.trim() === "" && field.optional) {
            setLocalError(undefined);
            return ctx.onChange(path, undefined);
          }
          const nums = parseNumbers(e.target.value);
          if (!nums) return setLocalError("Use numbers separated by commas.");
          setLocalError(undefined);
          ctx.onChange(path, nums);
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, help, error)}
        className={`${INPUT} font-mono tabular-nums`}
        spellCheck={false}
      />
    </Shell>
  );
}

function parseNumbers(text: string): number[] | undefined {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  const nums = parts.map(Number);
  return nums.every(Number.isFinite) ? nums : undefined;
}

function firstChildError(errors: Errors, path: Path): string | undefined {
  const prefix = `${pathKey(path)}.`;
  for (const [k, v] of errors)
    if (k.startsWith(prefix))
      return `Item ${Number(k.slice(prefix.length).split(".")[0]) + 1}: ${v}`;
  return undefined;
}

/** A short title for a list item: its first non-empty text field, or the value itself. */
function itemSummary(item: unknown, index: number, label: string): string {
  if (typeof item === "string" || typeof item === "number")
    return String(item) || `${label} ${index + 1}`;
  if (item && typeof item === "object") {
    for (const k of ["label", "title", "name", "quote", "text"]) {
      const v = (item as Values)[k];
      if (typeof v === "string" && v) return v;
    }
  }
  return `${label} ${index + 1}`;
}

function ListControl({ field, path, ...ctx }: ControlProps<ListField>) {
  const id = domId("pg", path);
  const value = getIn(ctx.values, path);
  const list = Array.isArray(value) ? (value as unknown[]) : [];
  const listError = ctx.errors.get(pathKey(path));
  const simple = field.item.kind !== "object" && field.item.kind !== "union";
  const [open, setOpen] = useState<ReadonlySet<number>>(
    () => new Set(list.length <= 3 ? list.keys() : []),
  );
  const canAdd = field.maxItems === undefined || list.length < field.maxItems;
  const canRemove = list.length > (field.minItems ?? 0);
  const move = (from: number, to: number) => {
    const next = [...list];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    ctx.onChange(path, next);
    setOpen((s) => swapOpen(s, from, to));
  };
  const add = () => {
    const last = list.at(-1);
    const fresh = last !== undefined && !simple ? structuredClone(last) : emptyValue(field.item);
    ctx.onChange(path, [...list, fresh]);
    setOpen((s) => new Set([...s, list.length]));
  };
  const remove = (i: number) => {
    ctx.onChange(
      path,
      list.filter((_, j) => j !== i),
    );
    setOpen((s) => new Set([...s].filter((j) => j !== i).map((j) => (j > i ? j - 1 : j))));
  };
  return (
    <fieldset
      className="m-0 min-w-0 space-y-2 border-0 p-0 pb-1"
      aria-describedby={listError ? `${id}-error` : undefined}
    >
      <div className="flex items-center justify-between gap-2">
        <legend className="float-left text-sm font-medium text-slate-700">
          {field.label} <span className="font-normal text-slate-500">({list.length})</span>
        </legend>
        <ResetButton path={path} label={field.label} ctx={ctx} />
      </div>
      {field.help && <p className="m-0 text-xs text-slate-500">{field.help}</p>}
      <ol className="m-0 list-none space-y-1.5 p-0">
        {list.map((item, i) => {
          const itemPath = [...path, i];
          const summary = itemSummary(item, i, field.item.label);
          const invalid = hasErrorsUnder(ctx.errors, itemPath);
          const buttons = (
            <div className="flex flex-none gap-1">
              <button
                type="button"
                className={SMALL_BUTTON}
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
                aria-label={`Move ${summary} up`}
              >
                ↑
              </button>
              <button
                type="button"
                className={SMALL_BUTTON}
                disabled={i === list.length - 1}
                onClick={() => move(i, i + 1)}
                aria-label={`Move ${summary} down`}
              >
                ↓
              </button>
              <button
                type="button"
                className={SMALL_BUTTON}
                disabled={!canRemove}
                onClick={() => remove(i)}
                aria-label={`Remove ${summary}`}
              >
                ✕
              </button>
            </div>
          );
          if (simple) {
            return (
              <li key={i} className="flex items-start gap-1.5">
                <div className="min-w-0 flex-1">
                  <FieldControl
                    field={{ ...field.item, label: `${field.item.label} ${i + 1}` }}
                    path={itemPath}
                    {...ctx}
                  />
                </div>
                <div className="pt-7">{buttons}</div>
              </li>
            );
          }
          const expanded = open.has(i);
          const panelId = `${id}-item-${i}`;
          return (
            <li
              key={i}
              className={`rounded-lg border ${invalid ? "border-red-300" : "border-slate-200"} bg-white`}
            >
              <div className="flex items-center gap-2 px-2 py-1.5">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen((s) => toggle(s, i))}
                  className="flex min-w-0 flex-1 items-center gap-1.5 rounded text-left text-sm focus-visible:outline-2 focus-visible:outline-indigo-500"
                >
                  <span
                    aria-hidden="true"
                    className={`text-slate-400 transition-transform ${expanded ? "rotate-90" : ""}`}
                  >
                    ▸
                  </span>
                  <span className="truncate">{summary}</span>
                  {invalid && <span className="text-xs text-red-600">(fix errors)</span>}
                </button>
                {buttons}
              </div>
              {expanded && (
                <div id={panelId} className="space-y-3 border-t border-slate-100 px-3 py-3">
                  <FieldControl field={field.item} path={itemPath} {...ctx} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <button type="button" className={SMALL_BUTTON} disabled={!canAdd} onClick={add}>
        + Add {field.item.label.toLowerCase()}
      </button>
      {listError && (
        <p id={`${id}-error`} className="m-0 text-xs font-medium text-red-600">
          {listError}
        </p>
      )}
    </fieldset>
  );
}

function toggle(s: ReadonlySet<number>, i: number): ReadonlySet<number> {
  const next = new Set(s);
  if (next.has(i)) next.delete(i);
  else next.add(i);
  return next;
}

function swapOpen(s: ReadonlySet<number>, a: number, b: number): ReadonlySet<number> {
  const next = new Set(s);
  const hasA = s.has(a);
  const hasB = s.has(b);
  next.delete(a);
  next.delete(b);
  if (hasA) next.add(b);
  if (hasB) next.add(a);
  return next;
}

function ResetButton({ path, label, ctx }: { path: Path; label: string; ctx: Ctx }) {
  const initial = getIn(ctx.initial, path);
  if (sameValue(getIn(ctx.values, path), initial)) return null;
  return (
    <button
      type="button"
      className={SMALL_BUTTON}
      onClick={() =>
        ctx.onChange(path, initial === undefined ? undefined : structuredClone(initial))
      }
      aria-label={`Reset ${label}`}
    >
      Reset
    </button>
  );
}

function ObjectControl({ field, path, ...ctx }: ControlProps<ObjectField>) {
  return (
    <div className="space-y-3">
      {field.fields.map((f) => (
        <FieldControl key={f.key} field={f} path={fieldPath(path, f.key)} {...ctx} />
      ))}
    </div>
  );
}

function UnionControl({ field, path, ...ctx }: ControlProps<UnionField>) {
  const value = (getIn(ctx.values, path) ?? {}) as Values;
  const kind = String(value[field.discriminator] ?? field.variants[0]!.value);
  const variant = field.variants.find((v) => v.value === kind) ?? field.variants[0]!;
  const kindField: EnumField = {
    kind: "enum",
    key: field.discriminator,
    label: humanizeKey(field.discriminator),
    optional: false,
    options: field.variants.map((v) => v.value),
  };
  const onChange: Change = (p, v) => {
    // Switching the variant keeps the fields both variants share.
    if (pathKey(p) === pathKey([...path, field.discriminator]) && v !== kind) {
      const next = field.variants.find((x) => x.value === v)!;
      const fresh = emptyValue({ ...field, variants: [next] }) as Values;
      for (const f of next.fields) if (value[f.key] !== undefined) fresh[f.key] = value[f.key];
      return ctx.onChange(path, fresh);
    }
    ctx.onChange(p, v);
  };
  return (
    <div className="space-y-3">
      <EnumControl
        field={kindField}
        path={[...path, field.discriminator]}
        {...ctx}
        onChange={onChange}
      />
      {variant.fields.map((f) => (
        <FieldControl
          key={`${variant.value}-${f.key}`}
          field={f}
          path={fieldPath(path, f.key)}
          {...ctx}
        />
      ))}
    </div>
  );
}

const humanizeKey = (k: string) => k.charAt(0).toUpperCase() + k.slice(1);

const TEXTAREA = `${INPUT} min-h-24 resize-y font-mono text-xs leading-relaxed`;

/** Timed words: edit the text (re-timed at a speaking rate) or paste Whisper-style JSON. */
function TranscriptControl({ field, path, ...ctx }: ControlProps<TranscriptField>) {
  const id = domId("pg", path);
  const value = getIn(ctx.values, path);
  const words = Array.isArray(value) ? (value as TimedWord[]) : [];
  const [mode, setMode] = useState<"text" | "json">("text");
  const [wpm, setWpm] = useState(160);
  const [text, setText] = useState(() => transcriptToText(words));
  const [json, setJson] = useState("");
  const [localError, setLocalError] = useState<string>();
  // Follow outside changes (Reset, share links) unless they came from this textarea.
  const key = transcriptToText(words);
  const [seen, setSeen] = useState(key);
  if (seen !== key) {
    setSeen(key);
    if (text.trim().split(/\s+/).join(" ") !== key) setText(key);
  }
  const error = localError ?? ctx.errors.get(pathKey(path)) ?? firstChildError(ctx.errors, path);
  const end = words.reduce((m, w) => Math.max(m, w.endMs ?? 0), 0);
  const help =
    mode === "text"
      ? "Editing the text re-times every word at the speaking rate. For real timings, paste JSON."
      : "An array of { word, startMs, endMs } or Whisper's { text, startMs, endMs }.";
  return (
    <Shell id={id} label={field.label} help={help} error={error} path={path} ctx={ctx}>
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {words.length} words · {formatSeconds(end)}
          </span>
          <span role="group" aria-label="Edit as" className="flex gap-1">
            {(["text", "json"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={mode === m}
                className={`${SMALL_BUTTON} aria-pressed:border-indigo-400 aria-pressed:bg-indigo-50 aria-pressed:text-indigo-700`}
                onClick={() => {
                  setMode(m);
                  setLocalError(undefined);
                  if (m === "json") setJson(JSON.stringify(words, null, 1));
                }}
              >
                {m === "text" ? "Text" : "Paste JSON"}
              </button>
            ))}
          </span>
        </div>
        {mode === "text" ? (
          <>
            <textarea
              id={id}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                const next = retimeText(e.target.value, wpm);
                if (!next.length) return setLocalError("Type at least one word.");
                setLocalError(undefined);
                ctx.onChange(path, next);
              }}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy(id, help, error)}
              className={TEXTAREA}
            />
            <label className="flex items-center gap-2 text-xs text-slate-600">
              Speaking rate
              <input
                type="number"
                min={60}
                max={300}
                step={10}
                value={wpm}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (!Number.isFinite(n)) return;
                  setWpm(n);
                  const next = retimeText(text, n);
                  if (next.length) ctx.onChange(path, next);
                }}
                className={`${INPUT} w-20`}
              />
              words per minute
            </label>
          </>
        ) : (
          <>
            <textarea
              id={id}
              value={json}
              onChange={(e) => setJson(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy(id, help, error)}
              className={TEXTAREA}
              spellCheck={false}
            />
            <button
              type="button"
              className={SMALL_BUTTON}
              onClick={() => {
                const parsed = parseTranscriptJson(json);
                if (typeof parsed === "string") return setLocalError(parsed);
                setLocalError(undefined);
                setText(transcriptToText(parsed));
                ctx.onChange(path, parsed);
              }}
            >
              Apply JSON
            </button>
          </>
        )}
      </div>
    </Shell>
  );
}

/** Decodes an audio file in the browser (Web Audio). Nothing is uploaded. */
async function decodeAudio(file: File): Promise<{ channels: Float32Array[]; sampleRate: number }> {
  const ctx = new AudioContext();
  try {
    const buffer = await ctx.decodeAudioData(await file.arrayBuffer());
    const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) =>
      buffer.getChannelData(i),
    );
    return { channels, sampleRate: buffer.sampleRate };
  } finally {
    void ctx.close();
  }
}

/** Samples per second the audio editor computes (the component's default). */
const AUDIO_RATE = 30;

/** Loudness samples from an audio file the visitor picks; decoded locally. */
function AudioSamplesControl({ field, path, ...ctx }: ControlProps<AudioSamplesField>) {
  const id = domId("pg", path);
  const value = getIn(ctx.values, path);
  const samples = Array.isArray(value) ? (value as number[]) : [];
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string>();
  const [localError, setLocalError] = useState<string>();
  const error = localError ?? ctx.errors.get(pathKey(path));
  const help = field.help ?? "Pick an audio file: it is read in your browser, not uploaded.";
  const rateValue = getIn(ctx.values, [...path.slice(0, -1), "samplesPerSecond"]);
  const rate = typeof rateValue === "number" ? rateValue : AUDIO_RATE;
  return (
    <Shell id={id} label={field.label} help={help} error={error} path={path} ctx={ctx}>
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-xs text-slate-600" aria-live="polite">
          {status ?? `${samples.length} samples · ${formatSeconds((samples.length / rate) * 1000)}`}
        </span>
        <button
          id={id}
          type="button"
          className={`${SMALL_BUTTON} flex-none py-1.5`}
          onClick={() => fileRef.current?.click()}
          aria-describedby={describedBy(id, help, error)}
        >
          Audio file…
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="audio/*"
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setLocalError(undefined);
            setStatus(`Reading ${file.name}…`);
            try {
              const { channels, sampleRate } = await decodeAudio(file);
              const next = loudnessFromChannels(channels, sampleRate, AUDIO_RATE);
              if (next.length > 20000) throw new Error("too long");
              ctx.onChange([...path.slice(0, -1), "samplesPerSecond"], AUDIO_RATE);
              ctx.onChange(path, next);
              setStatus(`${file.name} · ${formatSeconds((next.length / AUDIO_RATE) * 1000)}`);
            } catch {
              setStatus(undefined);
              setLocalError("Could not read this audio file (or it is longer than 11 minutes).");
            }
          }}
        />
      </div>
    </Shell>
  );
}

type Box = { x: number; y: number; width: number; height: number; label?: string };

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Regions on the content: drag on the picture to add one; the list below edits them exactly
 * (and by keyboard). The picture is the sibling `children` image, if any.
 */
function RegionsControl({ field, path, ...ctx }: ControlProps<RegionsField>) {
  const value = getIn(ctx.values, path);
  const boxes = Array.isArray(value) ? (value as Box[]) : [];
  const parent = path.slice(0, -1);
  const image = getIn(ctx.values, [...parent, "children"]);
  const ratio = getIn(ctx.values, [...parent, "aspectRatio"]);
  const [draft, setDraft] = useState<{ x0: number; y0: number; x1: number; y1: number }>();
  const areaRef = useRef<HTMLDivElement>(null);
  const max = field.list.maxItems ?? 12;
  const at = (e: { clientX: number; clientY: number }) => {
    const r = areaRef.current!.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    };
  };
  const shown = draft
    ? {
        x: Math.min(draft.x0, draft.x1),
        y: Math.min(draft.y0, draft.y1),
        width: Math.abs(draft.x1 - draft.x0),
        height: Math.abs(draft.y1 - draft.y0),
      }
    : undefined;
  return (
    <div className="space-y-2">
      <div
        ref={areaRef}
        role="presentation"
        className="relative w-full cursor-crosshair touch-none overflow-hidden rounded-md border border-slate-300 bg-slate-100 select-none"
        style={{ aspectRatio: typeof ratio === "string" ? ratio : "16 / 10" }}
        onPointerDown={(e) => {
          if (boxes.length >= max) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = at(e);
          setDraft({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
        }}
        onPointerMove={(e) => {
          if (!draft) return;
          const p = at(e);
          setDraft({ ...draft, x1: p.x, y1: p.y });
        }}
        onPointerUp={() => {
          if (shown && shown.width > 0.02 && shown.height > 0.02) {
            const box = {
              x: round2(shown.x),
              y: round2(shown.y),
              width: round2(shown.width),
              height: round2(shown.height),
            };
            ctx.onChange(path, [...boxes, box]);
          }
          setDraft(undefined);
        }}
      >
        {typeof image === "string" && image && (
          // eslint-disable-next-line @next/next/no-img-element -- user-provided preview thumbnail
          <img
            src={resolvePreviewSrc(image)}
            alt=""
            draggable={false}
            className="pointer-events-none h-full w-full object-cover object-top"
          />
        )}
        {boxes.map((b, i) => (
          <span
            key={i}
            className="pointer-events-none absolute rounded-sm border-2 border-indigo-500 bg-indigo-500/15"
            style={{
              left: `${b.x * 100}%`,
              top: `${b.y * 100}%`,
              width: `${b.width * 100}%`,
              height: `${b.height * 100}%`,
            }}
          >
            <span className="absolute top-0 left-0 rounded-br-sm bg-indigo-500 px-1 text-[10px] leading-4 font-bold text-white">
              {i + 1}
            </span>
          </span>
        ))}
        {shown && (
          <span
            className="pointer-events-none absolute border-2 border-dashed border-indigo-600"
            style={{
              left: `${shown.x * 100}%`,
              top: `${shown.y * 100}%`,
              width: `${shown.width * 100}%`,
              height: `${shown.height * 100}%`,
            }}
          />
        )}
      </div>
      <p className="m-0 text-xs text-slate-500">
        {boxes.length >= max
          ? `At most ${max}: remove one to draw another.`
          : "Drag on the picture to add a region in order; fine-tune or reorder below."}
      </p>
      <ListControl field={field.list} path={path} {...ctx} />
    </div>
  );
}

/** An audio file prop: a URL or path, or a local file played from a blob URL (this tab only). */
function AudioFileControl({ field, path, ...ctx }: ControlProps<AudioFileField>) {
  const id = domId("pg", path);
  const error = ctx.errors.get(pathKey(path));
  const value = getIn(ctx.values, path);
  const str = typeof value === "string" ? value : "";
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState<string>();
  const isLocal = str.startsWith("blob:");
  return (
    <Shell id={id} label={field.label} help={field.help} error={error} path={path} ctx={ctx}>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="url"
          value={isLocal ? "" : str}
          placeholder={
            isLocal ? `${name ?? "Local file"} (this tab only)` : "https://… or /audio/…"
          }
          onChange={(e) =>
            ctx.onChange(path, e.target.value === "" && field.optional ? undefined : e.target.value)
          }
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, field.help, error)}
          className={INPUT}
          spellCheck={false}
        />
        <button
          type="button"
          className={`${SMALL_BUTTON} flex-none py-1.5`}
          onClick={() => fileRef.current?.click()}
        >
          File…
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="audio/*"
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            if (isLocal) URL.revokeObjectURL(str);
            setName(file.name);
            ctx.onChange(path, URL.createObjectURL(file));
            e.target.value = "";
          }}
        />
      </div>
    </Shell>
  );
}

/** Renders the control for any field. */
export function FieldControl({ field, path, ...ctx }: ControlProps<Field>) {
  switch (field.kind) {
    case "number":
      return <NumberControl field={field} path={path} {...ctx} />;
    case "text":
      return <TextControl field={field} path={path} {...ctx} />;
    case "image":
      return <ImageControl field={field} path={path} {...ctx} />;
    case "color":
      return <ColorControl field={field} path={path} {...ctx} />;
    case "enum":
      return <EnumControl field={field} path={path} {...ctx} />;
    case "boolean":
      return <BooleanControl field={field} path={path} {...ctx} />;
    case "numberList":
      return <NumberListControl field={field} path={path} {...ctx} />;
    case "list":
      return <ListControl field={field} path={path} {...ctx} />;
    case "object":
      return <ObjectControl field={field} path={path} {...ctx} />;
    case "union":
      return <UnionControl field={field} path={path} {...ctx} />;
    case "transcript":
      return <TranscriptControl field={field} path={path} {...ctx} />;
    case "audioSamples":
      return <AudioSamplesControl field={field} path={path} {...ctx} />;
    case "audioFile":
      return <AudioFileControl field={field} path={path} {...ctx} />;
    case "regions":
      return <RegionsControl field={field} path={path} {...ctx} />;
    case "json":
      return <JsonControl field={field} path={path} {...ctx} />;
  }
}

/** Fallback for shapes the generator does not know: edit the value as JSON. */
function JsonControl({ field, path, ...ctx }: ControlProps<Field>) {
  const id = useId();
  const [text, setText] = useState(() => JSON.stringify(getIn(ctx.values, path) ?? null, null, 2));
  const [bad, setBad] = useState(false);
  return (
    <Shell
      id={id}
      label={field.label}
      help={field.help}
      error={bad ? "Invalid JSON" : ctx.errors.get(pathKey(path))}
      path={path}
      ctx={ctx}
    >
      <textarea
        id={id}
        value={text}
        rows={4}
        onChange={(e) => {
          setText(e.target.value);
          try {
            ctx.onChange(path, JSON.parse(e.target.value));
            setBad(false);
          } catch {
            setBad(true);
          }
        }}
        className={`${INPUT} font-mono text-xs`}
      />
    </Shell>
  );
}

/** One collapsible section of controls. */
export function ControlSection({
  title,
  fields,
  ...ctx
}: Ctx & { title: string; fields: Field[] }) {
  const invalid = fields.some((f) => hasErrorsUnder(ctx.errors, fieldPath([], f.key)));
  return (
    <details open className="group border-b border-slate-200 last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase select-none hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-500 [&::-webkit-details-marker]:hidden">
        <span>
          {title}
          {invalid && <span className="ml-2 normal-case text-red-600">has errors</span>}
        </span>
        <span aria-hidden="true" className="transition-transform group-open:rotate-90">
          ▸
        </span>
      </summary>
      <div className="space-y-4 px-4 pt-1 pb-4">
        {fields.map((f) => (
          <FieldControl key={f.key} field={f} path={fieldPath([], f.key)} {...ctx} />
        ))}
      </div>
    </details>
  );
}
