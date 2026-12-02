// Static mock UI used inside device-frame demos. Pure markup: all motion comes from the kit.

const bars = [38, 52, 46, 64, 58, 76, 70, 88, 82, 96];

/** A small SaaS dashboard: sidebar, header, KPI tiles and a bar chart. Fills its parent. */
export function MockDashboard({ compact = false }: { compact?: boolean }) {
  return (
    <div className="absolute inset-0 flex bg-fk-background text-[14px]">
      {!compact && (
        <div className="flex w-[170px] shrink-0 flex-col gap-2 border-r border-fk-border bg-fk-surface p-4">
          <div className="mb-3 flex items-center gap-2 font-bold">
            <span className="h-5 w-5 rounded-md bg-fk-primary" />
            Acme
          </div>
          {["Overview", "Customers", "Billing", "Reports", "Settings"].map((l, i) => (
            <div
              key={l}
              className={
                i === 0
                  ? "rounded-md bg-fk-primary/15 px-2 py-1 font-semibold text-fk-primary"
                  : "px-2 py-1 text-fk-muted"
              }
            >
              {l}
            </div>
          ))}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <div className="text-[18px] font-bold">Overview</div>
          <div className="rounded-md bg-fk-primary px-3 py-1 text-[12px] font-semibold text-fk-primary-foreground">
            Export
          </div>
        </div>
        <div className={compact ? "grid grid-cols-2 gap-3" : "grid grid-cols-3 gap-3"}>
          {[
            ["MRR", "$48.2k", "+12%"],
            ["Users", "18.9k", "+8%"],
            ["Churn", "2.1%", "-0.4"],
          ]
            .slice(0, compact ? 2 : 3)
            .map(([k, v, d]) => (
              <div key={k} className="rounded-lg border border-fk-border bg-fk-surface p-3">
                <div className="text-[12px] text-fk-muted">{k}</div>
                <div className="text-[20px] font-bold">{v}</div>
                <div className="text-[12px] font-semibold text-fk-positive">{d}</div>
              </div>
            ))}
        </div>
        <div className="flex min-h-0 flex-1 items-end gap-2 rounded-lg border border-fk-border bg-fk-surface p-4">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-sm bg-fk-chart-1"
              style={{ height: `${h}%`, opacity: 0.55 + i * 0.045 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** A tall feed for phone screens: header, a card and list rows. Fills its parent. */
export function MockFeed() {
  return (
    <div className="absolute inset-0 flex flex-col gap-3 bg-fk-background px-4 pt-1 text-[13px]">
      <div className="text-[22px] font-bold">Today</div>
      <div className="rounded-xl bg-fk-primary p-4 text-fk-primary-foreground">
        <div className="text-[12px] opacity-80">Revenue</div>
        <div className="text-[26px] font-bold">$4,820</div>
        <div className="text-[12px] opacity-80">+18% vs yesterday</div>
      </div>
      {[
        "New signup · Ada Park",
        "Upgrade to Pro · Northwind",
        "Invoice paid · Globex",
        "New signup · Lin Wei",
        "Upgrade to Team · Initech",
      ].map((l, i) => (
        <div
          key={l}
          className="flex items-center gap-3 rounded-xl border border-fk-border bg-fk-surface p-3"
        >
          <span
            className="h-8 w-8 shrink-0 rounded-full"
            style={{ background: `var(--fk-chart-${(i % 5) + 1})` }}
          />
          <span className="min-w-0 flex-1 truncate">{l}</span>
        </div>
      ))}
    </div>
  );
}

/** Two takes on the same card, for before/after and transition demos. */
export function MockCard({ variant }: { variant: "old" | "new" }) {
  const isNew = variant === "new";
  return (
    <div
      className={
        isNew
          ? "flex h-full w-full flex-col justify-center gap-4 bg-fk-primary p-14 text-fk-primary-foreground"
          : "flex h-full w-full flex-col justify-center gap-4 bg-fk-surface p-14"
      }
    >
      <div className="text-[22px] font-semibold opacity-80">{isNew ? "v2.0" : "v1.0"}</div>
      <div className="text-[56px] leading-tight font-bold tracking-tight">
        {isNew ? "Faster, cleaner reports" : "Reports"}
      </div>
      <div className="text-[24px] opacity-80">
        {isNew ? "Dashboards load in 120 ms, with live charts." : "Dashboards load in 2.4 s."}
      </div>
    </div>
  );
}
