import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// Getting the user's attention away from the screen: speech, a short
// sound, a vibration, the torch. Nothing leaves the phone and nothing is
// read, so there is no question to ask each time: every agent may use them
// unless the user turns them off for it. They follow Do Not Disturb and
// silent instead of going around them. VIBRATE is a normal permission
// Android grants at install; the torch needs no camera permission.
export const signals: Feature = {
  id: "signals",
  group: "phone",
  title: "Speech, sounds, vibration and torch",
  tools: ["phone_speak", "phone_sound", "phone_vibrate", "phone_torch"],
  channels: ["full", "lite", "play"],
  permissions: ["android.permission.VIBRATE"],
  consent: {
    levels: ["always", "never"],
    labels: { always: "Can speak, sound, buzz and flash", never: "Can't use them" },
    fingerprint: {},
    extras: [],
    default: { full: "always", lite: "always", play: "always" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.permissions, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "Get the user's attention away from the screen: say something aloud (phone_speak), play a short sound (phone_sound), vibrate (phone_vibrate) or turn on or blink the torch (phone_torch). Do Not Disturb and silent keep them quiet.",
    off: "Speech, sounds, vibration and the torch are off for you. The user turns them on in your agent's access settings; ask them if a task needs one.",
  },
  guide: "signals.md",
}
