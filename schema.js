// Thin wrapper around fetch. Cookies carry the session, so every call just
// needs credentials: "include".
async function req(method, url, body) {
  const res = await fetch(url, {
    method,
    credentials: "include",
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}

export const api = {
  // auth
  setupStatus: () => req("GET", "/api/auth/setup-status"),
  register: (b) => req("POST", "/api/auth/register", b),
  login: (b) => req("POST", "/api/auth/login", b),
  logout: () => req("POST", "/api/auth/logout"),
  me: () => req("GET", "/api/auth/me"),
  // team
  listUsers: () => req("GET", "/api/users"),
  addUser: (b) => req("POST", "/api/users", b),
  // entities
  list: (entity) => req("GET", `/api/${entity}`),
  create: (entity, b) => req("POST", `/api/${entity}`, b),
  update: (entity, id, b) => req("PUT", `/api/${entity}/${id}`, b),
  remove: (entity, id) => req("DELETE", `/api/${entity}/${id}`),
};
