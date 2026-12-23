import { call, USER_WAIT_MS } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// The phone's calendars: reading the events of a stretch of days, and a
// new event filled into the calendar app's own screen, which the user
// saves (or not) themselves. Every channel; each may wait for the user (a
// question first, Android's calendar permission once for reading, a
// notification to tap while the phone shows another app).

const when = (what: string) => ({
  type: "string",
  description: `${what}: an ISO date ("2026-12-24") or date and time ("2026-12-24T09:30"), on the phone's clock unless it carries an offset`,
})

export const calendarTools: PhoneTool[] = [
  {
    name: "phone_calendar_list",
    description:
      "Read the events in the phone's calendars from `from` to `to` (a date as `to` runs to the end of that day; at most 62 days). calendar: only the calendar of that name, as the replies name it. May ask the user first, and Android's calendar permission once. Returns {events: [{title, start, end, allDay, location, calendar}], truncated}, earliest first, at most 200: times as local ISO with offset, all-day events as dates (end: their last day).",
    input: {
      type: "object",
      properties: {
        from: when("Start"),
        to: when("End"),
        calendar: { type: "string", description: "A calendar's name (default: every calendar the user shows)" },
      },
      required: ["from", "to"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/calendar/list", { from: args.from, to: args.to, calendar: args.calendar }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_calendar_add",
    description:
      "Open the calendar app's new event screen, filled in; the user checks it and taps Save, so nothing is saved without them, and the reply can't tell whether they did. start, end: as in phone_calendar_list (end defaults to an hour after start; with allDay, dates, end the last day); title up to 200 characters. May ask the user first. Returns {opened}; error no_app when no calendar app takes new events.",
    input: {
      type: "object",
      properties: {
        title: { type: "string", description: "The event's title" },
        start: when("Start"),
        end: when("End"),
        allDay: { type: "boolean", description: "An all-day event (default false)" },
        location: { type: "string", description: "Where it is" },
        description: { type: "string", description: "Notes for the event" },
      },
      required: ["title", "start"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) =>
      call(
        "/calendar/add",
        { title: args.title, start: args.start, end: args.end, allDay: args.allDay, location: args.location, description: args.description },
        signal,
        USER_WAIT_MS,
      ),
  },
]
