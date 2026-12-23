import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// Alarms and timers, handed to the phone's clock app. Nothing is read and
// nothing leaves the phone; each one asks the user unless they said
// Always for the agent, and the clock app keeps it, where the user sees and
// changes it. SET_ALARM is a normal permission Android grants at install.
export const alarms: Feature = {
  id: "alarms",
  group: "phone",
  title: "Alarms and timers",
  tools: ["phone_alarm_set", "phone_timer_set"],
  channels: ["full", "lite", "play"],
  permissions: ["com.android.alarm.permission.SET_ALARM"],
  consent: {
    levels: ["ask", "always", "never"],
    labels: { ask: "Asks before each alarm or timer", always: "Sets them without asking", never: "Can't set them" },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.permissions, checked: "2026-12-23" },
  notices: [],
  texts: {
    on: "Set an alarm (phone_alarm_set) or a timer (phone_timer_set) in the phone's clock app. Each may ask the user first; the clock app keeps it.",
    off: "Alarms and timers are off for you. The user turns them on in your agent's access settings; ask them if a task needs one.",
  },
  guide: "calendar.md",
}
