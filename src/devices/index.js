// -----------------------------------------------------------------------------
// Fleet: the robots of the Narwal account, their last known status, and the
// operations shared by the manifest action, the scene actions and the widget.
// -----------------------------------------------------------------------------

import { createClient } from '../narwal/client.js';
import { isConfigured } from '../config.js';
import {
  buildDevice,
  deviceExternalId,
  poll,
  robotIdOf,
  setValue,
  FEATURE,
  SCENE_TRIGGER_KEYS,
} from './vacuum.js';

export { SCENE_TRIGGER_KEYS, FEATURE };

export function createFleet(gladys, { clientFactory = createClient } = {}) {
  let client = null;
  let robots = [];
  const statuses = new Map();

  function requireClient() {
    if (!client) {
      throw new Error('Narwal is not configured: fill in the account in the configuration.');
    }
    return client;
  }

  return {
    /** (Re)build the client from the config and fetch the robot list. */
    async connect(config) {
      statuses.clear();
      robots = [];
      client = isConfigured(config) ? clientFactory(config) : null;
      if (client) {
        robots = await client.testConnection();
      }
      return robots;
    },
    get configured() {
      return client !== null;
    },
    robots: () => robots,
    status: (robotId) => statuses.get(robotId),
    buildDiscoveredDevices: () => robots.map((robot) => buildDevice(gladys, robot)),
    robotByExternalId(externalId) {
      const id = robotIdOf(gladys, externalId);
      return robots.find((robot) => robot.id === id);
    },
    deviceExternalId: (robotId) => deviceExternalId(gladys, robotId),

    async onPoll(device) {
      const robot = this.robotByExternalId(device.external_id);
      if (!robot) {
        return;
      }
      statuses.set(robot.id, await poll(gladys, requireClient(), robot, statuses.get(robot.id)));
    },

    async onSetValue(feature, value) {
      const robotId = robotIdOf(gladys, feature.external_id);
      if (!robots.some((robot) => robot.id === robotId)) {
        throw new Error(`Unknown robot for ${feature.external_id}`);
      }
      await setValue(requireClient(), robotId, feature.external_id.split(':').pop(), value);
    },

    /** Send a command to the robot behind a device external_id; false if unknown. */
    async command(externalId, command) {
      const robot = this.robotByExternalId(externalId);
      if (!robot) {
        return false;
      }
      await requireClient().sendCommand(robot.id, command);
      return true;
    },
  };
}
