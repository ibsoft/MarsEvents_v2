# 2027 Mars campaign — local calendar and solar-wind map

The first page restores the original campaign panel and its source calendar, solar-wind map, daily selection and observing-night links. The original source HTML is unchanged. The campaign opens expanded and retains original responsive layout, legends, attribution and scientific caveats.

## Data and network contract

The source tool uses `GET https://snowy-limit-3c3cphemu-obs.xavier-meex.workers.dev/comea`, a public aggregation endpoint for COMEA (Grenoble), mars.comea.space. It supplies `ok`, source timestamp `t`, daily alert fields `l/p/c`, and map geometry: `n_theta`, `r_min`, `r_max`, per-day `cells`, Earth/Mars polar positions and CME arcs. These are campaign hypotheses/forecast indications, not a confirmed aurora detection forecast.

Only the explicit Refresh campaign button enables one native request. No observing coordinates or user identifiers are sent. The native host requests the fixed HTTPS URL with redirects disabled, 10-second connection / 15-second read timeout and a 1 MiB response cap. The local `/campaign` response avoids the upstream endpoint's browser-origin CORS restriction; the WebView does not gain general external network access. The source's automatic polling is replaced by a no-op; ntfy and observer-publication requests remain blocked.

The full calendar and all map days are validated before an atomic localStorage write under `marsCampaignV1`. A missing/invalid day, invalid map geometry or invalid alert level rejects the new response. On failure, the last good bulletin remains. The page shows source update time, local save time and coverage; data older than 24 hours or not covering today is labelled old. Cache persists across restarts without internet. No bulletin is fabricated or bundled as a current forecast.

## Discovery and checks

Orbit public search did not return this campaign endpoint; unrelated Earth solar-wind providers were not substituted. The original tool's exact endpoint and a recorded live response establish the integration contract. Postman `status` is unavailable in the installed CLI, so authenticated workspace/owner discovery was skipped. No service endpoint was modified, no resources were published, and no credentials were created.

`bash postman/campaign/check.sh` repeats three live assertions: HTTP success, timestamp/nonempty calendar, and corresponding map geometry for every day. The 29 December 2026 run passed all three. The recorded provider response is in docs/test-results/campaign/ and is test evidence only, not an app asset. A local validation check accepted that response and rejected seven malformed variants. Device tests exercise the real app and actual offline networking; no claim is made of a Postman simulation run.

Final verification: debug and unsigned release assemblies plus lint passed in 2m23s. Dedicated emulator passed a live 28-day refresh, day/map selection, observing-night link, offline process restart and failed-offline-refresh cache retention, with no JavaScript errors. Xiaomi installation succeeded; explicit refresh saved all 28 days and rendered a 1059-pixel canvas with no JavaScript errors. Genuine phone screenshots are screenshot/10-campaign-calendar.png and screenshot/11-campaign-solar-wind-map.png. Only the emulator's networking was disabled for the offline test; phone networking was left unchanged.
