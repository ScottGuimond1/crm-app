import { ChevronRight } from "lucide-react";
import { STAGES } from "./schema.js";
import { Card, StatusPill, money, overdue } from "./ui.jsx";

export default function Dashboard({ store, go }) {
  const { leads = [], opportunities = [], tasks = [], invoices = [] } = store;
  const openOps = opportunities.filter((o) => o.stage !== "won" && o.stage !== "lost");
  const pipelineValue = openOps.reduce((s, o) => s + (Number(o.value) || 0), 0);
  const wonValue = opportunities.filter((o) => o.stage === "won").reduce((s, o) => s + (Number(o.value) || 0), 0);
  const unpaid = invoices.filter((i) => i.status !== "Paid").reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const openTasks = tasks.filter((t) => !t.done);

  const stats = [
    { label: "Open leads", value: leads.filter((l) => l.status !== "Unqualified").length, color: "var(--blue)", to: "leads" },
    { label: "Pipeline value", value: money(pipelineValue), color: "var(--accent)", to: "opportunities" },
    { label: "Won to date", value: money(wonValue), color: "var(--gold)", to: "opportunities" },
    { label: "Outstanding invoices", value: money(unpaid), color: "var(--violet)", to: "invoices" },
  ];

  const byStage = STAGES.map((s) => {
    const ops = opportunities.filter((o) => o.stage === s.id);
    return { ...s, count: ops.length, value: ops.reduce((a, o) => a + (Number(o.value) || 0), 0) };
  });
  const maxVal = Math.max(1, ...byStage.map((s) => s.value));

  return (
    <div style={{ maxWidth: 1100, display: "flex", flexDirection: "column", gap: 28 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16 }}>
        {stats.map((s) => (
          <button key={s.label} onClick={() => go(s.to)} style={{ textAlign: "left" }}>
            <Card style={{ padding: 18 }}>
              <div style={{ fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>{s.label}</div>
              <div style={{ marginTop: 8, fontSize: 26, fontWeight: 600, letterSpacing: "-0.02em", color: s.color }}>{s.value}</div>
            </Card>
          </button>
        ))}
      </div>

      <Card style={{ padding: 22 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>Deal pipeline</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>Value sitting in each stage right now</div>
          </div>
          <button onClick={() => go("opportunities")} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12.5, fontWeight: 500, color: "var(--accent)" }}>
            Open board <ChevronRight size={14} />
          </button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {byStage.map((s) => (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 84, fontSize: 12.5, color: "var(--muted)", fontWeight: 500 }}>{s.label}</div>
              <div style={{ flex: 1, height: 26, borderRadius: 999, overflow: "hidden", background: "var(--border2)" }}>
                <div style={{ height: "100%", display: "flex", alignItems: "center", paddingLeft: 10, borderRadius: 999, width: `${Math.max(s.value > 0 ? 8 : 0, (s.value / maxVal) * 100)}%`, background: s.color, transition: "width .4s ease" }}>
                  {s.value > 0 && <span style={{ fontSize: 11, color: "#fff", fontWeight: 600 }}>{money(s.value)}</span>}
                </div>
              </div>
              <div style={{ width: 56, textAlign: "right", fontSize: 12, color: "var(--faint)" }}>{s.count} deal{s.count === 1 ? "" : "s"}</div>
            </div>
          ))}
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Tasks to do</div>
          {openTasks.length === 0 ? <div style={{ fontSize: 13, color: "var(--muted)" }}>Nothing on the list.</div> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {openTasks.slice(0, 6).map((t) => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: overdue(t.due_date) ? "var(--danger)" : "var(--accent)" }} />
                  <span style={{ flex: 1, fontSize: 13 }}>{t.title}</span>
                  <span style={{ fontSize: 11.5, color: overdue(t.due_date) ? "var(--danger)" : "var(--faint)" }}>{t.due_date || "—"}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Recent leads</div>
          {leads.length === 0 ? <div style={{ fontSize: 13, color: "var(--muted)" }}>No leads captured yet.</div> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {leads.slice(0, 6).map((l) => (
                <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ flex: 1, fontSize: 13 }}>{l.name} <span style={{ color: "var(--faint)" }}>· {l.company}</span></span>
                  <StatusPill text={l.status} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
