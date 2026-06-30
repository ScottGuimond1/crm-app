import { useState, useEffect } from "react";
import { api } from "./api.js";
import { PrimaryBtn } from "./ui.jsx";

export default function Login({ onAuthed }) {
  const [needsSetup, setNeedsSetup] = useState(null);
  const [form, setForm] = useState({ email: "", name: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    api.setupStatus().then((s) => setNeedsSetup(s.needsSetup)).catch(() => setNeedsSetup(false));
  }, []);

  const submit = async () => {
    setError(""); setBusy(true);
    try {
      const user = needsSetup ? await api.register(form) : await api.login(form);
      onAuthed(user);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const field = { width: "100%", fontSize: 14, padding: "10px 12px", borderRadius: 8, border: "1px solid var(--border)", outline: "none", marginTop: 6 };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--canvas)" }}>
      <div style={{ width: 360, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: 32, boxShadow: "0 10px 40px rgba(22,32,46,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: "var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>◆</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 16 }}>Ledger CRM</div>
            <div style={{ fontSize: 11.5, color: "var(--faint)", letterSpacing: "0.06em" }}>PRIVATE WORKSPACE</div>
          </div>
        </div>

        <h1 style={{ fontSize: 18, margin: "0 0 4px", letterSpacing: "-0.02em" }}>
          {needsSetup ? "Create the owner account" : "Sign in"}
        </h1>
        <p style={{ fontSize: 13, color: "var(--muted)", margin: "0 0 20px" }}>
          {needsSetup ? "This is the first account. It becomes the workspace owner." : "Welcome back."}
        </p>

        {needsSetup && (
          <label style={{ display: "block", marginBottom: 14, fontSize: 12.5, color: "var(--muted)", fontWeight: 500 }}>
            Your name
            <input value={form.name} onChange={(e) => set("name", e.target.value)} style={field} />
          </label>
        )}
        <label style={{ display: "block", marginBottom: 14, fontSize: 12.5, color: "var(--muted)", fontWeight: 500 }}>
          Email
          <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} style={field}
            onKeyDown={(e) => e.key === "Enter" && submit()} />
        </label>
        <label style={{ display: "block", marginBottom: 18, fontSize: 12.5, color: "var(--muted)", fontWeight: 500 }}>
          Password
          <input type="password" value={form.password} onChange={(e) => set("password", e.target.value)} style={field}
            onKeyDown={(e) => e.key === "Enter" && submit()} />
        </label>

        {error && <div style={{ fontSize: 12.5, color: "var(--danger)", background: "var(--danger-soft)", padding: "8px 10px", borderRadius: 7, marginBottom: 14 }}>{error}</div>}

        <PrimaryBtn onClick={submit} disabled={busy || !form.email || !form.password} style={{ width: "100%", justifyContent: "center", padding: "11px" }}>
          {busy ? "Please wait…" : needsSetup ? "Create account" : "Sign in"}
        </PrimaryBtn>
      </div>
    </div>
  );
}
