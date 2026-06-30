// Single process: serves the JSON API under /api and the built front end for
// everything else. Run it behind a reverse proxy (Caddy/Nginx) for HTTPS.
const path = require("path");
const fs = require("fs");
const express = require("express");
const cookieParser = require("cookie-parser");
const { authRouter, requireAuth, createUser, publicUser } = require("./auth");
const { crudRouter } = require("./crud");
const { db, COLUMNS } = require("./db");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// --- auth ---
app.use("/api/auth", authRouter);

// --- team management (signed-in users only) ---
app.get("/api/users", requireAuth, (req, res) => {
  res.json(db.prepare("SELECT id, email, name, role, created_at FROM users ORDER BY created_at").all());
});
app.post("/api/users", requireAuth, (req, res) => {
  const { email, name, password, role } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required." });
  if (db.prepare("SELECT 1 FROM users WHERE email=?").get((email || "").toLowerCase().trim()))
    return res.status(409).json({ error: "That email already has an account." });
  res.json(publicUser(createUser({ email, name, password, role })));
});

// --- entity APIs (all require a session) ---
for (const table of Object.keys(COLUMNS)) {
  app.use(`/api/${table}`, requireAuth, crudRouter(table));
}

// --- serve the built front end ---
const clientDist = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("*", (req, res) => {
    if (req.path.startsWith("/api/")) return res.status(404).json({ error: "Unknown endpoint." });
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`CRM running on http://localhost:${PORT}`));
