import { msg } from '../i18n.js';

// Robot states, as published in the `state` feature (integer enum). The values
// are part of what users store in scenes: never renumber them.
export const ROBOT_STATE = {
  IDLE: 0,
  CLEANING: 1,
  PAUSED: 2,
  RETURNING: 3,
  DOCKED: 4,
  ERROR: 5,
};

export const STATE_LABELS = {
  [ROBOT_STATE.IDLE]: msg('Idle', 'En attente', 'Bereit', 'En espera'),
  [ROBOT_STATE.CLEANING]: msg('Cleaning', 'Nettoyage', 'Reinigt', 'Limpiando'),
  [ROBOT_STATE.PAUSED]: msg('Paused', 'En pause', 'Pausiert', 'En pausa'),
  [ROBOT_STATE.RETURNING]: msg(
    'Returning to dock',
    'Retour à la base',
    'Fährt zur Station',
    'Volviendo a la base',
  ),
  [ROBOT_STATE.DOCKED]: msg('Docked', 'Sur la base', 'In der Station', 'En la base'),
  [ROBOT_STATE.ERROR]: msg('Error', 'Erreur', 'Fehler', 'Error'),
};

const BY_NAME = {
  idle: ROBOT_STATE.IDLE,
  standby: ROBOT_STATE.IDLE,
  cleaning: ROBOT_STATE.CLEANING,
  working: ROBOT_STATE.CLEANING,
  paused: ROBOT_STATE.PAUSED,
  returning: ROBOT_STATE.RETURNING,
  docked: ROBOT_STATE.DOCKED,
  charging: ROBOT_STATE.DOCKED,
  error: ROBOT_STATE.ERROR,
};

/**
 * Turn a raw cloud status into the shape the integration works with.
 * Unknown states fall back to IDLE rather than crashing a poll.
 */
export function normalizeStatus(raw = {}) {
  const state = BY_NAME[String(raw.state ?? '').toLowerCase()] ?? ROBOT_STATE.IDLE;
  const battery = Math.min(100, Math.max(0, Math.round(Number(raw.battery) || 0)));
  return { state, battery, error: state === ROBOT_STATE.ERROR ? String(raw.error ?? '') : '' };
}
