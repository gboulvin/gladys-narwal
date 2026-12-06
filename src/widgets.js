// -----------------------------------------------------------------------------
// Dashboard widget: one robot at a glance (battery live, state, shortcuts).
// -----------------------------------------------------------------------------

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { msg } from './i18n.js';
import { ROBOT_STATE, STATE_LABELS } from './narwal/status.js';
import { FEATURE } from './devices/vacuum.js';

export const ROBOT_WIDGET = 'robot';

const ACTIONS = { START: 'start', DOCK: 'dock', LOCATE: 'locate' };

const STATE_COLORS = {
  [ROBOT_STATE.IDLE]: WIDGET_COLORS.NEUTRAL,
  [ROBOT_STATE.CLEANING]: WIDGET_COLORS.INFO,
  [ROBOT_STATE.PAUSED]: WIDGET_COLORS.WARNING,
  [ROBOT_STATE.RETURNING]: WIDGET_COLORS.INFO,
  [ROBOT_STATE.DOCKED]: WIDGET_COLORS.SUCCESS,
  [ROBOT_STATE.ERROR]: WIDGET_COLORS.DANGER,
};

export const WIDGETS = {
  [ROBOT_WIDGET]: {
    // `settings.vacuum` is the external_id of the chosen robot.
    async get(gladys, { settings, fleet }) {
      const robot = fleet.robotByExternalId(settings.vacuum ?? '');
      if (!robot) {
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'text',
              text: msg(
                'Pick a robot in the widget settings.',
                'Choisissez un robot dans les réglages du widget.',
                'Wähle einen Roboter in den Widget-Einstellungen.',
                'Elige un robot en los ajustes del widget.',
              ),
            },
          ],
        };
      }
      const status = fleet.status(robot.id);
      const ids = gladys.externalIds('vacuum', robot.id);
      const state = status?.state ?? ROBOT_STATE.IDLE;
      return {
        ttl_seconds: 60,
        components: [
          // Live tile: follows the published states, no TTL involved.
          {
            type: 'value',
            label: msg('Battery', 'Batterie', 'Akku', 'Batería'),
            icon: 'battery',
            device_feature: ids.feature(FEATURE.BATTERY),
          },
          {
            type: 'status',
            items: [
              {
                label: robot.name.slice(0, 40),
                icon: 'wind',
                value: status
                  ? STATE_LABELS[state]
                  : msg('Unknown', 'Inconnu', 'Unbekannt', 'Desconocido'),
                color: status ? STATE_COLORS[state] : WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: msg('Start', 'Démarrer', 'Starten', 'Iniciar'),
            icon: 'play',
            style: 'primary',
            action: { key: ACTIONS.START, params: {} },
          },
          {
            type: 'button',
            label: msg('Dock', 'Base', 'Station', 'Base'),
            icon: 'home',
            style: 'secondary',
            action: { key: ACTIONS.DOCK, params: {} },
          },
          {
            type: 'button',
            label: msg('Locate', 'Localiser', 'Orten', 'Localizar'),
            icon: 'map-pin',
            style: 'secondary',
            action: { key: ACTIONS.LOCATE, params: {} },
          },
        ],
      };
    },

    async action(gladys, { actionKey, settings, fleet }) {
      const command = {
        [ACTIONS.START]: 'start',
        [ACTIONS.DOCK]: 'dock',
        [ACTIONS.LOCATE]: 'locate',
      }[actionKey];
      if (!command) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      if (!(await fleet.command(settings.vacuum ?? '', command))) {
        throw new Error('Unknown robot');
      }
      return msg('Command sent', 'Commande envoyée', 'Befehl gesendet', 'Comando enviado');
    },
  },
};

/** Ask the core to re-pull every widget now (rate-limited core-side). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
