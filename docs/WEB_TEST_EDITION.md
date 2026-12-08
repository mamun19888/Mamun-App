# KOTHON Public Web Test Edition — PWA, Android Chrome & Limitations

**Brand:** `KOTHON | কথন`  
**Tagline:** `কথা হোক সীমাহীন।` / `CONNECT BEYOND LIMITS.`  
**Classification:** `WEB TEST VERSION` (Separate web companion; native Android `/app` project untouched)

---

## 1. Included Screens & Capabilities

1. **Home Dashboard**: Official KOTHON identity, real SIP connection state (never simulated), active account summary, call statistics from local test records, favorite contacts, recent calls, and explicit UI preview triggers.
2. **SIP Keypad**: Ergonomic 0–9, `*`, `#` touch keypad, number/URI editor, Copy/Paste/Backspace, Web Audio API DTMF dual-tone synthesis, speed dial shortcuts, and real WebRTC SIP guard.
3. **Recent Calls**: Directional filter (`All`, `Incoming`, `Outgoing`, `Missed`, `Rejected`), clearly labeled local test records, redial, delete, clear, and sample restore.
4. **Contacts**: Live search (name, Bengali name, phone, SIP URI, organization), Favorites/SIP filters, add/delete/favorite local test contacts persisted in `localStorage`.
5. **Settings**: Persistent `localStorage` preferences for English / বাংলা, Dark / Light theme, 4 accent colors (`#36D9E8`, `#278BFF`, `#795BFF`, `#D6B46A`), DTMF tones, codec/network toggles, PWA installation, and Native Android Only matrix.
6. **SIP Account Manager**: Add/Edit/Delete/Set Default SIP accounts, plus an optional RFC 7118 **WebRTC SIP-over-WebSocket (`wss://`)** client (`src/services/webrtcSipClient.ts`) with in-memory-only password handling.
7. **Active Call UI**: Live WebRTC WSS or explicit `UI PREVIEW ONLY` call view with Mute, Hold, Audio Route cycle, DTMF overlay, Transfer input, Call Waiting trigger, and End Call.
8. **Call Waiting UI**: Primary leg strip + incoming waiting caller card with `Hold & Accept`, `End & Accept`, `Decline (486 Busy)`, `Swap Active Leg`, and Native PJSIP Conference notice.

---

## 2. Public HTTPS & Cloud Run Deployment Checklist

This applet is configured as a Vite + `vite-plugin-pwa` static HTTPS web bundle (`npm run build` → `dist/`) with zero hardcoded SIP credentials or backend secrets.

- **AI Studio Shared / Cloud Run URL:**  
  `https://ais-pre-afyrnypl6yhyy27iyqern2-834251147839.asia-southeast1.run.app`
- **Important Public Access Step:**  
  To ensure the deployed URL is publicly accessible without requiring the developer's Google account:
  1. Use **Share / Deploy to Cloud Run** in the Google AI Studio toolbar (starter/unauthenticated public tier if enabled on your project).
  2. Set visibility / IAM to **Public / Anyone with the link (allUsers)**.
  3. Open the published `https://...run.app` URL in a **separate Incognito / unauthenticated browser session** to confirm anonymous HTTPS access.

---

## 3. Android Chrome Testing Instructions

1. Open the public `https://...` URL in **Google Chrome on Android** (and verify anonymous access in an **Incognito** tab first).
2. Tap the in-app **Install App** button (or open Chrome's `⋮` menu → **Install app** / **Add to Home screen**).
3. Launch **KOTHON** from your Android home screen and confirm standalone display mode (no browser URL bar) and the padded adaptive icon.
4. Test **Dark / Light** theme switching, **English / বাংলা** switching, **Keypad DTMF**, **Contacts Search**, and **Reload** the page to confirm `localStorage` persistence.
5. Turn on Airplane Mode to confirm the offline cached PWA shell and offline banner appear.
6. *(Optional)* To test live signaling in Chrome, add a compatible **WSS (`wss://`)** WebRTC SIP account in **SIP Account Manager** and approve microphone permission when prompted.

---

## 4. Known Limitations (Honest Technical Boundaries)

- **No Raw UDP/TCP/TLS SIP in Browsers:** Web browsers cannot open raw UDP or TCP sockets for standard port `5060`/`5061` SIP. Standard SIP providers require the native Android KOTHON app with compiled PJSIP (`libpjsua2.so`).
- **No Simulated SIP Success:** Registration never fakes `Connected` or `200 OK`, and calls never simulate fake audio. `Active Call UI` and `Call Waiting UI` display `UI PREVIEW ONLY · NO LIVE SIP AUDIO OR MEDIA` unless connected to a real `wss://` WebRTC SIP session.
- **Native-Only Hardware & OS Features:** `Android Keystore` AES-256-GCM encryption, `ContactsContract` sync, `FOREGROUND_SERVICE_PHONE_CALL`, lockscreen `FullScreenIntent`, Bluetooth SCO routing, and `AudioMediaRecorder` recording are available exclusively in the native Android project.
- **Volatile Password Handling:** Passwords entered for optional WebRTC `wss://` tests live strictly in RAM for the current session and are never persisted to `localStorage` or bundled into frontend files.
