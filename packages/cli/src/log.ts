// Console output: plain lines, a live progress line on terminals, quartered progress in CI logs,
// and GitHub Actions annotations for warnings and errors. Never pass keys or tokens to it.

export type Logger = {
  info(message: string): void;
  warn(message: string): void;
  error(message: string): void;
  /** `fraction` 0..1 of the task `label`. */
  progress(label: string, fraction: number): void;
};

/** Escapes a workflow command's message (https://github.com/actions/toolkit, command.ts). */
const escapeData = (s: string) =>
  s.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");

export function createLogger({
  stdout = process.stdout,
  stderr = process.stderr,
  env = process.env,
  quiet = false,
}: {
  stdout?: NodeJS.WriteStream | { write(s: string): unknown; isTTY?: boolean };
  stderr?: { write(s: string): unknown };
  env?: NodeJS.ProcessEnv;
  quiet?: boolean;
} = {}): Logger {
  const actions = env.GITHUB_ACTIONS === "true";
  const tty = Boolean((stdout as NodeJS.WriteStream).isTTY) && !actions;
  let live: string | undefined;
  const shown = new Map<string, number>();

  const endLive = () => {
    if (live !== undefined) {
      stdout.write("\n");
      live = undefined;
    }
  };

  return {
    info(message) {
      if (quiet) return;
      endLive();
      stdout.write(`${message}\n`);
    },
    warn(message) {
      endLive();
      stderr.write(actions ? `::warning::${escapeData(message)}\n` : `Warning: ${message}\n`);
    },
    error(message) {
      endLive();
      stderr.write(actions ? `::error::${escapeData(message)}\n` : `Error: ${message}\n`);
    },
    progress(label, fraction) {
      if (quiet) return;
      const pct = Math.max(0, Math.min(100, Math.floor(fraction * 100)));
      if (tty) {
        if (live !== undefined && live !== label) endLive();
        live = label;
        stdout.write(`\r${label}: ${pct}%   `);
        if (pct === 100) endLive();
        return;
      }
      const step = Math.floor(pct / 25) * 25;
      if ((shown.get(label) ?? -1) >= step) return;
      shown.set(label, step);
      stdout.write(`${label}: ${step}%\n`);
    },
  };
}
