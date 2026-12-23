import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// The apps the user can open, and opening one. The list names the phone's
// apps, which goes to the agent's AI provider: the first use shows the
// user that notice, and each use asks unless they said Always for the
// agent. Android shows a host only the apps with a launcher icon (one
// package-visibility query, never all packages), and their names are read
// on the phone. Play allows it with conditions: the notice, the listing
// and Data safety's "Installed apps". Where the host has an app-access
// list (phone control), an app the user blocked stays blocked here too.
export const apps: Feature = {
  id: "apps",
  group: "phone",
  title: "Apps",
  tools: ["phone_apps_list", "phone_app_open"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["ask", "always", "never"],
    labels: { ask: "Asks before each list or open", always: "Lists and opens apps without asking", never: "Can't list or open apps" },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "conditions", clause: PLAY_CLAUSE.userData, checked: "2026-12-23" },
  notices: [
    {
      type: "installed-apps",
      version: 1,
      text: "The names of the apps on your phone go to the agent and the AI provider it uses, each time it lists them.",
    },
  ],
  texts: {
    on: "List the apps the user can open (phone_apps_list) and open one at its start screen (phone_app_open). A use may ask the user first.",
    off: "Listing and opening apps is off for you. The user turns it on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "apps.md",
}

// Handing another app an intent from a fixed allowlist (a link, a
// message or mail to write, a calendar event or contact to add, a number
// to dial, a web search) and directions in a maps app. The other app's
// screen opens with what the agent filled in, and the user makes every
// last tap (Send, Save, Call): nothing is sent, saved or called by the
// intent alone. Each use asks unless the user said Always for the agent.
export const intents: Feature = {
  id: "intents",
  group: "phone",
  title: "Links, intents and directions",
  tools: ["phone_intent", "phone_directions"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["ask", "always", "never"],
    labels: { ask: "Asks before each one", always: "Opens them without asking", never: "Can't open them" },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-23" },
  notices: [],
  texts: {
    on: "Hand another app an intent from a fixed allowlist (phone_intent: a link or deep link, a message or mail to write, a calendar event or contact to add, a number to dial, a web search) and show directions in a maps app (phone_directions). The user makes every last tap. A use may ask the user first.",
    off: "Intents and directions are off for you. The user turns them on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "apps.md",
}
