import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// Do Not Disturb, a volume and the screen's brightness. Each change asks
// the user unless they said Always for the agent and shows them a
// notification with Undo; one with a time is put back at it. Android
// asks once for its two special accesses (Do Not Disturb access, Modify
// system settings), which the user turns on in its settings. Play allows
// it with those conditions: a device setting changes only with the user's
// knowledge and consent, and can be undone.
export const phoneSettings: Feature = {
  id: "phone-settings",
  group: "phone",
  title: "Do Not Disturb, volume and brightness",
  tools: ["phone_dnd", "phone_volume", "phone_brightness"],
  channels: ["full", "lite", "play"],
  permissions: ["android.permission.ACCESS_NOTIFICATION_POLICY", "android.permission.WRITE_SETTINGS"],
  consent: {
    levels: ["ask", "always", "never"],
    labels: { ask: "Asks before each change", always: "Changes them without asking", never: "Can't change them" },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "conditions", clause: PLAY_CLAUSE.deceptive, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "Turn Do Not Disturb on or off (phone_dnd), set a volume (phone_volume) or the screen's brightness (phone_brightness). A change may ask the user first; each shows them an Undo. With until it is put back at that time; without, it stays until they change it.",
    off: "Do Not Disturb, volume and brightness are off for you. The user turns them on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "phone-settings.md",
}
