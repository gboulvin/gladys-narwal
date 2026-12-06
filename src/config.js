// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module normalizes the received object so the rest of
// the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Must stay consistent with the `default` values of the manifest (checked by
// test/manifest.test.js). `email`, `password` and `api_url` have none.
export const DEFAULT_CONFIG = {};

/**
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    // Without trailing slash, so paths can be appended.
    api_url: String(raw.api_url ?? '')
      .trim()
      .replace(/\/+$/, ''),
  };
}

/** True when the user filled in everything needed to sign in. */
export function isConfigured(config) {
  return Boolean(config.email && config.password && /^https:\/\//.test(config.api_url));
}
