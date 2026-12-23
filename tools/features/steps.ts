import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// The phone's step counter. Step counts are fitness data: each read asks
// the user unless they said Always for the agent, the first one shows
// what goes to the agent's AI provider, and Android asks for its physical
// activity permission once. Play allows it with conditions: the data
// notice, the listing and Data safety's "Fitness info".
export const steps: Feature = {
  id: "steps",
  group: "phone",
  title: "Steps",
  tools: ["phone_steps"],
  channels: ["full", "lite", "play"],
  permissions: ["android.permission.ACTIVITY_RECOGNITION"],
  consent: {
    levels: ["ask", "always", "never"],
    labels: { ask: "Asks before each read", always: "Reads without asking", never: "Can't read them" },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "conditions", clause: PLAY_CLAUSE.permissions, checked: "2026-12-22" },
  notices: [
    {
      type: "fitness-info",
      version: 1,
      text: "Your step counts (fitness info) go to the agent and the AI provider it uses, each time it reads them.",
    },
  ],
  texts: {
    on: "Read the phone's step counter (phone_steps): steps since the phone started and today. A read may ask the user first.",
    off: "Steps are off for you. The user turns them on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "sensors.md",
}
