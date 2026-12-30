# MarsEvents — offline edition 2.0.0

Android Mars observing app, using the same local-tool architecture as JupiterEvents. Project folder: `MarsEvents_v2`; launcher name: **MarsEvents**. The public release package is `org.marsevents` (version code 14). The private test package is `org.marsevents.v2`, so it installs alongside the original MarsEvents without overwriting its data.

## Included

- Bundled Planetary Events Mars interface: textured globe, realistic/magnetic maps, central meridian, apparent diameter, phase/terminator, Phobos/Deimos diagram, altitude/conditions chart, feature timeline, sliders, play/stop, date selection and fullscreen animations.
- Tonight, Events (original calendar and list), Weather, native Atlas and Settings. Original observing location and event filters live in Settings. Conditions tonight is last on the first page. No remote website loads.
- Weather retains the original interface plus daily/hourly chart dashboard. A fresh forecast requires explicit Refresh; stored site-specific data works offline. A fresh install has no forecast until a refresh succeeds.
- Original native Mars atlas: scientific chapters, seasons, polar regions, moons, landing missions, landforms, environment, images and downloads.
- English, Greek, French and Spanish. Greek translations are supplied locally, including condensed scientific help; source proper names and established notation are retained.
- Animated Mars splash and framed mission images, night vision, offline toast and optional €4 PayPal support.

## Scientific coverage

The bundled source supplies the **2026–2027 event season**, with 272 days beginning 1 October 2026 at 12:00 UTC. These are Mars feature-meridian passages, geometric observing windows and key seasonal dates, not Jupiter-style mutual events. Outside that season, the source provides Mars appearance using long tables (2015-12-31 through 2036-01-04); this does not extend the seasonal event list or independently validate its accuracy. Phobos/Deimos coverage and numerical limits remain those of the source.

The first page includes the original 2027 COMEA campaign calendar and solar-wind map. Refresh campaign downloads and saves a validated bulletin, including all map data, for offline reopening. The source update time, saved time and date range remain visible; old bulletins are labelled. Failed refreshes keep the last good bulletin. No automatic campaign polling or ntfy alerts. External links open only on a deliberate tap. Aurora-zone geometry and campaign hypotheses are not an aurora-detection forecast. Weather is an observing-site forecast, not measured seeing.

## Build

JDK 17, Android SDK 37.2, Gradle 9.6. Set untracked `local.properties` to your SDK path.

```sh
./gradlew --offline :core:test :app:assembleDebug :app:assembleDebugAndroidTest :app:lintDebug
```

Run `OfflineV2Test` on a dedicated emulator only. It uses synthetic weather and a test site; never run it on a real phone. Native legacy tests target `LegacyActivity`, preserving the original application's regression workflows.

The original HTML is bundled byte-for-byte; changes live in the host and adapter. Source URL, checksum and coverage are recorded in `docs/local-tool-provenance.json`. Existing source/asset licences and `docs/REUSE-PERMISSION.md` remain applicable. This delivery does not grant new public redistribution rights. No release signing key or publication is included.


## myPlayStore updates — 2026-12-30
Automatic daily update checks and a manual Settings action are integrated. See `docs/APP-UPDATES.md` for network/privacy behavior, notification permissions, API contract and rollout. Core features remain offline. Validation is recorded separately in `docs/UPDATER-VERIFICATION.md`.
