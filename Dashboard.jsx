import { useState, useEffect, useMemo } from "react";
import {
  Plus, Search, X, LogOut, UserPlus, Check, Calendar, Pencil, Trash2, Loader2,
  Camera, Upload, Menu,
} from "lucide-react";
import { api } from "./api.js";
import { SCHEMA, NAV, ICONS } from "./schema.js";
import { Card, Empty, IconBtn, PrimaryBtn, GhostBtn, today, overdue } from "./ui.jsx";
import { useIsMobile } from "./useResponsive.js";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";
import ListView from "./ListView.jsx";
import Pipeline from "./Pipeline.jsx";
import FormModal from "./FormModal.jsx";
import Capture from "./Capture.jsx";
import Import from "./Import.jsx";

const ENTITIES = Object.keys(SCHEMA);
const emptyStore = () => Object.fromEntries(ENTITIES.map((e) => [e, []]));

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [store, setStore] = useState(emptyStore());
  const [view, setView] = useState("dashboard");
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(null);        // { entity, record }
  const [teamOpen, setTeamOpen] = useState(false);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const mobile = useIsMobile();

  useEffect(() => { api.me().then(setUser).catch(() => {}).finally(() => setBooting(false)); }, []);

  useEffect(() => {
    if (!user) return;
    Promise.all(ENTITIES.map((e) => api.list(e).then((rows) => [e, rows])))
      .then((pairs) => setStore(Object.fromEntries(pairs))).catch(() => {});
  }, [user]);

  const refresh = async (entity) => {
    const rows = await api.list(entity);
    setStore((s) => ({ ...s, [entity]: rows }));
  };

  const logout = async () => { await api.logout(); setUser(null); setStore(emptyStore()); setView("dashboard"); };

  const defaults = {
    leads: { status: "New", source: "Website" },
    opportunities: { stage: "new" },
    projects: { status: "Planning", start_date: today() },
    invoices: { status: "Draft", issue_date: today() },
    tasks: { due_date: today(), done: false },
    contacts: {}, organizations: {},
  };
  const openNew = (entity) => setModal({ entity, record: { ...defaults[entity] } });
  const openEdit = (entity, record) => setModal({ entity, record });

  const saveRecord = async (form) => {
    const { entity } = modal;
    if (form.id) await api.update(entity, form.id, form);
    else await api.create(entity, form);
    await refresh(entity);
    setModal(null);
  };

  const deleteRecord = async (entity, row) => {
    if (!confirm(`Delete this ${SCHEMA[entity].singular}? This can't be undone.`)) return;
    await api.remove(entity, row.id);
    await refresh(entity);
  };

  const moveDeal = async (op, stage) => { await api.update("opportunities", op.id, { stage }); await refresh("opportunities"); };

  const convertLead = async (lead) => {
    await api.create("opportunities", {
      title: lead.company || lead.name, value: lead.value, stage: "qualified",
      owner: lead.owner, notes: `Converted from lead: ${lead.name}`,
    });
    await api.update("leads", lead.id, { status: "Qualified" });
    await Promise.all([refresh("opportunities"), refresh("leads")]);
    setView("opportunities");
  };

  const toggleTask = async (t) => { await api.update("tasks", t.id, { done: !t.done }); await refresh("tasks"); };

  // scan result -> open a prefilled new-record form
  const onCaptureResult = (entity, fields) => {
    setCaptureOpen(false);
    setView(entity);
    setModal({ entity, record: { ...defaults[entity], ...fields } });
  };
  const onImportDone = async (entity) => { await refresh(entity); setView(entity); };

  const go = (v) => { setView(v); setQ(""); setDrawerOpen(false); };

  const filtered = useMemo(() => {
    if (view === "dashboard") return [];
    const rows = store[view] || [];
    if (!q.trim()) return rows;
    const term = q.toLowerCase();
    return rows.filter((r) => JSON.stringify(r).toLowerCase().includes(term));
  }, [store, view, q]);

  if (booting)
    return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--muted)" }}>
      <Loader2 className="spin" size={22} /></div>;

  if (!user) return <Login onAuthed={setUser} />;

  const cfg = SCHEMA[view];
  const counts = {
    leads: store.leads.length,
    opportunities: store.opportunities.filter((o) => o.stage !== "won" && o.stage !== "lost").length,
    projects: store.projects.filter((p) => p.status !== "Done").length,
    invoices: store.invoices.filter((i) => i.status !== "Paid").length,
    contacts: store.contacts.length,
    organizations: store.organizations.length,
    tasks: store.tasks.filter((t) => !t.done).length,
  };

  const navList = (
    <nav style={{ flex: 1, padding: "16px 12px", display: "flex", flexDirection: "column", gap: 2 }}>
      {NAV.map((n) => {
        const Icon = ICONS[n.id];
        const active = view === n.id;
        const count = counts[n.id];
        return (
          <button key={n.id} onClick={() => go(n.id)}
            style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 6, textAlign: "left", background: active ? "var(--ink3)" : "transparent", color: active ? "#fff" : "#aeb8c4", fontSize: 14 }}>
            <Icon size={17} />
            <span style={{ flex: 1, fontWeight: 500 }}>{n.label}</span>
            {count > 0 && <span style={{ fontSize: 10.5, fontWeight: 600, padding: "0 6px", borderRadius: 999, minWidth: 18, textAlign: "center", background: active ? "var(--accent)" : "var(--ink3)", color: active ? "#fff" : "#8b97a6" }}>{count}</span>}
          </button>
        );
      })}
    </nav>
  );

  const userFooter = (
    <div style={{ padding: "14px", borderTop: "1px solid var(--ink3)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: 999, background: "var(--ink3)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600 }}>
          {(user.name || user.email)[0].toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12.5, color: "#fff", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name || user.email}</div>
          <div style={{ fontSize: 10.5, color: "var(--faint)", textTransform: "capitalize" }}>{user.role}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <button onClick={() => { setImportOpen(true); setDrawerOpen(false); }} style={drawerBtn}><Upload size={13} /> Import</button>
        <button onClick={() => { setTeamOpen(true); setDrawerOpen(false); }} style={drawerBtn}><UserPlus size={13} /> Team</button>
        <button onClick={logout} title="Sign out" style={{ ...drawerBtn, flex: "unset", padding: "6px 9px" }}><LogOut size={13} /></button>
      </div>
    </div>
  );

  const sidebarInner = (
    <>
      <div style={{ padding: "18px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--ink3)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: 6, background: "var(--accent)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>◆</div>
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontWeight: 600, color: "#fff", fontSize: 15 }}>Ledger</div>
            <div style={{ fontSize: 10.5, color: "var(--faint)", letterSpacing: "0.08em" }}>CLIENT WORKSPACE</div>
          </div>
        </div>
        {mobile && <IconBtn title="Close" onClick={() => setDrawerOpen(false)}><X size={18} color="#aeb8c4" /></IconBtn>}
      </div>
      {navList}
      {userFooter}
    </>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* desktop sidebar */}
      {!mobile && (
        <aside style={{ width: 232, flexShrink: 0, background: "var(--ink)", color: "#cfd6df", display: "flex", flexDirection: "column" }}>
          {sidebarInner}
        </aside>
      )}

      {/* mobile drawer */}
      {mobile && drawerOpen && (
        <div onClick={() => setDrawerOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 40 }}>
          <aside onClick={(e) => e.stopPropagation()} style={{ position: "fixed", top: 0, bottom: 0, left: 0, width: 250, background: "var(--ink)", color: "#cfd6df", display: "flex", flexDirection: "column", zIndex: 41 }}>
            {sidebarInner}
          </aside>
        </div>
      )}

      <main style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header style={{ minHeight: 58, flexShrink: 0, background: "var(--surface)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12, padding: mobile ? "0 14px" : "0 28px" }}>
          {mobile && <IconBtn title="Menu" onClick={() => setDrawerOpen(true)}><Menu size={20} /></IconBtn>}
          <h1 style={{ margin: 0, fontSize: mobile ? 16 : 18, fontWeight: 600, letterSpacing: "-0.02em" }}>{view === "dashboard" ? "Dashboard" : cfg.label}</h1>

          {!mobile && view !== "dashboard" && (
            <div style={{ flex: 1, maxWidth: 380, position: "relative", marginLeft: 8 }}>
              <Search size={15} style={{ position: "absolute", left: 11, top: 9, color: "var(--faint)" }} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${cfg.label.toLowerCase()}…`}
                style={{ width: "100%", padding: "7px 10px 7px 32px", fontSize: 13, background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 7, outline: "none" }} />
            </div>
          )}

          <div style={{ flex: 1 }} />

          <IconBtn title="Scan a business card or document" onClick={() => setCaptureOpen(true)} color="var(--accent)"><Camera size={mobile ? 21 : 18} /></IconBtn>
          {!mobile && <GhostBtn onClick={() => setImportOpen(true)}><Upload size={14} /> Import</GhostBtn>}
          {view !== "dashboard" && (
            mobile
              ? <IconBtn title={`New ${cfg.singular}`} onClick={() => openNew(view)} color="var(--accent)"><Plus size={22} /></IconBtn>
              : <PrimaryBtn onClick={() => openNew(view)}><Plus size={15} /> New {cfg.singular}</PrimaryBtn>
          )}
        </header>

        {/* mobile search row for list views */}
        {mobile && view !== "dashboard" && view !== "opportunities" && (
          <div style={{ padding: "10px 14px", background: "var(--surface)", borderBottom: "1px solid var(--border)", position: "relative" }}>
            <Search size={15} style={{ position: "absolute", left: 25, top: 19, color: "var(--faint)" }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${cfg.label.toLowerCase()}…`}
              style={{ width: "100%", padding: "8px 10px 8px 32px", fontSize: 14, background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 8, outline: "none" }} />
          </div>
        )}

        <section style={{ flex: 1, overflow: "auto", padding: view === "opportunities" ? 0 : (mobile ? 16 : 28) }}>
          {view === "dashboard" && <Dashboard store={store} go={setView} />}
          {view === "opportunities" && <Pipeline rows={filtered} onEdit={(r) => openEdit("opportunities", r)} onMove={moveDeal} />}
          {view === "tasks" && <Tasks rows={filtered} onToggle={toggleTask} onEdit={(r) => openEdit("tasks", r)} onDelete={(r) => deleteRecord("tasks", r)} />}
          {["leads", "projects", "invoices", "contacts", "organizations"].includes(view) && (
            <ListView entity={view} rows={filtered} store={store} mobile={mobile}
              onEdit={(r) => openEdit(view, r)} onDelete={(r) => deleteRecord(view, r)}
              onConvert={view === "leads" ? convertLead : undefined} />
          )}
        </section>
      </main>

      {modal && <FormModal entity={modal.entity} record={modal.record} store={store} onSave={saveRecord} onClose={() => setModal(null)} />}
      {teamOpen && <TeamModal me={user} onClose={() => setTeamOpen(false)} />}
      {captureOpen && <Capture onResult={onCaptureResult} onClose={() => setCaptureOpen(false)} />}
      {importOpen && <Import defaultEntity={["leads","contacts","organizations"].includes(view) ? view : "leads"} onDone={onImportDone} onClose={() => setImportOpen(false)} />}
    </div>
  );
}

