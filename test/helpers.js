import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { createFleet } from '../src/devices/index.js';
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({
  email: 'me@example.com',
  password: 'secret',
  api_url: 'https://narwal.test/',
});

// Fake Narwal cloud: the statuses can be changed between two polls.
export function fakeCloud(robots = [{ id: 'R1', name: 'Freo' }]) {
  const cloud = {
    status: { state: 'docked', battery: 80 },
    commands: [],
    client: {
      testConnection: async () => robots,
      listRobots: async () => robots,
      getStatus: async () => cloud.status,
      sendCommand: async (id, command) => cloud.commands.push([id, command]),
    },
  };
  return cloud;
}

export async function setup(cloud = fakeCloud()) {
  const gladys = createFakeGladys();
  const fleet = createFleet(gladys, { clientFactory: () => cloud.client });
  await fleet.connect(config);
  return { gladys, fleet, cloud, device: fleet.buildDiscoveredDevices()[0] };
}
