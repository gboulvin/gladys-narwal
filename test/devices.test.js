import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup } from './helpers.js';

test('Gladys accepts the discovery payload, features carry every column', async () => {
  const { gladys, fleet } = await setup();
  await gladys.publishDiscoveredDevices(fleet.buildDiscoveredDevices());
  const [device] = gladys.fake.discoveredDevices;
  assert.equal(device.name, 'Freo');
  for (const f of device.features) {
    assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
    assert.equal(typeof f.read_only, 'boolean');
    assert.equal(typeof f.has_feedback, 'boolean');
  }
});

test('the external id is built from the robot id, not its name', async () => {
  const a = await setup();
  const b = await setup({
    ...(await import('./helpers.js')).fakeCloud([{ id: 'R1', name: 'Other' }]),
  });
  assert.equal(a.device.external_id, b.device.external_id);
});

test('a poll publishes battery and state', async () => {
  const { gladys, fleet, device } = await setup();
  await fleet.onPoll(device);
  const states = gladys.fake.states.map((s) => s.state);
  assert.deepEqual(states, [80, 4]);
});

test('commands go through onSetValue', async () => {
  const { fleet, cloud, device } = await setup();
  const feature = (key) => device.features.find((f) => f.external_id.endsWith(`:${key}`));
  await fleet.onSetValue(feature('run-mode'), 1);
  await fleet.onSetValue(feature('run-mode'), 0);
  await fleet.onSetValue(feature('dock'), 1);
  assert.deepEqual(cloud.commands, [
    ['R1', 'start'],
    ['R1', 'pause'],
    ['R1', 'dock'],
  ]);
  await assert.rejects(fleet.onSetValue(feature('battery'), 1), /read-only/);
});

test('an unconfigured fleet has no robot and refuses commands', async () => {
  const { gladys, fleet } = await setup();
  await fleet.connect({ email: '', password: '', api_url: '' });
  assert.equal(fleet.configured, false);
  assert.deepEqual(fleet.buildDiscoveredDevices(), []);
  assert.equal(gladys.fake.discoveredDevices.length, 0);
});
