:root {
  --ink: #16202e; --ink2: #1e2c3d; --ink3: #2c3e52;
  --canvas: #f4f6f8; --surface: #ffffff;
  --border: #e4e8ee; --border2: #eef1f5;
  --text: #1a2430; --muted: #69748a; --faint: #9aa4b2;
  --accent: #0e7c6b; --accent-soft: #e6f4f1;
  --gold: #b5852a; --gold-soft: #f6efdd;
  --blue: #2563a8; --blue-soft: #e7eef8;
  --violet: #6d5bc0; --violet-soft: #eeebf8;
  --danger: #bd4630; --danger-soft: #f8e8e3;
}
* { box-sizing: border-box; }
html, body, #root { height: 100%; margin: 0; }
body {
  font-family: "Inter", system-ui, -apple-system, sans-serif;
  color: var(--text); background: var(--canvas);
  -webkit-font-smoothing: antialiased;
}
button { font-family: inherit; cursor: pointer; border: none; background: none; }
input, select, textarea { font-family: inherit; }
table { border-collapse: collapse; }
a { color: var(--accent); }
::placeholder { color: var(--faint); }
.spin { animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }

/* Mobile: prevent iOS auto-zoom on focus by keeping inputs at 16px, and let
   wide tables scroll instead of overflowing. */
@media (max-width: 760px) {
  input, select, textarea { font-size: 16px !important; }
  table { display: block; overflow-x: auto; white-space: nowrap; }
}
