import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// Handing something to another app: the share sheet, where the user picks
// the app, and opening a link. With phone control the phone-control lock
// guards them; without it they need nothing more, as the user makes the
// last tap either way.
export const shareOpen: Feature = {
  id: "share-open",
  group: "phone",
  title: "Share and open",
  tools: ["phone_share", "phone_open"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["always", "never"],
    labels: { always: "Can share and open links", never: "Can't share or open links" },
    fingerprint: {},
    extras: [],
    default: { full: "always", lite: "always", play: "always" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "Hand text or a file to another app through Android's share sheet, where the user picks the app (phone_share), and open a link (phone_open).",
    off: "Sharing and opening links are off for you. The user turns them on in your agent's access settings; ask them if a task needs one.",
  },
  guide: "phone.md",
}
