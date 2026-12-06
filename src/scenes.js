// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`). Each handler receives the RESOLVED
// fields and returns the declared outputs. Throwing fails this action only.
// The scene triggers are fired by the poll (src/devices/vacuum.js).
// -----------------------------------------------------------------------------

export const SCENE_ACTIONS = {
  start_cleaning: (fleet, { fields }) => run(fleet, fields.device, 'start'),
  return_to_dock: (fleet, { fields }) => run(fleet, fields.device, 'dock'),
  locate_robot: (fleet, { fields }) => run(fleet, fields.device, 'locate'),
};

// A scene action is never a condition: an unknown robot is reported through
// the output, the scene author decides what to do with it.
async function run(fleet, externalId, command) {
  return { done: await fleet.command(externalId, command) };
}
