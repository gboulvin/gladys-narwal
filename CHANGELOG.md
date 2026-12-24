# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- An error of Gladys right after the connection (restart, too many requests) no longer stops the integration.

## [1.1.0] - 2026-12-06

### Added

- Narwal cloud client (sign-in, robot list, status, commands), one Gladys device per robot with battery, state, cleaning and return-to-dock features.
- Scene triggers `cleaning_finished` and `robot_error`, scene actions `start_cleaning`, `return_to_dock` and `locate_robot`, and the `robot` dashboard widget.
- "Test the connection" configuration action.
- Descriptions and texts in English, French, German and Spanish, documentation in the four languages, new cover image.

### Changed

- The Narwal cloud API is not public: the endpoints the client expects are documented in `src/narwal/client.js` and the API address is a setting.
- SDK `@gladysassistant/integration-sdk` checked: 0.16.1 is already the latest release.

### Removed

- The template demo devices, the Open-Meteo weather example and their tests, manifest entries and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-narwal/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-narwal/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-narwal/releases/tag/v1.1.0
