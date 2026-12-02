"use client";

import { presetNames, type ThemePresetName } from "@framekit/kit/web";

export function ThemePicker({
  value,
  onChange,
}: {
  value: ThemePresetName;
  onChange: (theme: ThemePresetName) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Theme">
      <span className="mr-1 text-sm font-medium text-slate-500">Theme</span>
      {presetNames.map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => onChange(name)}
          aria-pressed={value === name}
          className="rounded-full border border-slate-200 px-3 py-1 text-sm capitalize hover:bg-slate-50 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
        >
          {name}
        </button>
      ))}
    </div>
  );
}