const drawerBtn = { flex: 1, fontSize: 11.5, color: "#aeb8c4", padding: "6px", borderRadius: 6, background: "var(--ink2)", display: "flex", alignItems: "center", justifyContent: "center", gap: 5 };

function Tasks({ rows, onToggle, onEdit, onDelete }) {
  if (rows.length === 0) return <Empty icon={ICONS.tasks} title="No tasks yet" hint="Add a follow-up or a call to make." />;
  const sorted = [...rows].sort((a, b) => (a.done - b.done) || (a.due_date || "z").localeCompare(b.due_date || "z"));
  return (
    <div style={{ maxWidth: 760 }}>
      <Card style={{ padding: 6 }}>
        {sorted.map((t) => (
          <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderTop: "1px solid var(--border2)" }}>
            <button onClick={() => onToggle(t)} style={{ width: 22, height: 22, flexShrink: 0, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", border: `1.5px solid ${t.done ? "var(--accent)" : "var(--border)"}`, background: t.done ? "var(--accent)" : "transparent" }}>
              {!!t.done && <Check size={13} color="#fff" />}
            </button>
            <span style={{ flex: 1, fontSize: 14, color: t.done ? "var(--faint)" : "var(--text)", textDecoration: t.done ? "line-through" : "none" }}>{t.title}</span>
            {t.due_date && <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: !t.done && overdue(t.due_date) ? "var(--danger)" : "var(--faint)" }}><Calendar size={13} /> {t.due_date}</span>}
            <IconBtn title="Edit" onClick={() => onEdit(t)}><Pencil size={14} /></IconBtn>
            <IconBtn title="Delete" onClick={() => onDelete(t)} color="var(--danger)"><Trash2 size={14} /></IconBtn>
          </div>
        ))}
      </Card>
    </div>
  );
}

