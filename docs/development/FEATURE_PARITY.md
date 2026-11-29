# Feature ledger — alpha.4

| Capability | Implemented / evidence / limitation |
|---|---|
| Studio/Cutaway visual identity | Original Reaper Studio image referenced externally with live tint/labels and an original vector fallback; attributed Reaper Cutaway. Raster bytes excluded from release |
| Spool colors, material, temperature, filament-in-head | Live normalized role/device model; unknown values stay unknown; retained spool metadata labeled offline |
| Physical mounted tool vs firmware selection | Exactly one `head_states: active` determines mount; separate selected indicator; conflicting mounts become unknown |
| XYZ, configurable ranges, speed, flow | Live cards; ranges only affect display; renamed entities and multi-printer tests |
| Odometer | Explicit hour units; completed vs total attempts; invalid counters suppressed; hide/re-enable regression tested |
| Controls and filament popups | Configurable native modal with official sections; live forwarding, device scope, delayed resource/retry, Escape/close/reopen/reconnect tests |
| Full / Minimal / Maintenance | Native strategy/editor, compact full-width workspace with three desktop columns, dark/orange styling, native-sections alternative; actual HA creation UI remains to validate |
| User customization | Managed layout/style/image options plus tested native-sections editable JSON export; importing into native HA raw editor remains live validation |
| Current upstream controls and new features | Dedicated official sections plus complete official-card view; no copied v2.0 core |
| Workspace Safety | Official warning/stop/confirmation composed separately beside filaments; camera duplicate hidden through public options; responsive rail retains motion controls; minimal/custom-panel layouts retain Safety |
| Camera | MJPEG/still default; opt-in native WebRTC in a dedicated browser-owned camera realm. HA-stream and full/mixed-section WebRTC remain disabled; physical-printer validation pending |
| Themes / responsive sizing | Follow HA or choose light/dark; Chromium at 360/768/1440px; no card-mod; native HA sections/app webview pending |
| Diagnostics | Missing integration/printer/selection, disabled/missing roles, changed payload/version, identity mismatch, offline, frontend/helper errors |
| Distribution | Independent version, stable tags, HACS metadata, standalone JS, deterministic ZIP/checksums/licenses; actual HACS install pending unpublished remote |
| Upstream maintenance | Pinned actual-provider browser tests; weekly/manual read-only candidate workflow, source fingerprints and actionable review gate; not yet run on GitHub |
| Cooling blueprint | Evaluated and deferred: not needed for a usable core; automation requires separate lifecycle/firmware/safety validation. No automation installed |
| One-hour history | Deferred: dedicated bounded recorder-query/history UX needs design and real HA validation. Official charts/history remain accessible, with no claim of exact one-hour equivalence |
| Extra motion presets | Deferred: no raw sequences; retain official motion controls and safety paths. Add presets only through a supported upstream capability |
| Additional dashboard customization | Basic panel/style/popup choices and editable export implemented; per-panel sizing/reordering is available after user-owned conversion, richer managed layout controls deferred |
| Extra visualizations / photo assets | Optional future work; no uncertain asset redistribution |
| Companion integration | Unnecessary for core; not introduced |
| Old aliases, installation scripts, dashboard scraping | Deliberately omitted; original repositories and dashboards unchanged |

Original symptom coverage: local tests show Tools & material updates from HA state, resolves renamed entities and distinguishes mounted/selected tools. Clicking the printer loads actual current official controls without a dashboard lookup. Those source/browser results resolve the old failure paths; the user's installed system has not been changed or retested.

Alpha.2 adds a read-only job summary with model preview, progress, layers, elapsed/remaining/finish time; official job controls remain available in its modal. Image loading and phone/tablet/desktop layouts are browser-tested. This changes presentation, not printer controls or safety behavior.
