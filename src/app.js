// -----------------------------------------------------------------------------
// SDK wiring of the Narwal integration: every handler, registered BEFORE
// connect(). Kept apart from index.js so the tests can run it against the
// SDK's fake Gladys.
// -----------------------------------------------------------------------------

import { logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './config.js';
import { createFleet } from './devices/index.js';
import { msg } from './i18n.js';
import { SCENE_ACTIONS } from './scenes.js';
import { WIDGETS, refreshWidgets } from './widgets.js';

/**
 * @param {import('@gladysassistant/integration-sdk').GladysIntegration} gladys
 */
export function registerHandlers(gladys) {
  const fleet = createFleet(gladys);
  let config = normalizeConfig();

  // (Re)connect to the Narwal cloud with the current config, publish the robots
  // and report the application-level status shown in the Configuration screen.
  async function sync() {
    try {
      await fleet.connect(config);
      await gladys.publishDiscoveredDevices(fleet.buildDiscoveredDevices());
      refreshWidgets(gladys);
      if (fleet.configured) {
        await gladys.setConnectionStatus(true);
      } else {
        await gladys.setConnectionStatus(
          false,
          msg(
            'Enter your Narwal account and the API address.',
            'Renseignez votre compte Narwal et l’adresse de l’API.',
            'Gib dein Narwal-Konto und die API-Adresse ein.',
            'Introduce tu cuenta Narwal y la dirección de la API.',
          ),
        );
      }
    } catch (err) {
      // Never log the config: it holds the password.
      logger.error(`Narwal connection failed: ${err.message}`);
      await gladys
        .setConnectionStatus(
          false,
          msg(
            'Could not reach Narwal, check the account and the logs.',
            'Narwal est injoignable, vérifiez le compte et les logs.',
            'Narwal nicht erreichbar, prüfe Konto und Logs.',
            'No se pudo contactar con Narwal, revisa la cuenta y los logs.',
          ),
        )
        .catch(() => {});
    }
  }

  gladys.onScanRequest(async () => {
    await gladys.publishDiscoveredDevices(fleet.buildDiscoveredDevices());
  });

  gladys.onSetValue(async (device, feature, value) => {
    logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
    await fleet.onSetValue(feature, value);
  });

  gladys.onPoll(async (device) => {
    await fleet.onPoll(device);
    refreshWidgets(gladys);
  });

  // Manifest action: the "Test the connection" button of the Configuration screen.
  gladys.onAction('test_connection', async () => {
    const robots = await fleet.connect(config);
    return msg(
      `Connected: ${robots.length} robot(s) found.`,
      `Connecté : ${robots.length} robot(s) trouvé(s).`,
      `Verbunden: ${robots.length} Roboter gefunden.`,
      `Conectado: ${robots.length} robot(s) encontrado(s).`,
    );
  });

  for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
    gladys.onSceneAction(key, (fields) => handler(fleet, { fields }));
  }

  for (const [key, widget] of Object.entries(WIDGETS)) {
    gladys.onWidgetGet(key, (request) => widget.get(gladys, { ...request, fleet }));
    gladys.onWidgetAction(key, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, fleet }),
    );
  }

  gladys.onConfigUpdated(async (newConfig) => {
    logger.info('onConfigUpdated -> new configuration received');
    config = normalizeConfig(newConfig);
    await sync();
  });

  // Nobody awaits this listener: an error escaping it would stop the container.
  // When Gladys refuses the read, the SDK still holds the configuration it read
  // just before emitting 'connected'.
  const onConnected = async () => {
    config = normalizeConfig(await gladys.getConfig().catch(() => gladys.config));
    await sync();
  };
  gladys.on('connected', () =>
    onConnected().catch((err) => logger.error(`Start failed: ${err.message}`)),
  );

  gladys.handleShutdown((signal) => logger.info(`Received ${signal} -> graceful shutdown`));
}
