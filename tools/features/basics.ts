import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// What the phone says about itself and the one way to reach the user away
// from the chat. Ungated: every build lets every agent use them unless the
// user turns them off for it.
export const basics: Feature = {
  id: "basics",
  group: "phone",
  title: "Phone basics",
  tools: ["phone_ping", "phone_battery", "phone_focus", "phone_notify"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["always", "never"],
    labels: { always: "Can use them", never: "Can't use them" },
    fingerprint: {},
    extras: [],
    default: { full: "always", lite: "always", play: "always" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.permissions, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "Check the phone bridge (phone_ping), read the battery (phone_battery), see whether the user is looking at your chat (phone_focus) and reach them with a notification while they are away (phone_notify).",
    off: "Phone basics (bridge check, battery, focus, notifications) are off for you. The user turns them on in your agent's access settings; ask them if a task needs one.",
  },
  guide: "phone.md",
}
