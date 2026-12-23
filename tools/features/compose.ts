import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// A text, an email or a call made ready in the phone's own apps: the
// messaging app, a mail app or the dialer opens filled in, and the user
// taps Send or Call, or leaves it. Nothing is sent or dialled by itself,
// so no SMS or call permission; opening one asks the user unless they said
// Always for the agent. Service codes (* and #) never reach the dialer.
export const compose: Feature = {
  id: "compose",
  group: "phone",
  title: "Texts, email and calls",
  tools: ["phone_compose_sms", "phone_compose_email", "phone_dial"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["ask", "always", "never"],
    labels: {
      ask: "Asks before opening each draft or the dialer",
      always: "Opens them without asking",
      never: "Can't open them",
    },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.permissions, checked: "2026-12-23" },
  notices: [],
  texts: {
    on: "Open a text (phone_compose_sms) or an email (phone_compose_email) filled in, or the dialer with a number (phone_dial); the user taps Send or Call. Each may ask the user first.",
    off: "Texts, email and calls are off for you. The user turns them on in your agent's access settings; ask them if a task needs one.",
  },
  guide: "contacts.md",
}
