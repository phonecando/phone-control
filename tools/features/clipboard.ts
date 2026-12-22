import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// The phone's clipboard. With phone control the phone-control lock guards
// it and a read asks nothing more; without it each read asks the user
// first, unless they said Always for the agent.
export const clipboard: Feature = {
  id: "clipboard",
  group: "phone",
  title: "Clipboard",
  tools: ["phone_clipboard"],
  mainTool: "phone_clipboard",
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["ask", "always"],
    labels: { ask: "Asks before each read", always: "Reads without asking" },
    fingerprint: {},
    extras: [],
    default: { full: "always", lite: "ask", play: "ask" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "Read or write the phone's clipboard (phone_clipboard). A read may ask the user first.",
    off: "The clipboard is off for you. The user turns it on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "phone.md",
}
