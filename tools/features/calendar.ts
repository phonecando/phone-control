import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// The phone's calendars. Reading their events needs Android's calendar
// permission; each read asks the user unless they said Always for the
// agent, and the first one shows what goes to the agent's AI provider.
// A new event only fills the calendar app's own screen, which the user
// saves themselves, so writing needs no permission. Play allows reading
// with conditions: the data notice, the listing and Data safety's
// "Calendar events".
export const calendar: Feature = {
  id: "calendar",
  group: "phone",
  title: "Calendar",
  tools: ["phone_calendar_list", "phone_calendar_add"],
  channels: ["full", "lite", "play"],
  permissions: ["android.permission.READ_CALENDAR"],
  consent: {
    levels: ["ask", "always", "never"],
    labels: {
      ask: "Asks before each read or new event",
      always: "Reads events and opens new ones without asking",
      never: "Can't use your calendar",
    },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "conditions", clause: PLAY_CLAUSE.permissions, checked: "2026-12-23" },
  notices: [
    {
      type: "calendar-events",
      version: 1,
      text: "Your calendar events (titles, times, places and calendar names) go to the agent and the AI provider it uses, each time it reads them.",
    },
  ],
  texts: {
    on: "Read the events of the phone's calendars (phone_calendar_list), or open the calendar app's new event screen filled in for the user to save (phone_calendar_add). Each may ask the user first.",
    off: "The calendar is off for you. The user turns it on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "calendar.md",
}
