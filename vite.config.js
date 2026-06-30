import { STATUS_COLORS } from "./schema.js";

export const money = (n) =>
  n == null || n === "" ? "—" : "$" + Number(n).toLocaleString(undefined, { maximumFractionDigits: 0 });
export const today = () => new Date().toISOString().slice(0, 10);
export const overdue = (d) => d && d < today();

// Resolve a foreign-key id to a human label using the loaded store.
export function refLabel(store, entity, id) {
  if (!id) return "—";
  const row = (store[entity] || []).find((x) => x.id === id);
  return row ? row.name || row.title || row.number || "—" : "—";
}

export function PrimaryBtn({ children, onClick, disabled, style }) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6, background: "var(--accent)",
        color: "#fff", fontSize: 13, fontWeight: 500, padding: "8px 14px", borderRadius: 7,
        opacity: disabled ? 0.5 : 1, ...style,
      }}>
      {children}
    </button>
  );
}

export function GhostBtn({ children, onClick, style }) {
  return (
    <button onClick={onClick}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6, background: "var(--surface)",
        color: "var(--muted)", fontSize: 12.5, fontWeight: 500, padding: "7px 12px",
        borderRadius: 7, border: "1px solid var(--border)", ...style,
      }}>
      {children}
    </button>
  );
}

export function Card({ children, style }) {
  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, ...style }}>
      {children}
    </div>
  );
}

export function StatusPill({ text }) {
  if (!text) return <span style={{ color: "var(--faint)" }}>—</span>;
  const c = STATUS_COLORS[text] || "var(--muted)";
  return (
    <span style={{ fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 999, color: c, background: "color-mix(in srgb, " + c + " 14%, white)" }}>
      {text}
    </span>
  );
}

export function IconBtn({ children, onClick, title, color }) {
  return (
    <button title={title} onClick={onClick}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 6, color: color || "var(--muted)" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--border2)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
      {children}
    </button>
  );
}

export function Empty({ icon: Icon, title, hint }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "64px 0", color: "var(--muted)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 52, height: 52, borderRadius: 999, marginBottom: 12, background: "var(--accent-soft)", color: "var(--accent)" }}>
        <Icon size={24} />
      </div>
      <div style={{ color: "var(--text)", fontSize: 15, fontWeight: 500 }}>{title}</div>
      <div style={{ fontSize: 13, marginTop: 4 }}>{hint}</div>
    </div>
  );
}

export function exportCSV(rows, columns, store, name) {
  const head = columns.map((c) => c.label).join(",");
  const cell = (r, c) => {
    let v = r[c.key];
    if (c.type === "ref") v = refLabel(store, c.ref, v);
    v = v == null ? "" : String(v).replace(/"/g, '""');
    return /[",\n]/.test(v) ? `"${v}"` : v;
  };
  const body = rows.map((r) => columns.map((c) => cell(r, c)).join(",")).join("\n");
  const blob = new Blob([head + "\n" + body], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name + ".csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
