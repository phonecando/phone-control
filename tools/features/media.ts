import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// What is playing, and its controls, through notification access, which is
// how Android lets an app see other apps' players.
export const media: Feature = {
  id: "media",
  group: "notifications",
  title: "Music and video controls",
  tools: ["phone_media_now", "phone_media_control"],
  channels: ["full", "lite"],
  permissions: ["android.permission.BIND_NOTIFICATION_LISTENER_SERVICE"],
  consent: {
    levels: ["ask", "always", "never"],
    labels: { ask: "Asks before each look or press", always: "Looks and presses without asking", never: "Can't see or control it" },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask" },
  },
  play: { verdict: "later", clause: PLAY_CLAUSE.permissions, checked: "2026-12-23" },
  notices: [
    {
      type: "media-playing",
      version: 1,
      text: "What is playing on this phone (the app, title, artist and album) goes to the agent and the AI provider it uses, each time it looks.",
    },
  ],
  texts: {
    on: "See what is playing (phone_media_now) and play, pause or skip (phone_media_control). It may ask the user first.",
    off: "Music and video controls are off for you. The user turns them on in your agent's access settings; ask them if a task needs it.",
    notHere: "This build has no music and video controls.",
  },
  guide: "notifications.md",
}
