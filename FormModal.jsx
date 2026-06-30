import { useState, useRef } from "react";
import { Camera, X, Loader2, RefreshCw, IdCard, FileText } from "lucide-react";
import { PrimaryBtn, IconBtn } from "./ui.jsx";

// Phone-camera capture. On mobile the file input opens the rear camera; on
// desktop it opens a file picker. OCR runs entirely in the browser via
// tesseract.js — the image never leaves the device. For business cards we
// also parse out name / email / phone / company into form fields.
export default function Capture({ onResult, onClose }) {
  const [mode, setMode] = useState("card"); // "card" | "document"
  const [entity, setEntity] = useState("leads"); // where a card goes
  const [img, setImg] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | reading | done
  const [progress, setProgress] = useState(0);
  const [text, setText] = useState("");
  const [fields, setFields] = useState(null);
  const fileRef = useRef(null);

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setImg(reader.result); runOCR(reader.result); };
    reader.readAsDataURL(file);
  };

  const runOCR = async (dataUrl) => {
    setStatus("reading"); setProgress(0); setText(""); setFields(null);
    try {
      const Tesseract = (await import("tesseract.js")).default;
      const { data } = await Tesseract.recognize(dataUrl, "eng", {
        logger: (m) => { if (m.status === "recognizing text") setProgress(Math.round(m.progress * 100)); },
      });
      const raw = data.text || "";
      setText(raw);
      setFields(mode === "card" ? parseCard(raw) : { notes: raw.trim() });
      setStatus("done");
    } catch (err) {
      setText("Couldn't read the image. Try a sharper, well-lit photo.");
      setStatus("done");
    }
  };

  const reset = () => { setImg(null); setStatus("idle"); setText(""); setFields(null); setProgress(0); if (fileRef.current) fileRef.current.value = ""; };

  const use = () => {
    const f = { ...(fields || {}) };
    if (mode === "document") onResult(entity, { notes: f.notes || text });
    else onResult(entity, f);
  };

  const tab = (id, label, Icon) => (
    <button onClick={() => { setMode(id); setFields(img ? (id === "card" ? parseCard(text) : { notes: text }) : null); }}
      style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "9px", fontSize: 13, fontWeight: 500,
        color: mode === id ? "var(--accent)" : "var(--muted)", borderBottom: `2px solid ${mode === id ? "var(--accent)" : "transparent"}` }}>
      <Icon size={15} /> {label}
    </button>
  );

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(22,32,46,0.5)", zIndex: 70, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--surface)", width: 440, maxWidth: "100%", maxHeight: "92vh", borderRadius: 14, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid var(--border)" }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Scan</h2>
          <IconBtn title="Close" onClick={onClose}><X size={18} /></IconBtn>
        </div>

        <div style={{ display: "flex", borderBottom: "1px solid var(--border)" }}>
          {tab("card", "Business card", IdCard)}
          {tab("document", "Document", FileText)}
        </div>

        <div style={{ overflow: "auto", padding: 18 }}>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" onChange={onFile} style={{ display: "none" }} />

          {!img && (
            <button onClick={() => fileRef.current?.click()}
              style={{ width: "100%", padding: "40px 16px", borderRadius: 12, border: "2px dashed var(--border)", background: "var(--canvas)", color: "var(--muted)", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <Camera size={30} color="var(--accent)" />
              <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text)" }}>Take a photo or choose a file</span>
              <span style={{ fontSize: 12 }}>{mode === "card" ? "Snap the business card" : "Snap a document to extract its text"}</span>
            </button>
          )}

          {img && (
            <div style={{ marginBottom: 14 }}>
              <img src={img} alt="capture" style={{ width: "100%", maxHeight: 180, objectFit: "contain", borderRadius: 10, background: "var(--canvas)" }} />
              <button onClick={reset} style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12.5, color: "var(--muted)" }}>
                <RefreshCw size={13} /> Retake
              </button>
            </div>
          )}

          {status === "reading" && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--muted)", fontSize: 13, padding: "8px 0" }}>
              <Loader2 className="spin" size={18} /> Reading text… {progress}%
            </div>
          )}

          {status === "done" && mode === "card" && fields && (
            <div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>Found these — review on the next step:</div>
              {[["name", "Name"], ["title", "Title"], ["company", "Company"], ["email", "Email"], ["phone", "Phone"], ["website", "Website"]].map(([k, label]) => (
                <div key={k} style={{ display: "flex", gap: 8, fontSize: 13, padding: "5px 0", borderBottom: "1px solid var(--border2)" }}>
                  <span style={{ width: 70, color: "var(--faint)" }}>{label}</span>
                  <span style={{ flex: 1, color: fields[k] ? "var(--text)" : "var(--faint)" }}>{fields[k] || "—"}</span>
                </div>
              ))}
              <label style={{ display: "block", marginTop: 14, fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>
                Save as
                <select value={entity} onChange={(e) => setEntity(e.target.value)}
                  style={{ width: "100%", marginTop: 5, fontSize: 13, padding: "8px 10px", borderRadius: 7, border: "1px solid var(--border)" }}>
                  <option value="leads">New lead</option>
                  <option value="contacts">New contact</option>
                </select>
              </label>
            </div>
          )}

          {status === "done" && mode === "document" && (
            <div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 6 }}>Extracted text:</div>
              <textarea value={text} onChange={(e) => { setText(e.target.value); setFields({ notes: e.target.value }); }}
                rows={6} style={{ width: "100%", fontSize: 12.5, padding: 10, borderRadius: 8, border: "1px solid var(--border)", resize: "vertical" }} />
              <label style={{ display: "block", marginTop: 12, fontSize: 12, color: "var(--muted)", fontWeight: 500 }}>
                Attach to
                <select value={entity} onChange={(e) => setEntity(e.target.value)}
                  style={{ width: "100%", marginTop: 5, fontSize: 13, padding: "8px 10px", borderRadius: 7, border: "1px solid var(--border)" }}>
                  <option value="leads">New lead</option>
                  <option value="contacts">New contact</option>
                </select>
              </label>
            </div>
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 18px", borderTop: "1px solid var(--border)" }}>
          <button onClick={onClose} style={{ fontSize: 13, fontWeight: 500, padding: "8px 14px", borderRadius: 7, color: "var(--muted)", border: "1px solid var(--border)", background: "var(--surface)" }}>Cancel</button>
          <PrimaryBtn onClick={use} disabled={status !== "done"}>Review &amp; save</PrimaryBtn>
        </div>
      </div>
    </div>
  );
}

