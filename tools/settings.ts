import { call, USER_WAIT_MS } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// The phone's settings an agent may change: Do Not Disturb, a volume and
// the screen's brightness. Every change shows the user a notification with
// Undo. With `until` it is put back at that time; without, it stays until
// the user changes it. A value the user changed by hand meanwhile stays.
// Every channel ships them; each is one bridge route.

/** The volumes phone_volume sets, as the bridge names them. */
export const STREAMS = ["media", "ring", "notification", "alarm", "call"]

const until = {
  type: "string",
  description:
    'When to put it back: a phone clock time "HH:MM" (the next one), or a length like "45m", "2h" or "1h30m"; at most 24 h. Without it, the change stays until the user changes it.',
}

export const settingsTools: PhoneTool[] = [
  {
    name: "phone_dnd",
    description:
      "Turn the phone's Do Not Disturb on (priority only: the user's own exceptions, alarms among them, still ring) or off. The user sees a notification with Undo. With `until` it is put back at that time; without, it stays until the user changes it; a change they made by hand meanwhile stays. May ask the user first, and once Android's Do Not Disturb access. Returns {on (Do Not Disturb on the phone now), changed, until (ISO local time, or null: nothing goes back by itself)}; see the phone-settings guide topic for Android 15+.",
    input: {
      type: "object",
      properties: {
        on: { type: "boolean", description: "true: on; false: off" },
        until,
      },
      required: ["on"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/phone/dnd", { on: args.on, until: args.until }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_volume",
    description:
      "Set one of the phone's volumes to a level in percent (0 mutes). The phone has a few steps per volume, so the level is rounded to one; the reply says what it got. The user sees a notification with Undo. With `until` it is put back at that time; without, it stays until the user changes it. May ask the user first; muting or unmuting the ringer may also need Android's Do Not Disturb access. Returns {stream, level, steps, maxSteps, changed, until}.",
    input: {
      type: "object",
      properties: {
        stream: { type: "string", enum: STREAMS, description: "Which volume: media (music, videos), ring, notification, alarm or call (during a call)" },
        level: { type: "integer", minimum: 0, maximum: 100, description: "Percent of the volume's range" },
        until,
      },
      required: ["stream", "level"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) =>
      call("/phone/volume", { stream: args.stream, level: args.level, until: args.until }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_brightness",
    description:
      "Set the screen's brightness to a level in percent, as Android's own slider shows it, or hand it to adaptive brightness (auto: true). Give level or auto, not both. The user sees a notification with Undo. With `until` it is put back at that time; without, it stays until the user changes it. May ask the user first, once Android's \"Modify system settings\" access and once to show the phone its slider. Returns {auto, level, changed, until, note?}; a note says the slider may show another number.",
    input: {
      type: "object",
      properties: {
        level: { type: "integer", minimum: 0, maximum: 100, description: "Percent of the slider; turns adaptive brightness off" },
        auto: { type: "boolean", description: "true: adaptive brightness on" },
        until,
      },
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) =>
      call("/phone/brightness", { level: args.level, auto: args.auto, until: args.until }, signal, USER_WAIT_MS),
  },
]
