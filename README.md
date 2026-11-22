# vending-xp — kiosk app

Android kiosk app for a wall-mounted vending machine (7" touchscreen, Android 7, 10 spring coils) driven by the **XP serial controller**. Customers tap a product on a grid that mirrors the machine's shelves, pay with a Kaspi QR code, and the app runs the slot's motor over the serial port. The UI is in Kazakh (default) and Russian.

Built with Expo SDK 54 / React Native 0.81 (New Architecture), expo-router, TanStack Query and Sentry.

The backend (machine API, Kaspi payment webhook, SSE, admin panel) lives in the sibling repo **[vending-admin-xp](https://github.com/rakhman-ibrayev/vending-admin-xp)**. The kiosk can't do anything useful without it.

> Status: pre-launch. Nothing is deployed yet; development runs against a local backend (see vending-admin-xp's README).

## How it works

1. **Identity.** On start the app reads the Android ID (`expo-application`) and sends it as the `x-serial-number` header on every API call. If the backend doesn't know that ID, the app shows a registration QR code that opens the admin panel with the ID pre-filled.
2. **Serial.** The app opens the controller's serial port on start (`/dev/ttyS1`, 115200 8N1) and keeps it open while the app is running.
3. **Ordering.** The customer taps a product and then Pay. The app creates an order (`POST /vending-machines/orders`) and shows the order's Kaspi QR.
4. **Payment.** Kaspi notifies the backend, which marks the order `paid`. The app polls the order and, once it is paid, sends the motor command.
5. **Vend result.** The controller replies `0x11` (success) or `0x10` (motor failure). On failure or timeout (8 s), the app calls `PATCH /orders/:id/failed`.
6. **Push events.** An SSE connection receives `restock` and `update` events from the admin panel.

## Requirements

- Node 20+ and npm
- For building the APK locally: JDK 17, Android SDK (platform 36, build-tools 36) and NDK 27.1.12297006, with `ANDROID_HOME` set
- A running [vending-admin-xp](https://github.com/rakhman-ibrayev/vending-admin-xp) backend reachable from the device

## Setup

```bash
npm ci
cp .env.example .env   # then fill in the values below
```

| Variable | Description |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | Backend API base URL, including `/api`, e.g. `http://192.168.0.10:3000/api` |
| `EXPO_PUBLIC_ADMIN_APP_URL` | Admin panel URL that the registration QR code points to, e.g. `http://192.168.0.10:3000` |
| `EXPO_PUBLIC_TECHNICIAN_CODE` | Fallback code for leaving the kiosk via the exit modal, opened by tapping the clock in the top bar 3 times in a row (the machine's `technician_password` also works). After the code, the modal offers the motor test or exiting the app |
| `EXPO_PUBLIC_USE_MOCK_SERIAL` | `true` to use the simulated controller instead of the real port |
| `EXPO_PUBLIC_MOCK_SERIAL_SCENARIO` | Mock only: `success` (default), `error`, `timeout` or `random` |
| `EXPO_PUBLIC_XP_FRAME_MODE` | Frame encoding: `spec` (default), `literal` or `plain`; see [Serial protocol](#serial-protocol) |
| `EXPO_PUBLIC_SENTRY_DSN` | Sentry DSN (optional in development) |
| `SENTRY_AUTH_TOKEN` | Only needed for source-map upload in release builds |
| `EAS_PROJECT_ID` | EAS project ID for cloud builds and OTA updates; OTA updates are disabled when empty |

`EXPO_PUBLIC_*` values are inlined by Metro when it bundles the app. After changing `.env`, restart Metro with `--clear`.

## Running on the machine (development build)

The development build is a dev-client "shell" APK. Your JavaScript is loaded live from Metro on your computer, so code changes show up on the machine immediately. You only need to rebuild the APK when native code changes: new native dependencies, `app.config.ts` or `plugins/`.

1. **Build the APK** (the native project is generated; `android/` is ignored by git):

   ```bash
   npx expo prebuild --platform android --no-install
   cd android && ./gradlew assembleDebug -PreactNativeArchitectures=armeabi-v7a,arm64-v8a
   ```

   The output is `android/app/build/outputs/apk/debug/app-debug.apk`.

2. **Install it on the machine.** Upload the APK to Google Drive (Gmail blocks `.apk` attachments), open it on the machine, and allow **Settings → Security → Unknown sources** (Android 7). If the install fails with "App not installed", uninstall any existing app with the package `com.vendingxp.kiosk` first. Builds from before the rename used `com.pharmexpress.vending`; that app installs side by side, so uninstall it by hand. If the board has ADB enabled, `adb install -r app-debug.apk` also works.

3. **Start Metro** with the machine on the same Wi-Fi as your computer:

   ```bash
   npx expo start --dev-client
   ```

   Open the app on the machine. Pick your computer under "Development servers", or enter `http://<your-computer-ip>:8081` manually. If it can't connect, allow incoming connections for Node in the macOS firewall.

In development builds, every logger call is also printed to the console, so serial TX/RX hex and vend results show up in the Metro terminal even without a Sentry DSN.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm start` | Start Metro |
| `npm test` | Unit tests for the serial codec (`node:test` via `tsx`) |
| `npx tsc --noEmit` | Type check |
| `npm run lint` | ESLint (`expo lint`) |
| `npm run build:dev` / `build:preview` / `build:prod` | EAS cloud builds |
| `npm run update:*` | EAS Update (OTA) publishes |

EAS builds and updates use the `vending-xp` Expo account (`owner` in `app.config.ts`) and the project ID in `EAS_PROJECT_ID`. Create the project once with `eas init` and put its ID in `.env` and in the EAS environment. Because `app.config.ts` is dynamic, `eas init` can't write the ID into it for you. Sentry source-map upload expects an org and project both named `vending-xp`.

## Serial protocol

All protocol code lives in `services/xp-frame.ts`. It's pure TypeScript and covered by `services/__tests__/xp-frame.test.ts`.

- **Frame:** 8 bytes in both directions: `58 50 CMD D1 D2 ENC LRC 4C`.
- **Encryption:** only D1/D2 are encrypted. If `ENC & 0x20 == 0` they are bitwise inverted; otherwise they are XORed with `ENC`. CMD is never encrypted.
- **Checksum:** `LRC` = XOR of bytes 0–5 as they appear on the wire.
- **Commands used:** `0x11` = run motor (D1 = row, D2 = column). Replies: `0x11` = success, `0x10` = motor failure (D1/D2 = faulty row/column). The board doesn't need a handshake, sends no idle frames, and has no `0xAA` reset despite the protocol doc listing one.
- **Slot mapping:** the motor address comes from the machine's `shelf_layout` (set in the admin): shelves top to bottom, slot numbers left to right, e.g. `[[1],[2],[3,4],[5,6],[7,8]]`. Row = shelf position, column = position on the shelf, so slot 4 above is row 3, column 2. This was verified on the first machine; the manufacturer's "row 1 = channels 1–10" was wrong. A slot that isn't in the layout, or a machine without a valid layout, is rejected before anything is sent. The same layout drives the home-screen grid.
- **Receiving:** `XPFrameReader` reassembles frames from fragmented reads, resyncs on the `58 50` header and drops frames with a bad checksum.
- **One vend at a time:** vends are serialized, and a success reply only counts if its row and column match the request.

### Motor test (technician)

Triple-tap the clock, enter the technician code and choose **Тест моторов**. The screen runs a motor at any row and column and shows the board's reply (success, motor fault with the reported address, or no answer), and can scan all 100 addresses to list the ones with a working motor. Use it when commissioning a machine to work out its shelf layout. Every working coil turns, so it can dispense products.

### Frame modes

The manufacturer's example frame `58 50 11 01 01 00 00 4C` contradicts its own spec. With `ENC=00` the data should be inverted, and the spec checksum would be `0x19`. On the hardware, `spec` is confirmed in both directions: the board accepts XOR-encrypted commands and sends inverted or XORed replies with a valid checksum. `EXPO_PUBLIC_XP_FRAME_MODE` keeps the other modes for boards that turn out to differ:

| Mode | Row 1 / column 1 frame | Meaning |
| --- | --- | --- |
| `spec` | random `ENC`, encrypted data, spec `LRC` | Follows the protocol document (default) |
| `literal` | `58 50 11 01 01 00 00 4C` | Byte-identical to the manufacturer's example |
| `plain` | `58 50 11 01 01 00 19 4C` | Plaintext data with the spec checksum |

In `literal` and `plain` modes, replies with `ENC=00` are read as plaintext. Every received chunk and every rejected frame is logged as hex.

## Project structure

```
app/                 expo-router screens: selection (index), order/payment ([orderId]), technician motor test
modules/             screen layout and sections: screen, status bar, item selection, order status, dialogs, …
ui/                  component library and design tokens (see ui/README.md)
lib/i18n/            Kazakh/Russian strings and the language provider
entities/            TanStack Query hooks per domain (machines, orders)
lib/api/             axios client (adds x-serial-number), endpoints, types
lib/sse/             SSE connection to the backend
lib/version-updates/ EAS Update checks
services/
  xp-frame.ts        XP codec: encode/decode, frame reader, shelf layout → motor mapping
  serial-service.ts  real serial port (react-native-serial-port-api)
  mock-serial-service.ts  byte-level controller simulator (same codec)
  vending-machine.ts init/close lifecycle, vendProduct
  logger-service/    Sentry-backed loggers (mirrored to console in dev)
plugins/             config plugin: boot receiver (auto-start on boot) + permissions
```

## Hardware status

Confirmed on the first machine: `/dev/ttyS1` at 115200, `spec` framing, replies that repeat the requested row and column, motor faults reported immediately for addresses without a motor, and row = shelf, column = position on the shelf, with column 1 being the lower-numbered coil (03/05/07) on two-coil shelves.

Still open: vend timing with the automatic pickup door (the 8 s timeout may need tuning).