// Heuristic field extraction from raw OCR text. Best-effort: emails and phones
// are reliable; name/company/title are educated guesses you confirm.
function parseCard(text) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const joined = lines.join(" ");
  const email = (joined.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [])[0] || "";
  const phone = (joined.match(/(\+?\d[\d\s().-]{7,}\d)/) || [])[0]?.replace(/\s{2,}/g, " ").trim() || "";
  let website = (joined.match(/\b((https?:\/\/)?(www\.)?[\w-]+\.(com|net|org|io|co|biz)[\w/.-]*)\b/i) || [])[0] || "";
  if (website && website.includes("@")) website = "";

  const titleWords = /(manager|director|ceo|cfo|cto|coo|president|founder|owner|partner|engineer|consultant|sales|account|specialist|officer|lead|head|vp|vice president|representative|rep|coordinator|analyst|associate)/i;
  const companyWords = /(inc\.?|llc|ltd\.?|corp\.?|co\.?|company|group|solutions|systems|services|agency|studio|labs|technologies|enterprises|partners|associates)\b/i;

  const noisy = (l) => /@|www\.|http|\.(com|net|org|io|co|biz)/i.test(l) || /\+?\d[\d\s().-]{7,}\d/.test(l);
  const title = lines.find((l) => titleWords.test(l) && !noisy(l)) || "";
  const company = lines.find((l) => companyWords.test(l) && !noisy(l)) || "";
  const name = lines.find((l) =>
    l !== title && l !== company && !noisy(l) &&
    /^[A-Za-z][A-Za-z.'-]+(\s+[A-Za-z][A-Za-z.'-]+){1,2}$/.test(l)
  ) || "";

  return { name, title, company, email, phone, website };
}
