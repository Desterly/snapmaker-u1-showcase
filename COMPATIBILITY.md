# Compatibility and evidence

Adapter contract version: 1.0.0 (`compatibility.json`). Product version is independent.

The implementation targets official Ironoxx **2.4.1** and HA **2026.11+**. These are not broad claims that untested versions work. Exact local browser/provider test results are recorded in IMPLEMENTATION_STATUS.md. No real HA or physical printer is involved in local tests.

## Documented interfaces

- [HA custom cards and helpers](https://contributors.home-assistant.io/frontend/custom-ui/card/): setConfig, hass, sizing, preview, loadCardHelpers/createCardElement.
- [Editors and picker](https://contributors.home-assistant.io/frontend/custom-ui/card-editor/): custom editor and config-changed events.
- [Dashboard strategies](https://contributors.home-assistant.io/frontend/custom-ui/strategy/): generate, strategy registration, visual editor.
- [Plugin distribution](https://contributors.home-assistant.io/marketplace/guides/dashboard/): built JS resources, storage-mode resource ownership; YAML resources need manual registration.
- [HACS plugin requirements](https://hacs.xyz/docs/publish/plugin/).

Provider-specific, runtime-validated contracts: registry translation keys; machine/filament/statistics attributes; official card types and device/show options. They are exposed provider surfaces, not an independently stable SDK. HA registry WebSocket reads are isolated and may be permission/version sensitive.

Do not call private Ironoxx methods, import its source modules, inspect its shadow DOM, or read private global version flags. An unknown provider version gets an explicit warning. Official controls remain the only control path.

The latest release was checked at [Ironoxx 2.4.1](https://github.com/Ironoxx/ha-snapmaker-u1-card/releases/tag/v2.4.1). Upstream HACS metadata declares HA 2025.3 minimum; that does not establish Showcase's newer strategy/editor UI minimum.
