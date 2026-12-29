# MarsEvents offline v2 integration — 29 December 2026

Owner requested the JupiterEvents offline architecture for Mars, emulator verification followed by Xiaomi installation, with launcher name MarsEvents. Separate applicationId org.marsevents.v2 preserves the old installed application's data. The local project folder remains MarsEvents_v2.

Native Compose hosts a local HTTPS WebView origin (`marseventsv2.local`) serving the bundled original Mars tool. All external WebView requests are blocked except Open-Meteo forecast GETs during a one-minute window opened by an explicit forecast refresh. No tracking/location publication. Original source HTML and scientific algorithms remain intact; app navigation, export bridge, language injection and forecast dashboard are app-owned additions. Existing reference permission is documented in REUSE-PERMISSION.md.

The native scientific atlas remains available in the main Atlas tab. The former native application is retained as LegacyActivity for existing regression tests, without a second launcher. Original site controls remain authoritative for the local tool and forecast cache.

## Validation

Build: `:core:test :app:assembleDebug :app:assembleDebugAndroidTest :app:assembleRelease :app:lintDebug` passed in 6m 31s. Core suite: 74 tests, zero failures/errors, four optional skips. Release APK is unsigned and non-debuggable. Emulator and Xiaomi results are recorded below after execution.

Initial offline emulator regression reached playback, magnetic map, Events, Weather charts, Settings site persistence and native Atlas, then exposed hidden-canvas negative-radius errors. The local adapter now skips Mars globe/phase/timeline draws while detached or zero-width; the regression is rerun before delivery. Initial cold startup during concurrent compilation also showed an ANR; final verification uses serial builds and checks startup again.

Final dedicated emulator: API 35, fresh MarsEventsV2Test AVD, hardware GLES with Vulkan disabled. `OfflineV2Test.offlineMarsNavigationPlaybackAndWeather` passed in 28.341 s with Wi-Fi/mobile data disabled. Checks cover local origin, Mars texture/geometry, advancing playback, magnetic map, Events isolation/calendar/list, no-cache Weather state, five synthetic hourly charts and hourly rows, original Settings location persistence, native Atlas and zero JavaScript errors after returning to Tonight. Synthetic data was confined to the emulator.

Locale switching on the emulator passed for el/fr/es/en, with correct native application locales, local Mars headers, complete document and no JavaScript errors. Detailed results: `test-results/languages-2.0.0.json`. Earlier software-rendering runs ended in emulator-host segmentation faults; these are not counted as passing app tests.

Xiaomi verification: installed debug APK 2.0.0 (org.marsevents.v2) after the emulator pass, preserving the old MarsEvents package. Native Tonight/Events/Weather/Settings/Atlas navigation and advancing Mars playback passed. The local page returned 1,848 generated seasonal events and zero JavaScript errors. All five forecast explorer charts rendered existing phone-cache data (44, 66, 44, 22 and 22 plotted values); no synthetic data was injected on the phone. A first automated screenshot attempt was interrupted by a changed view; a clean repeat passed. Ten actual-phone screenshots are in screenshot/. The installed APK SHA-256 matches release/MarsEvents-2.0.0-debug.apk. Detailed evidence is in test-results/xiaomi-2.0.0.json and installed-apk-2.0.0.json.

Fresh forecast service responses were not independently API-tested in this task. Source plots retain their compact mobile layout and original full-screen expansion controls. Live campaign/map services are unavailable in the offline host. No GitHub publication or release signing was performed.

## First-page Mars-now card — 29 December 2026

Added a compact native card above Tonight with current one-based sol-of-year, Martian year and separate northern/southern seasons. Reuses MarsCalendar.yearDate (published year-start table) and MarsCalendar.at/hemisphereSeason (Mars24 seasonal approximation). Values refresh every ten seconds while the app is started, independently of the animation's selected date. All four locales and night palette are supported. Sol 1 is explicitly defined as beginning at northern spring equinox; this is not a rover mission sol or continuous Mars Sol Date.

The four existing MarsCalendarDisplayTest cases passed, covering published year starts, sol advancement, seasonal quadrants/opposite hemispheres and the NASA worked example. The initial date card compiled and passed lint; emulator and Xiaomi UI dumps showed Sol 88 / year 39. Final season-row build and device checks are recorded alongside this report.

Startup date correction: after the original player initializes, the app selects today's calendar date using the configured display time zone and aligns the Events range to the same date. This intentionally replaces the source's previous-night selection and saved old range on startup. Manual selections remain available during the session. No Earth-date row was added to the Mars card.

Final build: debug/release assemblies and lint passed (2m21s). Emulator verified Sol 88, year 39, North Spring / South Autumn. Startup regression selected yesterday manually, restarted the app, and verified both mnDate and calendar start returned to 2026-12-29 with zero JavaScript errors. Xiaomi update succeeded and returned the same dates with zero errors; the native card displayed all four values. Updated screenshot/01-tonight.png, release APKs and checksums.

## Campaign update — 29 December 2026

The earlier campaign-unavailable limitation is superseded: first-page calendar, map and guidance are restored, with explicit refresh and validated persistent offline storage. See CAMPAIGN-OFFLINE.md and test-results/campaign/ for endpoint, provenance, network policy and test evidence. The native host now also permits one fixed COMEA request through the local /campaign route after an explicit refresh.

## Scrolling Mars date card

The card now lives inside the original mnPanel and scrolls with the first page. The fixed Compose card was removed. Its read-only martianDate bridge returns the same native MarsCalendar results; the local card retains EN/EL/FR/ES labels, hemisphere seasons and ten-second updates. Updating text does not recreate the card or scroll the document.

Scrolling-card verification: debug/release builds and lint passed in 2m03s. Emulator and Xiaomi both showed Sol 88 / year 39 and correct seasons, moved the card 1000 CSS pixels with the document, and retained scroll position after the next ten-second update, with zero JavaScript errors. The update is installed on Xiaomi; screenshot/01-tonight.png and release APKs were refreshed.
