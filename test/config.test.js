import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isConfigured, normalizeConfig } from '../src/config.js';

test('normalizeConfig trims and strips the trailing slash', () => {
  const c = normalizeConfig({ email: ' a@b.c ', password: 'p', api_url: 'https://x.test//' });
  assert.equal(c.email, 'a@b.c');
  assert.equal(c.api_url, 'https://x.test');
  assert.equal(isConfigured(c), true);
});

test('an empty or non-HTTPS config is not configured', () => {
  assert.equal(isConfigured(normalizeConfig()), false);
  assert.equal(
    isConfigured(normalizeConfig({ email: 'a', password: 'p', api_url: 'http://x.test' })),
    false,
  );
});
