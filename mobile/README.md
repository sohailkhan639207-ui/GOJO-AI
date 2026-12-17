# GOJO AI Android app

A native Android WebView shell for the existing GOJO AI web application. It shares the deployed website, authentication and backend; it does not duplicate agent logic or claim offline access to private data.

## Build a debug APK

Requirements: JDK 17, Android SDK platform 35 and Gradle 8.9.

```sh
cd mobile
gradle assembleDebug
```

Optional: compile the deployed GOJO HTTPS URL into the app:

```sh
gradle assembleDebug -PGOJO_WEB_URL=https://YOUR-DEPLOYED-GOJO-DOMAIN
```

If no URL is compiled in, the app asks for the HTTPS website address on first launch and stores it on the device. APK output: `app/build/outputs/apk/debug/app-debug.apk`.

## Security notes

- HTTPS only; cleartext traffic and mixed content are disabled.
- Invalid TLS certificates are rejected.
- JavaScript is enabled for the existing web app, but local file/content access is disabled.
- No microphone permission, background recording, API-key storage or direct social publishing is added by this wrapper.
- Authentication, approvals and backend requests remain subject to the existing GOJO web app controls.

## PWA

The root web project already includes its web manifest, service worker registration and Android install prompt. Deploy over HTTPS, then install from Chrome's menu. Private data and live actions still require network access.
