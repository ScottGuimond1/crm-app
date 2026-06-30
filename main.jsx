import { STAGES } from "./schema.js";
import { money } from "./ui.jsx";

export default function Pipeline({ rows, onEdit, onMove }) {
  return (
    <div style={{ height: "100%", overflowX: "auto", padding: 24 }}>
      <div style={{ display: "flex", gap: 16, minHeight: "100%" }}>
        {STAGES.map((s) => {
          const cards = rows.filter((o) => o.stage === s.id);
          const total = cards.reduce((a, o) => a + (Number(o.value) || 0), 0);
          return (
            <div key={s.id} style={{ flexShrink: 0, width: 250, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, padding: "0 4px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 9, height: 9, borderRadius: 999, background: s.color }} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{s.label}</span>
                  <span style={{ fontSize: 11.5, color: "var(--faint)" }}>{cards.length}</span>
                </div>
                <span style={{ fontSize: 11.5, color: "var(--muted)", fontWeight: 500 }}>{money(total)}</span>
              </div>
              <div style={{ flex: 1, borderRadius: 10, padding: 8, background: "#eef1f5", minHeight: 120, display: "flex", flexDirection: "column", gap: 8 }}>
                {cards.map((o) => (
                  <div key={o.id} onClick={() => onEdit(o)}
                    style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 8, padding: 12, cursor: "pointer" }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = s.color)}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{o.title}</div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: s.color }}>{money(o.value)}</span>
                      {o.close_date && <span style={{ fontSize: 11, color: "var(--faint)" }}>{o.close_date}</span>}
                    </div>
                    <div onClick={(e) => e.stopPropagation()} style={{ marginTop: 10 }}>
                      <select value={o.stage} onChange={(e) => onMove(o, e.target.value)}
                        style={{ width: "100%", fontSize: 11, padding: "3px 4px", borderRadius: 5, border: "1px solid var(--border)", color: "var(--muted)", background: "var(--canvas)" }}>
                        {STAGES.map((st) => <option key={st.id} value={st.id}>Move to {st.label}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
                {cards.length === 0 && <div style={{ textAlign: "center", padding: "16px 0", fontSize: 11.5, color: "var(--faint)" }}>Empty</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
