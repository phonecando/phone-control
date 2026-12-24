import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

const COARSE = "android.permission.ACCESS_COARSE_LOCATION"
const FINE = "android.permission.ACCESS_FINE_LOCATION"

// Where the phone is, read once when an agent asks, never tracked: no
// background location permission and no location service. Rough unless the
// agent asks for precise. Coordinates are personal data that goes to the
// agent's AI provider, so each read asks unless the user chose Always for
// the agent, which needs their fingerprint on every build. Play builds hold
// the approximate permission alone (Play's minimum-scope rule, and no
// precise-location declaration), so they only ever answer roughly.
export const location: Feature = {
  id: "location",
  group: "phone",
  title: "Location",
  tools: ["phone_location"],
  channels: ["full", "lite", "play"],
  permissions: [COARSE],
  channelPermissions: { full: [FINE], lite: [FINE] },
  consent: {
    levels: ["ask", "always", "never"],
    labels: { ask: "Asks before each read", always: "Reads without asking", never: "Can't read it" },
    fingerprint: { full: ["always"], lite: ["always"], play: ["always"] },
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-23" },
  notices: [
    {
      type: "location",
      version: 1,
      text: "Your phone's location (its coordinates) goes to the agent and the AI provider it uses, each time it reads it.",
    },
  ],
  texts: {
    on: "Read where the phone is, once (phone_location): coordinates, how far off they may be and their age. Rough unless you ask for precise, and no street address. A read may ask the user first, and may wait for them to tap a notification.",
    off: "Location is off for you. The user turns it on in your agent's access settings; ask them if a task needs where they are.",
  },
  guide: "location.md",
}
