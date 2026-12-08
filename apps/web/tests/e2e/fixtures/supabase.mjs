// SIMULATION ONLY. Tests web/SDK behavior, never PostgreSQL GRANT or RLS.
import { createServer } from "node:http";
import { createHash, randomUUID } from "node:crypto";

const accounts = new Map([
  ["a@example.test", "11111111-1111-4111-8111-111111111111"],
  ["b@example.test", "22222222-2222-4222-8222-222222222222"],
]);
const sessions = new Map();
const projects = new Map();
const overviewConsents = new Set();
const connections = new Map();
const events = new Map();
let failNext = false;
let rejectAuth = false;
let expireNextLogin = false;
let signupChallenge;

function user(email) {
  return { id: accounts.get(email), email, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
}

function session(email, expiresIn = 3600) {
  const value = user(email);
  const expiry = Math.floor(Date.now() / 1000) + expiresIn;
  const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  const token = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: value.id, exp: expiry, aud: "authenticated", role: "authenticated", session_id: randomUUID() })}.simulation`;
  const refresh = randomUUID();
  sessions.set(token, value);
  sessions.set(refresh, value);
  return { access_token: token, token_type: "bearer", expires_in: expiresIn, expires_at: expiry, refresh_token: refresh, user: value };
}

createServer(async (request, response) => {
  const url = new URL(request.url, "http://127.0.0.1:54329");
  const send = (status, body) => {
    response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    response.end(JSON.stringify(body));
  };
  try {
    let text = "";
    for await (const chunk of request) text += chunk;
    const body = text ? JSON.parse(text) : {};
    const token = (request.headers.authorization ?? "").replace(/^Bearer /i, "");
    const current = sessions.get(token);

    if (url.pathname === "/health") return send(200, { simulation: true });
    if (url.pathname === "/__test/reset") {
      sessions.clear(); projects.clear(); overviewConsents.clear(); connections.clear(); events.clear(); failNext = false; rejectAuth = false; expireNextLogin = false; signupChallenge = undefined;
      return send(200, { simulation: true });
    }
    if (url.pathname === "/__test/fail-next") { failNext = true; return send(200, {}); }
    if (url.pathname === "/__test/revoke") { sessions.clear(); return send(200, {}); }
    // Keep the JWT valid for the REST simulation while Auth refuses the session.
    if (url.pathname === "/__test/reject-auth") { rejectAuth = true; return send(200, {}); }
    if (url.pathname === "/__test/expire-next-login") { expireNextLogin = true; return send(200, {}); }
    if (url.pathname === '/__test/expire-connection' && request.method === 'POST') {
      const row = connections.get(body.id);
      if (!row) return send(404, {});
      row.metadata.expires_at = new Date(0).toISOString();
      return send(200, {});
    }
    if (url.pathname === "/auth/v1/token") {
      if (url.searchParams.get("grant_type") === "pkce") {
        const challenge = typeof body.code_verifier === "string" && createHash("sha256").update(body.code_verifier).digest("base64url");
        if (!signupChallenge || body.auth_code !== "simulation-signup-code-000001" || challenge !== signupChallenge) {
          return send(400, { error_code: "bad_code_verifier", msg: "Simulation: invalid code or verifier" });
        }
        signupChallenge = undefined;
        return send(200, { ...session("a@example.test"), redirect_type: "signup" });
      }
      if (url.searchParams.get("grant_type") === "refresh_token") {
        const previous = sessions.get(body.refresh_token);
        return previous ? send(200, session(previous.email)) : send(400, { error_code: "refresh_token_not_found", msg: "Simulation: expired session" });
      }
      if (!accounts.has(body.email) || body.password !== "simulation-password") return send(400, { error_code: "invalid_credentials", msg: "Invalid login credentials" });
      const expiresIn = expireNextLogin ? -10 : 3600;
      expireNextLogin = false;
      return send(200, session(body.email, expiresIn));
    }
    if (url.pathname === "/auth/v1/user") return current && !rejectAuth ? send(200, current) : send(401, { error_code: "bad_jwt", msg: "Simulation: invalid session" });
    if (url.pathname === "/auth/v1/signup") {
      if (url.searchParams.get("redirect_to") !== "http://127.0.0.1:3100/auth/confirm" || body.code_challenge_method !== "s256" || !body.code_challenge) {
        return send(400, { error_code: "validation_failed", msg: "Simulation: expected callback and PKCE challenge" });
      }
      signupChallenge = body.code_challenge;
      return send(200, { ...user("a@example.test"), email: body.email, identities: [] });
    }
    if (url.pathname === "/auth/v1/logout") {
      if (current) for (const [key, value] of sessions) if (value.id === current.id) sessions.delete(key);
      return send(204, null);
    }
    if (url.pathname === "/auth/v1/verify") return body.type === "email" && body.token_hash === "simulation-token-valid-000000"
      ? send(200, session("a@example.test"))
      : send(403, { error_code: "otp_expired", msg: "Simulation: invalid verification link" });
    if (url.pathname === "/rest/v1/rpc/create_project") {
      if (!current) return send(401, { code: "42501", message: "Not authenticated" });
      if (body.p_visibility === "public" && body.p_consent_version !== "development-overview-v1") return send(422, { code: "PT422" });
      if (failNext) { failNext = false; return send(503, { code: "SIMULATION_UNAVAILABLE", message: "Simulation database unavailable" }); }
      const existing = [...projects.values()].find(item => item.owner_id === current.id && item.request_id === body.p_request_id);
      if (existing) {
        if (["name", "description", "genre", "status", "visibility"].some(key => existing[key] !== body[`p_${key}`])) return send(409, { code: "PT409", message: "Conflict" });
        return send(200, existing);
      }
      if ([...projects.values()].filter(item => item.owner_id === current.id).length >= 5) return send(429, { code: "PT429", message: "Rate limited" });
      const created = { id: randomUUID(), owner_id: current.id, request_id: body.p_request_id, name: body.p_name, description: body.p_description, genre: body.p_genre, status: body.p_status, visibility: body.p_visibility, created_at: new Date().toISOString() };
      projects.set(created.id, created);
      if (body.p_visibility === "public") overviewConsents.add(created.id);
      return send(200, created);
    }
    if (url.pathname === "/rest/v1/rpc/set_project_publication") {
      const project = projects.get(body.p_project_id);
      if (!current || project?.owner_id !== current.id) return send(404, { code: "PT404" });
      if (body.p_visibility === "public" && body.p_consent_version !== "development-overview-v1") return send(422, { code: "PT422" });
      project.visibility = body.p_visibility;
      if (project.visibility === "public") overviewConsents.add(project.id);
      else overviewConsents.delete(project.id);
      return send(204, null);
    }
    if (url.pathname === "/rest/v1/rpc/public_development_overview") {
      const project = projects.get(body.p_project_id);
      return send(200, project?.visibility === "public" && overviewConsents.has(project.id)
        ? { last_activity_date: null, activity_days: 0, calendar: [], tools: [], ai_activity: "not_observed", patterns: {
          version: 1, starts_at: '2026-12-06T00:00:00Z', ends_at: '2026-12-07T00:00:00Z',
          total_changes: 25, identifiable_changes: 20, identifiable_percent: 80,
          delayed_events: 2, clock_excluded_events: 1,
          rules: { rapid_edits: 'observed', edit_concentration: 'not_observed', rapid_play: 'insufficient_data', content_revisits: 'insufficient_data' },
        } }
        : null);
    }
    if (url.pathname === "/rest/v1/rpc/manage_unity_connections") {
      if (request.headers.apikey !== 'sb_secret_' + 'simulation') return send(403, { code: '42501' });
      const { p_actor_id, p_project_id, p_operation, p_connection_id, p_request_id, p_token_hash } = body;
      if (projects.get(p_project_id)?.owner_id !== p_actor_id) return send(404, { code: 'PT404' });
      const rows = [...connections.values()].filter(row => row.projectId === p_project_id);
      if (p_operation === 'list') return send(200, rows.map(row => row.metadata));
      const previous = rows.find(row => row.metadata.id === p_connection_id);
      if (p_operation !== 'issue' && !previous) return send(404, { code: 'PT404' });
      const now = new Date();
      if (p_operation === 'revoke') {
        previous.metadata.revoked_at ??= now.toISOString();
        return send(200, {});
      }
      if (!/^[a-f0-9]{64}$/.test(p_token_hash)) return send(400, { code: 'PT400' });
      if (previous?.metadata.revoked_at || connections.has(p_request_id)) return send(409, { code: 'PT409' });
      if (previous) previous.metadata.revoked_at = now.toISOString();
      const metadata = { id: p_request_id, tool: 'unity', created_at: now.toISOString(), expires_at: new Date(+now + 90 * 86400000).toISOString(), revoked_at: null };
      connections.set(p_request_id, { projectId: p_project_id, metadata, hash: p_token_hash });
      return send(200, metadata);
    }
    if (url.pathname === '/rest/v1/rpc/ingest_unity_batch') {
      if (request.headers.apikey !== 'sb_secret_' + 'simulation') return send(403, { code: '42501' });
      const connection = [...connections.values()].find(row => row.hash === body.p_token_hash);
      if (!connection || connection.metadata.revoked_at || Date.parse(connection.metadata.expires_at) <= Date.now()) return send(401, { code: 'PT401' });
      const prior = events.get(connection.metadata.id) ?? new Map();
      const next = new Map(prior);
      const accepted = new Set(), duplicates = new Set();
      for (const event of body.p_events) {
        if (next.has(event.event_id)) {
          if (next.get(event.event_id) !== JSON.stringify(event)) return send(200, { conflict: true });
          if (!accepted.has(event.event_id)) duplicates.add(event.event_id);
        } else {
          next.set(event.event_id, JSON.stringify(event));
          accepted.add(event.event_id);
        }
      }
      events.set(connection.metadata.id, next);
      return send(200, { accepted: [...accepted], duplicates: [...duplicates] });
    }
    if (url.pathname === "/rest/v1/projects" && request.method === "GET") {
      let rows = [...projects.values()].filter(item => item.visibility === "public" || item.owner_id === current?.id);
      for (const key of ["id", "owner_id", "visibility"]) {
        const filter = url.searchParams.get(key);
        if (filter?.startsWith("eq.")) rows = rows.filter(item => item[key] === filter.slice(3));
        if (filter?.startsWith("lt.")) rows = rows.filter(item => item[key] < filter.slice(3));
      }
      rows.sort((a, b) => b.id.localeCompare(a.id));
      rows = rows.slice(0, Number(url.searchParams.get("limit") ?? 50));
      if (request.headers.accept?.includes("application/vnd.pgrst.object+json")) {
        return rows.length === 1 ? send(200, rows[0]) : send(406, { code: "PGRST116", details: "The result contains 0 rows", message: "Not found" });
      }
      return send(200, rows);
    }
    return send(404, { message: "Unimplemented simulation endpoint" });
  } catch {
    send(400, { message: "Invalid simulation request" });
  }
}).listen(54329, "127.0.0.1", () => console.log("Supabase protocol SIMULATION listening on loopback:54329"));
