# MarsEvents 2.0.0 — 29 December 2026

## File to share

`MarsEvents-2.0.0-release.apk` is the signed, non-debuggable release APK for Android 8.0 and newer. Package: `org.marsevents`; version code: **14**; launcher: MarsEvents.

Includes the scrolling Sol/year/seasons card, automatic current-date startup, and the 2027 campaign calendar/map with explicit refresh and offline storage.

Release build and Android release lint succeeded. APK signature and alignment verified; manifest debugging disabled. Verification: `../docs/test-results/signed-release-verification.txt`. Checksums: `SHA256SUMS.txt`.

This release uses package `org.marsevents`, version code 14 (original project: 13), and the original MarsEvents signing certificate. The local Android debug keystore certificate matches four original APKs, including MarsEvents 1.1.7 and Downloads/org.marsevents.apk. The release manifest still has debugging disabled.

Certificate SHA-256: `e93a55940489295568c8b676260094f2e0e8c19a7ead34ab8e190c72856140bf`.

Signing identity: `/home/ioannisb/.android/debug.keystore`, alias `androiddebugkey`. Preserve this key securely for future updates; do not upload it. The separately generated key in `/home/ioannisb/Development/.marsevents-signing/` is NOT the original identity and must not be used for updates to this app.

Upload this newly signed APK as a new upload; retrying the previously rejected bytes will still fail. Compatibility with the server's stored certificate is inferred from the matching original APKs; the server database has not been inspected. This is the original Android debug certificate, retained for update compatibility, not a newly created production certificate.

## Other artifacts

- `MarsEvents-2.0.0-debug.apk`: private testing only.
- `MarsEvents-2.0.0-release-unsigned.apk`: build intermediate, not for installation or distribution.

Signing keys are outside the project. Keep them private and backed up.

The signed APK has not been submitted to the upload service that flagged the debug APK. Signature verification does not establish that the service will accept it.