function TeamModal({ me, onClose }) {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "member" });
  const [error, setError] = useState("");
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const load = () => api.listUsers().then(setUsers).catch(() => {});
  useEffect(() => { load(); }, []);
  const add = async () => {
    setError("");
    try { await api.addUser(form); setForm({ name: "", email: "", password: "", role: "member" }); load(); }
    catch (e) { setError(e.message); }
  };
  const f = { width: "100%", fontSize: 13, padding: "8px 10px", borderRadius: 7, border: "1px solid var(--border)", outline: "none", marginTop: 5 };
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(22,32,46,0.45)", zIndex: 60, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "var(--surface)", width: 460, maxWidth: "100%", maxHeight: "90vh", borderRadius: 12, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Team</h2>
          <IconBtn title="Close" onClick={onClose}><X size={18} /></IconBtn>
        </div>
        <div style={{ overflow: "auto", padding: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 22 }}>
            {users.map((u) => (
              <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13 }}>
                <div style={{ width: 26, height: 26, borderRadius: 999, background: "var(--accent-soft)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600 }}>{(u.name || u.email)[0].toUpperCase()}</div>
                <span style={{ flex: 1 }}>{u.name || "—"} <span style={{ color: "var(--faint)" }}>· {u.email}</span></span>
                <span style={{ fontSize: 11, color: "var(--muted)", textTransform: "capitalize" }}>{u.role}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--muted)", marginBottom: 10 }}>Add a teammate</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input placeholder="Name" value={form.name} onChange={(e) => set("name", e.target.value)} style={f} />
            <input placeholder="Email" value={form.email} onChange={(e) => set("email", e.target.value)} style={f} />
            <input placeholder="Temporary password" type="text" value={form.password} onChange={(e) => set("password", e.target.value)} style={f} />
            <select value={form.role} onChange={(e) => set("role", e.target.value)} style={f}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          {error && <div style={{ fontSize: 12.5, color: "var(--danger)", marginTop: 10 }}>{error}</div>}
          <div style={{ marginTop: 14 }}>
            <PrimaryBtn onClick={add} disabled={!form.email || !form.password}><UserPlus size={14} /> Add teammate</PrimaryBtn>
          </div>
        </div>
      </div>
    </div>
  );
}
