# Narwal

Steuere deine Narwal Saug- und Wischroboter über die Narwal-Cloud direkt in Gladys.

## Installation

Öffne in Gladys **Integrationen** und den Store für externe Integrationen, suche **Narwal** und klicke auf **Installieren**.

## Konfiguration

Gib E-Mail und Passwort deines Narwal-App-Kontos sowie die HTTPS-Adresse der Narwal-Cloud-API ein und nutze dann **Verbindung testen**. Die Roboter des Kontos werden als Geräte veröffentlicht: Füge sie im Tab „Erkennung“ hinzu.

## Geräte

Jeder Roboter hat vier Funktionen: Akku (%), Status (bereit, reinigt, pausiert, fährt zur Station, in der Station, Fehler), Reinigung (1 Start / 0 Pause) und Rückkehr zur Station. Die Roboter werden jede Minute aktualisiert.

## Szenen und Dashboards

Auslöser: **Reinigung beendet** und **Roboterfehler** (mit Fehlertext). Aktionen: **Reinigung starten**, **Zur Station zurückkehren**, **Roboter orten**, jeweils mit der Ausgabe `done`. Widget **Narwal-Roboter**: Akku live, Status und Schaltflächen Start / Station / Orten für den in den Einstellungen gewählten Roboter.

## Grenzen

Es wird nur die Cloud genutzt: Narwal veröffentlicht keine öffentliche API, lokale Steuerung ist nicht umgesetzt. Die Cloud-Adresse ist daher eine Einstellung, und der Datenaustausch muss am echten Dienst geprüft werden. Die Integration funktioniert weltweit.

## Hilfe

Fragen oder Probleme? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-narwal/issues).
