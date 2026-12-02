import props from "@/generated/props.json";

type PropDoc = {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
};

const TIMING: Record<"web" | "remotion", PropDoc[]> = {
  web: [
    {
      name: "durationMs",
      type: "number",
      required: false,
      description: "Animation length in milliseconds.",
    },
    {
      name: "delayMs",
      type: "number",
      required: false,
      default: "0",
      description: "Wait before starting, in milliseconds.",
    },
    {
      name: "trigger",
      type: '"load" | "inView"',
      required: false,
      default: '"inView"',
      description: "Start on mount, or when first scrolled into view.",
    },
    {
      name: "loop",
      type: "boolean",
      required: false,
      default: "false",
      description: "Restart when finished.",
    },
  ],
  remotion: [
    {
      name: "durationInFrames",
      type: "number",
      required: false,
      default: "rest of the composition",
      description: "Animation length in frames. Use useSeconds() to convert.",
    },
    {
      name: "delayInFrames",
      type: "number",
      required: false,
      default: "0",
      description: "Frames to wait before starting.",
    },
  ],
};

/** Renders inline `code` spans in generated descriptions. */
function Text({ children }: { children: string }) {
  return (
    <>
      {children.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="rounded bg-slate-100 px-1 text-[0.85em]">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Table({ rows }: { rows: PropDoc[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-2 font-medium">Prop</th>
            <th className="px-4 py-2 font-medium">Type</th>
            <th className="px-4 py-2 font-medium">Default</th>
            <th className="px-4 py-2 font-medium">Description</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.name} className="border-t border-slate-200 align-top">
              <td className="px-4 py-2 font-mono text-[13px] whitespace-nowrap">
                {p.name}
                {p.required && <span className="text-rose-600">*</span>}
              </td>
              <td className="max-w-[16rem] px-4 py-2 font-mono text-[12px] break-words text-indigo-700">
                {p.type}
              </td>
              <td className="px-4 py-2 font-mono text-[12px] text-slate-600">{p.default ?? "–"}</td>
              <td className="px-4 py-2 text-slate-700">
                <Text>{p.description}</Text>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Props of a component (generated from its TypeScript types) plus the timing props per mode. */
export function PropsTable({ component }: { component: string }) {
  const rows = (props as Record<string, PropDoc[]>)[component] ?? [];
  return (
    <div className="space-y-6">
      <Table rows={rows} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">
            Timing on the web <code className="font-normal text-slate-500">@framekit/kit/web</code>
          </h3>
          <Table rows={TIMING.web} />
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">
            Timing in video{" "}
            <code className="font-normal text-slate-500">@framekit/kit/remotion</code>
          </h3>
          <Table rows={TIMING.remotion} />
        </div>
      </div>
    </div>
  );
}
