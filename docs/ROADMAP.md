# Anvil · Roadmap

> Original plan was ~12 weeks part-time. Build pass on **2026-05-14 → 2026-05-15** shipped Phases 0-7 + 9 in one continuous push. Phase 8 (Health Connect) is deferred as it requires leaving Expo Go for an EAS Dev Build.

---

## Status at a glance

| Phase | Theme | Status |
|---|---|---|
| **0** | Scaffold | ✅ shipped |
| **1** | Core training loop (library + builder + session) | ✅ shipped |
| **2** | Design system polish | ✅ folded into every screen |
| **3** | Programs (6 templates + active program) | ✅ shipped |
| **MVP** | Polish + dogfood | ✅ implicit — every feature self-contained |
| **4** | Body & Recovery | ✅ shipped |
| **5** | Cardio + Conditioning | ✅ shipped |
| **6** | AI Coach (Gemini chat + key setup) | ✅ shipped |
| **7** | Analytics + Export | ✅ shipped |
| **8** | Health Connect | ⏸ deferred |
| **9** | Audit + release | ✅ shipped |

For details on what each phase included, see `docs/PROGRESS.md`.

---

## Phase 8 — Health Connect (deferred)

This is the only remaining piece. It needs a real native module (`react-native-health-connect`) which can't run in Expo Go — we'd need to migrate to an EAS Dev Build.

Steps when you want to do it:

1. `eas build:configure`
2. `npx expo install react-native-health-connect`
3. Build a dev client: `eas build --profile development --platform android`
4. Install the dev client on the phone
5. Wire Health Connect intake into `lib/store/body.ts` — pull bodyweight, sleep hours, heart rate
6. Auto-populate the daily check-in from Health Connect data when available
7. Wire the **Health Connect (Phase 8)** button currently disabled in You

Estimated time: ~6-8 hours once you commit to the EAS Dev Build migration.

---

## What "v1" means now

The app is **functionally complete for solo offline use**:

- Plan a workout from scratch or from a template
- Run a session with stepper-driven set logging + rest timer
- PR detection automatic
- Daily check-ins with body-map soreness
- Mobility routines with timed auto-advance
- Cardio sessions including a brutalist interval timer
- AI coach (with your own free Gemini key)
- 12-week heatmap + weekly volume + per-muscle volume + PR list
- Full JSON export

All persisted locally via AsyncStorage. Nothing requires Firebase to start using it.

Firebase wiring (cloud backup, multi-device sync) is a Phase 4-style addition layered on top — schema is documented in `DATA_MODEL.md` and `firestore.rules` / `firestore.indexes.json` are already in the repo.

---

## Future ideas (not promised)

- **Multi-workout drafts** — currently a single draft. Cloning programs into editable user-owned variants.
- **Form-check video upload** — Firebase Storage + a "Coach: review my form" thread that handles vision.
- **Apple Watch / wearable integration** — only if you ever buy one.
- **Social** — share a workout, follow friends. Not in plan.
- **Web PWA install** — add `manifest.json` + service worker for offline web install.
- **Notifications** — rest timer fires a heavy haptic; backgrounded would need expo-notifications.
