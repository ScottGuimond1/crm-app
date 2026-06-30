import { useState } from "react";
import { X } from "lucide-react";
import { SCHEMA } from "./schema.js";
import { PrimaryBtn, IconBtn } from "./ui.jsx";

const inputStyle = {
  width: "100%", fontSize: 13.5, padding: "8px 10px", borderRadius: 7,
  border: "1px solid var(--border)", outline: "none", color: "var(--text)", background: "var(--surface)",
};

export default function FormModal({ entity, record, store, onSave, onClose }) {
  const cfg = SCHEMA[entity];
  const [form, setForm] = useState(record || {});
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const requiredOk = cfg.fields.filter((f) => f.required).every((f) => (form[f.key] || "").toString().trim());

  const save = async () => {
    setSaving(true);
    try { await onSave(form); } finally { setSaving(false); }
  };

  return (
    <div onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(22,32,46,0.45)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ background: "var(--surface)", width: 440, maxWidth: "100%", maxHeight: "90vh", borderRadius: 12, display: "flex", flexDirection: "column", boxShadow: "0 20px 50px rgba(0,0,0,0.25)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, textTransform: "capitalize" }}>
            {record?.id ? "Edit" : "New"} {cfg.singular}
          </h2>
          <IconBtn title="Close" onClick={onClose}><X size={18} /></IconBtn>
        </div>

        <div style={{ overflow: "auto", padding: "16px 20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {cfg.fields.map((f) => (
            <label key={f.key} style={{ gridColumn: f.half ? "span 1" : "span 2", display: "block" }}>
              <span style={{ display: "block", marginBottom: 6, fontSize: 12, fontWeight: 500, color: "var(--muted)" }}>
                {f.label}{f.required && <span style={{ color: "var(--danger)" }}> *</span>}
              </span>
              <FieldInput field={f} value={form[f.key]} onChange={(v) => set(f.key, v)} store={store} />
            </label>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "16px 20px", borderTop: "1px solid var(--border)" }}>
          <button onClick={onClose} style={{ fontSize: 13, fontWeight: 500, padding: "8px 14px", borderRadius: 7, color: "var(--muted)", border: "1px solid var(--border)", background: "var(--surface)" }}>
            Cancel
          </button>
          <PrimaryBtn onClick={save} disabled={!requiredOk || saving}>
            {saving ? "Saving…" : `Save ${cfg.singular}`}
          </PrimaryBtn>
        </div>
      </div>
    </div>
  );
}

function FieldInput({ field, value, onChange, store }) {
  const f = field;
  const focus = (e) => (e.target.style.borderColor = "var(--accent)");
  const blur = (e) => (e.target.style.borderColor = "var(--border)");

  if (f.type === "textarea")
    return <textarea rows={3} value={value || ""} onChange={(e) => onChange(e.target.value)}
      style={{ ...inputStyle, resize: "vertical" }} onFocus={focus} onBlur={blur} />;

  if (f.type === "select")
    return (
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} style={inputStyle}>
        {f.options.map((o) => <option key={o} value={o}>{f.optionLabels ? f.optionLabels[o] : o}</option>)}
      </select>
    );

  if (f.type === "ref") {
    const rows = store[f.ref] || [];
    return (
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)} style={inputStyle}>
        <option value="">— none —</option>
        {rows.map((r) => <option key={r.id} value={r.id}>{r.name || r.title || r.number}</option>)}
      </select>
    );
  }

  if (f.type === "money")
    return (
      <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: 7, overflow: "hidden" }}>
        <span style={{ padding: "8px 0 8px 10px", color: "var(--faint)", fontSize: 13.5 }}>$</span>
        <input type="number" value={value ?? ""} onChange={(e) => onChange(e.target.value)}
          style={{ ...inputStyle, border: "none" }} />
      </div>
    );

  return <input type={f.type === "date" ? "date" : f.type === "email" ? "email" : "text"}
    value={value ?? ""} onChange={(e) => onChange(e.target.value)} style={inputStyle} onFocus={focus} onBlur={blur} />;
}
