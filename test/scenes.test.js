import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { setup } from './helpers.js';
import { SCENE_ACTIONS } from '../src/scenes.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);

test('cleaning_finished fires when the robot docks after cleaning, once', async () => {
  const { gladys, fleet, cloud, device } = await setup();
  cloud.status = { state: 'cleaning', battery: 70 };
  await fleet.onPoll(device); // first read: no event
  cloud.status = { state: 'docked', battery: 60 };
  await fleet.onPoll(device);
  await fleet.onPoll(device);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    ['cleaning_finished'],
  );
  assert.equal(gladys.fake.sceneEvents[0].data.device, device.external_id);
});

test('robot_error fires on the transition to error, with the error text', async () => {
  const { gladys, fleet, cloud, device } = await setup();
  await fleet.onPoll(device);
  cloud.status = { state: 'error', battery: 50, error: 'stuck' };
  await fleet.onPoll(device);
  await fleet.onPoll(device);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, 'robot_error');
  assert.equal(gladys.fake.sceneEvents[0].data.error, 'stuck');
});

test('event data only carries declared keys', async () => {
  const { gladys, fleet, cloud, device } = await setup();
  await fleet.onPoll(device);
  cloud.status = { state: 'error', battery: 50, error: 'x' };
  await fleet.onPoll(device);
  const trigger = manifest.scene_triggers.find((t) => t.key === 'robot_error');
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  for (const key of Object.keys(gladys.fake.sceneEvents[0].data)) {
    assert.ok(declared.includes(key), key);
  }
});

test('scene actions send the command and return the declared outputs', async () => {
  const { fleet, cloud, device } = await setup();
  const expected = { start_cleaning: 'start', return_to_dock: 'dock', locate_robot: 'locate' };
  for (const [key, command] of Object.entries(expected)) {
    const out = await SCENE_ACTIONS[key](fleet, { fields: { device: device.external_id } });
    assert.deepEqual(out, { done: true });
    assert.equal(cloud.commands.at(-1)[1], command);
    const declared = manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);
    assert.deepEqual(Object.keys(out), declared);
  }
  assert.deepEqual(await SCENE_ACTIONS.start_cleaning(fleet, { fields: { device: 'nope' } }), {
    done: false,
  });
});
