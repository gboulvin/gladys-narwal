import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClient } from '../src/narwal/client.js';
import { normalizeStatus, ROBOT_STATE } from '../src/narwal/status.js';
import { config } from './helpers.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

test('the client signs in, lists robots and re-signs in after a 401', async () => {
  const calls = [];
  let logins = 0;
  const fetch = async (url, init) => {
    calls.push(`${init.method} ${url}`);
    if (url.endsWith('/login')) return json({ token: `t${(logins += 1)}` });
    if (init.headers.Authorization === 'Bearer t1') return json({}, 401);
    return json([{ id: 7, model: 'Flow' }]);
  };
  const client = createClient(config, { fetch });
  assert.deepEqual(await client.listRobots(), [{ id: '7', name: 'Narwal Flow', model: 'Flow' }]);
  assert.equal(logins, 2);
});

test('an HTTP error is reported without leaking the credentials', async () => {
  const client = createClient(config, { fetch: async () => json({}, 500) });
  await assert.rejects(client.testConnection(), (err) => {
    assert.ok(!err.message.includes(config.password));
    return /HTTP 500/.test(err.message);
  });
});

test('unknown commands are refused before any request', async () => {
  const client = createClient(config, { fetch: async () => assert.fail('no request') });
  await assert.rejects(client.sendCommand('1', 'explode'), /Unknown Narwal command/);
});

test('normalizeStatus maps names and clamps the battery', () => {
  assert.deepEqual(normalizeStatus({ state: 'Charging', battery: 120 }), {
    state: ROBOT_STATE.DOCKED,
    battery: 100,
    error: '',
  });
  assert.equal(normalizeStatus({ state: '???' }).state, ROBOT_STATE.IDLE);
});
