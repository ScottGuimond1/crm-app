import { Pencil, Trash2, Download, ArrowRight } from "lucide-react";
import { SCHEMA, ICONS } from "./schema.js";
import { Card, Empty, StatusPill, IconBtn, GhostBtn, money, overdue, refLabel, exportCSV } from "./ui.jsx";

export default function ListView({ entity, rows, store, mobile, onEdit, onDelete, onConvert }) {
  const cfg = SCHEMA[entity];
  const Icon = ICONS[entity];

  if (rows.length === 0)
    return <Empty icon={Icon} title={`No ${cfg.label.toLowerCase()} yet`} hint={`Add one, scan a card, or import a spreadsheet.`} />;

  const value = (row, col) => {
    let v = row[col.key];
    if (col.type === "ref") return refLabel(store, col.ref, v);
    if (col.type === "money") return money(v);
    if (col.type === "status") return <StatusPill text={v} />;
    if (col.type === "date") return <span style={{ color: !row.done && overdue(v) ? "var(--danger)" : "inherit" }}>{v || "—"}</span>;
    if (col.sub) return (
      <div>
        <div style={{ fontWeight: 500 }}>{v || "—"}</div>
        {row[col.sub] && <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{row[col.sub]}</div>}
      </div>
    );
    return v == null || v === "" ? "—" : v;
  };

  const actions = (row) => (
    <>
      {onConvert && row.status !== "Qualified" && (
        <IconBtn title="Convert to deal" onClick={() => onConvert(row)} color="var(--accent)"><ArrowRight size={15} /></IconBtn>
      )}
      <IconBtn title="Edit" onClick={() => onEdit(row)}><Pencil size={14} /></IconBtn>
      <IconBtn title="Delete" onClick={() => onDelete(row)} color="var(--danger)"><Trash2 size={14} /></IconBtn>
    </>
  );

  const exportBar = (
    <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
      <GhostBtn onClick={() => exportCSV(rows, cfg.columns, store, entity)}><Download size={14} /> Export CSV</GhostBtn>
    </div>
  );

  // --- mobile: stacked cards ---
  if (mobile) {
    return (
      <div>
        {exportBar}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {rows.map((row) => (
            <Card key={row.id} style={{ padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14.5 }}>{row[cfg.columns[0].key] || "—"}</div>
                  {cfg.columns[0].sub && row[cfg.columns[0].sub] && <div style={{ fontSize: 12, color: "var(--faint)" }}>{row[cfg.columns[0].sub]}</div>}
                </div>
                <div style={{ display: "flex", flexShrink: 0 }}>{actions(row)}</div>
              </div>
              <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: "6px 16px" }}>
                {cfg.columns.slice(1).map((c) => (
                  <div key={c.key} style={{ fontSize: 12.5 }}>
                    <span style={{ color: "var(--faint)" }}>{c.label}: </span>
                    <span style={{ color: c.muted ? "var(--muted)" : "var(--text)" }}>{value(row, c)}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // --- desktop: table ---
  return (
    <div style={{ maxWidth: 1100 }}>
      {exportBar}
      <Card>
        <table style={{ width: "100%" }}>
          <thead>
            <tr>
              {cfg.columns.map((c) => <th key={c.key} style={thStyle}>{c.label}</th>)}
              <th style={{ ...thStyle, textAlign: "right" }}></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} style={{ borderTop: "1px solid var(--border2)" }}>
                {cfg.columns.map((c) => (
                  <td key={c.key} style={{ ...tdStyle, color: c.muted ? "var(--muted)" : "inherit" }}>{value(row, c)}</td>
                ))}
                <td style={{ ...tdStyle, textAlign: "right", whiteSpace: "nowrap" }}>{actions(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

const thStyle = { textAlign: "left", padding: "11px 16px", fontSize: 11, fontWeight: 600, letterSpacing: "0.04em", textTransform: "uppercase", color: "var(--faint)" };
const tdStyle = { padding: "12px 16px", fontSize: 13.5, verticalAlign: "middle" };
