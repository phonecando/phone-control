import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// Seeing and driving the screen, full builds only. Its own gates decide
// every step (the phone-control lock, the app list, the hand-over), so its
// one level here only says so.
export const phoneControl: Feature = {
  id: "phone-control",
  group: "control",
  title: "Phone control",
  tools: [
    "phone_describe", "phone_observe", "phone_act", "phone_pack",
    "phone_launch", "phone_screen", "phone_info", "phone_click", "phone_tap", "phone_text",
    "phone_scroll", "phone_swipe", "phone_back", "phone_home", "phone_wait",
    "phone_return", "phone_request_unlock", "phone_ask_app", "phone_open_accessibility",
    "phone_hand_over", "phone_wait_for_user",
  ],
  channels: ["full"],
  permissions: [],
  consent: {
    levels: ["always"],
    labels: { always: "As the phone-control lock and the app list allow" },
    fingerprint: {},
    extras: [],
    default: { full: "always" },
  },
  play: { verdict: "never", clause: PLAY_CLAUSE.accessibility, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "See the screen and act on it (phone_observe, phone_act), open apps, and hand the controls to the user and back. The phone-control lock, the app list and the hand-over decide each step.",
    off: "Phone control is off. The user turns it on in the phone-control settings; ask them if a task needs the screen.",
    notHere: "This build has no phone control.",
  },
  guide: "phone-control.md",
  skill: true,
}
