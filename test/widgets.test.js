import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { setup } from './helpers.js';
import { ROBOT_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';

const widget = WIDGETS[ROBOT_WIDGET];

test('the robot widget content is valid, with and without a known status', async () => {
  const { gladys, fleet, device } = await setup();
  const settings = { vacuum: device.external_id };
  assert.deepEqual(validateWidgetContent(await widget.get(gladys, { settings, fleet })), []);
  await fleet.onPoll(device);
  const content = await widget.get(gladys, { settings, fleet });
  assert.deepEqual(validateWidgetContent(content), []);
  const live = content.components.find((c) => c.device_feature);
  assert.ok(device.features.some((f) => f.external_id === live.device_feature));
});

test('without a chosen robot the widget asks to pick one', async () => {
  const { gladys, fleet } = await setup();
  const content = await widget.get(gladys, { settings: {}, fleet });
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('every button action is handled and answers a toast', async () => {
  const { gladys, fleet, cloud, device } = await setup();
  const settings = { vacuum: device.external_id };
  const content = await widget.get(gladys, { settings, fleet });
  for (const { action } of content.components.filter((c) => c.type === 'button')) {
    const toast = await widget.action(gladys, { actionKey: action.key, settings, fleet });
    assert.ok(toast.en);
  }
  assert.deepEqual(
    cloud.commands.map((c) => c[1]),
    ['start', 'dock', 'locate'],
  );
  await assert.rejects(widget.action(gladys, { actionKey: 'x', settings, fleet }), /Unknown/);
});

test('refreshWidgets nudges every widget', async () => {
  const { gladys } = await setup();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
