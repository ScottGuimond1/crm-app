import { useState } from "react";
import { X, Upload, Loader2, CheckCircle2 } from "lucide-react";
import { SCHEMA } from "./schema.js";
import { api } from "./api.js";
import { PrimaryBtn, IconBtn } from "./ui.jsx";

// Upload a .csv / .xlsx / .xls, map its columns to CRM fields, then create the
// rows in bulk. Parsing happens in the browser via SheetJS (xlsx).
const IMPORTABLE = ["leads", "contacts", "organizations"];

export default function Import({ defaultEntity = "leads", onDone, onClose }) {
  const [entity, setEntity] = useState(IMPORTABLE.includes(defaultEntity) ? defaultEntity : "leads");
  const [headers, setHeaders] = useState([]);
  const [rows, setRows] = useState([]);
  const [mapping, setMapping] = useState({});   // crmField -> sourceHeader
  const [stage, setStage] = useState("upload");  // upload | map | importing | done
  const [imported, setImported] = useState(0);
  const [error, setError] = useState("");

  // Plain, mappable fields for the chosen entity (skip notes/textarea-only).
  const fields = SCHEMA[entity].fields.filter((f) => f.type !== "textarea" || f.key === "notes");

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const XLSX = await import("xlsx");
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(sheet, { defval: "" });
      if (!json.length) { setError("That file looks empty."); return; }
      const hdrs = Object.keys(json[0]);
      setHeaders(hdrs);
      setRows(json);
      setMapping(autoMap(fields, hdrs));
      setStage("map");
    } catch (err) {
      setError("Couldn't read that file. Make sure it's a .csv, .xlsx, or .xls.");
    }
  };

  const runImport = async () => {
    setStage("importing"); setImported(0);
    let n = 0;
    for (const r of rows) {
      const record = {};
      for (const f of fields) {
        const src = mapping[f.key];
        if (src && r[src] !== "" && r[src] != null) record[f.key] = String(r[src]).trim();
      }
      if (Object.keys(record).length === 0) continue;
      try { await api.create(entity, record); n++; setImported(n); } catch { /* skip bad row */ }
    }
    setStage("done");
    onDone?.(entity, n);
  };

  const sel = { width: "100%", fontSize: 13, padding: "7px 9px", borderRadius: 7, border: "1px solid var(--border)" };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(22,32,46,0.5)", zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--surface)", width: 480, maxWidth: "100%", maxHeight: "92vh", borderRadius: 14, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid var(--border)" }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Import from spreadsheet</h2>
          <IconBtn title="Close" onClick={onClose}><X size={18} /></IconBtn>
        </div>

        <div style={{ overflow: "auto", padding: 18 }}>
          {stage === "upload" && (
            <>
              <label style={{ display: "block", marginBottom: 14, fontSize: 12.5, color: "var(--muted)", fontWeight: 500 }}>
                Import into
                <select value={entity} onChange={(e) => setEntity(e.target.value)} style={{ ...sel, marginTop: 5 }}>
                  {IMPORTABLE.map((e2) => <option key={e2} value={e2}>{SCHEMA[e2].label}</option>)}
                </select>
              </label>
              <label style={{ display: "block", width: "100%", padding: "36px 16px", borderRadius: 12, border: "2px dashed var(--border)", background: "var(--canvas)", textAlign: "center", cursor: "pointer" }}>
                <Upload size={26} color="var(--accent)" />
                <div style={{ marginTop: 8, fontSize: 14, fontWeight: 500 }}>Choose a CSV or Excel file</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>First row should be column headers</div>
                <input type="file" accept=".csv,.xlsx,.xls" onChange={onFile} style={{ display: "none" }} />
              </label>
              {error && <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--danger)" }}>{error}</div>}
            </>
          )}

          {stage === "map" && (
            <>
              <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 14 }}>
                Found <strong>{rows.length}</strong> rows. Match your columns to the fields:
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {fields.map((f) => (
                  <div key={f.key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 130, fontSize: 13, fontWeight: 500 }}>{f.label}{f.required && <span style={{ color: "var(--danger)" }}> *</span>}</span>
                    <select value={mapping[f.key] || ""} onChange={(e) => setMapping((m) => ({ ...m, [f.key]: e.target.value }))} style={sel}>
                      <option value="">— skip —</option>
                      {headers.map((h) => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </>
          )}

          {stage === "importing" && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--muted)", fontSize: 14, padding: "20px 0" }}>
              <Loader2 className="spin" size={20} /> Importing… {imported} of {rows.length}
            </div>
          )}

          {stage === "done" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", padding: "20px 0", gap: 8 }}>
              <CheckCircle2 size={36} color="var(--accent)" />
              <div style={{ fontSize: 15, fontWeight: 600 }}>Imported {imported} {SCHEMA[entity].label.toLowerCase()}</div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>They're in your {SCHEMA[entity].label.toLowerCase()} list now.</div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 18px", borderTop: "1px solid var(--border)" }}>
          {stage === "done"
            ? <PrimaryBtn onClick={onClose}>Done</PrimaryBtn>
            : <>
                <button onClick={onClose} style={{ fontSize: 13, fontWeight: 500, padding: "8px 14px", borderRadius: 7, color: "var(--muted)", border: "1px solid var(--border)", background: "var(--surface)" }}>Cancel</button>
                {stage === "map" && <PrimaryBtn onClick={runImport}>Import {rows.length} rows</PrimaryBtn>}
              </>}
        </div>
      </div>
    </div>
  );
}

function autoMap(fields, headers) {
  const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, "");
  const m = {};
  for (const f of fields) {
    const target = norm(f.label);
    const key = norm(f.key);
    const hit = headers.find((h) => { const n = norm(h); return n === target || n === key || n.includes(key) || key.includes(n); });
    if (hit) m[f.key] = hit;
  }
  return m;
}
