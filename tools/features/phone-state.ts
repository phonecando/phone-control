import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// The phone's state now: battery, heat, network, screen, sound route, Do
// Not Disturb and the next alarm. Nothing personal and no permission
// beyond the network state Android gives every app, so it is on unless the
// user turns it off for an agent. An agent with it also sees a short "Now"
// line of it in its guide's overview.
export const phoneState: Feature = {
  id: "phone-state",
  group: "phone",
  title: "Phone state",
  tools: ["phone_state"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["always", "never"],
    labels: { always: "Reads it without asking", never: "Can't read it" },
    fingerprint: {},
    extras: [],
    default: { full: "always", lite: "always", play: "always" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.permissions, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "Read the phone's state now (phone_state): battery and charging, heat, network type and whether it is metered, VPN, screen on and locked, the sound route, Do Not Disturb and the next alarm. Check it before a big download or a long job.",
    off: "The phone's state (battery, network, Do Not Disturb, next alarm) is off for you. The user turns it on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "phone-state.md",
}
