# MarsEvents 2.0.0 — 29 December 2026

## File to share

`MarsEvents-2.0.0-release.apk` is the signed, non-debuggable release APK for Android 8.0 and newer. Package: `org.marsevents.v2`; launcher: MarsEvents.

Includes the scrolling Sol/year/seasons card, automatic current-date startup, and the 2027 campaign calendar/map with explicit refresh and offline storage.

Release build and Android release lint succeeded. APK signature and alignment verified; manifest debugging disabled. Verification: `../docs/test-results/signed-release-verification.txt`. Checksums: `SHA256SUMS.txt`.

This release uses a new private release certificate. It cannot update the debug-signed test build in place. Removing that test build can erase its saved settings and forecasts; preserve anything needed before switching. Future releases must use this same release key and a higher version code.

## Other artifacts

- `MarsEvents-2.0.0-debug.apk`: private testing only.
- `MarsEvents-2.0.0-release-unsigned.apk`: build intermediate, not for installation or distribution.

Signing keys and passwords are stored outside this project and must never be uploaded to GitHub. Keep a secure backup for future app updates.

The signed APK has not been submitted to the upload service that flagged the debug APK. Signature verification does not establish that the service will accept it.
