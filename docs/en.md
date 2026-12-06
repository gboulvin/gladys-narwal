# Narwal

Control your Narwal robot vacuums and mops from Gladys, through the Narwal cloud.

## Installation

In Gladys, open **Integrations**, then the external integrations store, search for **Narwal** and click **Install**.

## Configuration

Fill in the email and password of your Narwal app account and the HTTPS address of the Narwal cloud API, then use **Test the connection**. The robots of the account are published as devices: add them from the discovery tab.

## Devices

Each robot has four features: battery (%), state (idle, cleaning, paused, returning, docked, error), cleaning (1 start / 0 pause) and return to dock. Robots are refreshed every minute.

## Scenes and dashboards

Triggers: **Cleaning finished** and **Robot error** (with the error text). Actions: **Start cleaning**, **Return to dock**, **Locate the robot**, each returning `done`. Widget **Narwal robot**: live battery, state and Start / Dock / Locate buttons for the robot chosen in its settings.

## Limits

Only the cloud is used: Narwal publishes no public API, and local control is not implemented. The cloud address is therefore a setting, and the exchanged payloads must be checked against the real service. The integration works worldwide.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-narwal/issues).
