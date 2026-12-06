// -----------------------------------------------------------------------------
// Narwal cloud client.
//
// IMPORTANT: Narwal publishes no public API. The paths and payloads below are
// the contract this integration expects from the cloud endpoint configured in
// `api_url`; they must be checked against the real service. Everything else
// (devices, scenes, widgets) depends only on the four methods of this client,
// so adapting it is a change of this file alone.
//
//   POST   /login                      { email, password }  -> { token }
//   GET    /robots                     -> [{ id, name, model }]
//   GET    /robots/:id/status          -> { state, battery, error? }
//   POST   /robots/:id/commands        { command }  (start|pause|dock|locate)
//
// The password and the token are never logged.
// -----------------------------------------------------------------------------

export const COMMANDS = ['start', 'pause', 'dock', 'locate'];

export class NarwalError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'NarwalError';
    this.status = status;
  }
}

/**
 * @param {{ api_url: string, email: string, password: string }} config
 * @param {{ fetch?: typeof fetch }} [deps] injectable for the tests (no network)
 */
export function createClient(config, { fetch: fetchImpl = globalThis.fetch } = {}) {
  let token = null;

  async function call(path, { method = 'GET', body, auth = true } = {}, retry = true) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
      token ??= await login();
      headers.Authorization = `Bearer ${token}`;
    }
    const response = await fetchImpl(`${config.api_url}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    // Expired token: sign in again once.
    if (response.status === 401 && auth && retry) {
      token = null;
      return call(path, { method, body, auth }, false);
    }
    if (!response.ok) {
      throw new NarwalError(`Narwal cloud answered HTTP ${response.status}`, response.status);
    }
    return response.status === 204 ? undefined : response.json();
  }

  async function login() {
    const data = await call(
      '/login',
      { method: 'POST', body: { email: config.email, password: config.password }, auth: false },
      false,
    );
    if (!data?.token) {
      throw new NarwalError('Narwal cloud sent no token', 200);
    }
    return data.token;
  }

  return {
    /** Sign in and list the robots: the connection test. */
    async testConnection() {
      token = await login();
      return this.listRobots();
    },
    async listRobots() {
      const robots = await call('/robots');
      return (robots ?? []).map((r) => ({
        id: String(r.id),
        name: r.name ? String(r.name) : `Narwal ${r.model ?? r.id}`,
        model: r.model ? String(r.model) : '',
      }));
    },
    getStatus(robotId) {
      return call(`/robots/${encodeURIComponent(robotId)}/status`);
    },
    async sendCommand(robotId, command) {
      if (!COMMANDS.includes(command)) {
        throw new Error(`Unknown Narwal command: ${command}`);
      }
      await call(`/robots/${encodeURIComponent(robotId)}/commands`, {
        method: 'POST',
        body: { command },
      });
    },
  };
}
