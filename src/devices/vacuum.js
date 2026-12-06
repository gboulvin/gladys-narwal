// -----------------------------------------------------------------------------
// Device type: ROBOT VACUUM. One Gladys device per robot of the Narwal account.
//
// The external id is built from the robot id the cloud gives (never its name),
// so renaming a robot in the Narwal app does not orphan its history.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { ROBOT_STATE, normalizeStatus } from '../narwal/status.js';

export const DEVICE_TYPE = 'vacuum';

export const FEATURE = {
  BATTERY: 'battery',
  STATE: 'state',
  RUN_MODE: 'run-mode',
  DOCK: 'dock',
};

// Scene triggers the poll fires (declared in the manifest `scene_triggers`).
export const CLEANING_FINISHED_TRIGGER = 'cleaning_finished';
export const ROBOT_ERROR_TRIGGER = 'robot_error';
export const SCENE_TRIGGER_KEYS = [CLEANING_FINISHED_TRIGGER, ROBOT_ERROR_TRIGGER];

const WORKING = [ROBOT_STATE.CLEANING, ROBOT_STATE.RETURNING];

export const deviceExternalId = (gladys, robotId) =>
  gladys.externalIds(DEVICE_TYPE, robotId).device;

export function buildDevice(gladys, robot) {
  const ids = gladys.externalIds(DEVICE_TYPE, robot.id);
  return {
    name: robot.name,
    external_id: ids.device,
    // Cloud service: Gladys polls once a minute (the fastest it allows).
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Battery',
        external_id: ids.feature(FEATURE.BATTERY),
        category: DEVICE_FEATURE_CATEGORIES.BATTERY,
        type: DEVICE_FEATURE_TYPES.BATTERY.INTEGER,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        // Enum of ROBOT_STATE (0 idle ... 5 error).
        name: 'State',
        external_id: ids.feature(FEATURE.STATE),
        category: DEVICE_FEATURE_CATEGORIES.VACUUM_CLEANER,
        type: DEVICE_FEATURE_TYPES.VACUUM_CLEANER.STATE,
        min: 0,
        max: 5,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        // 1 = start (or resume) cleaning, 0 = pause.
        name: 'Cleaning',
        external_id: ids.feature(FEATURE.RUN_MODE),
        category: DEVICE_FEATURE_CATEGORIES.VACUUM_CLEANER,
        type: DEVICE_FEATURE_TYPES.VACUUM_CLEANER.RUN_MODE,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: false,
        keep_history: false,
      },
      {
        // Writing 1 sends the robot back to its dock.
        name: 'Return to dock',
        external_id: ids.feature(FEATURE.DOCK),
        category: DEVICE_FEATURE_CATEGORIES.VACUUM_CLEANER,
        type: DEVICE_FEATURE_TYPES.VACUUM_CLEANER.DOCK,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: false,
        keep_history: false,
      },
    ],
  };
}

/** Robot id of a feature external_id, or null when it is not ours. */
export function robotIdOf(gladys, externalId) {
  const prefix = deviceExternalId(gladys, '');
  if (!externalId.startsWith(prefix)) {
    return null;
  }
  return externalId.slice(prefix.length).split(':')[0] || null;
}

/** Run a Gladys command (onSetValue) on a robot. */
export async function setValue(client, robotId, featureKey, value) {
  if (featureKey === FEATURE.RUN_MODE) {
    await client.sendCommand(robotId, value === 1 ? 'start' : 'pause');
  } else if (featureKey === FEATURE.DOCK) {
    if (value === 1) {
      await client.sendCommand(robotId, 'dock');
    }
  } else {
    throw new Error(`Feature ${featureKey} is read-only`);
  }
}

/**
 * Read a robot, publish its states and fire the scene triggers the change
 * implies. `previous` is the last normalized status (undefined at startup: no
 * trigger on the first read, so a restart replays nothing).
 * Resolves the new normalized status.
 */
export async function poll(gladys, client, robot, previous) {
  const status = normalizeStatus(await client.getStatus(robot.id));
  const ids = gladys.externalIds(DEVICE_TYPE, robot.id);
  await gladys.publishChangedStates(
    [
      { device_feature_external_id: ids.feature(FEATURE.BATTERY), state: status.battery },
      { device_feature_external_id: ids.feature(FEATURE.STATE), state: status.state },
    ],
    { heartbeat: 30 * 60 * 1000 },
  );
  if (previous) {
    const data = { device: ids.device };
    if (WORKING.includes(previous.state) && status.state === ROBOT_STATE.DOCKED) {
      await gladys.publishSceneEvent(CLEANING_FINISHED_TRIGGER, data);
    }
    if (status.state === ROBOT_STATE.ERROR && previous.state !== ROBOT_STATE.ERROR) {
      await gladys.publishSceneEvent(ROBOT_ERROR_TRIGGER, { ...data, error: status.error });
    }
  }
  return status;
}
