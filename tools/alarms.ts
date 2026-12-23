import { call, USER_WAIT_MS } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// Alarms and timers, handed to the phone's clock app (Android's
// SET_ALARM and SET_TIMER, without its screen where the app allows). The
// clock app keeps them: nothing here reads, changes or deletes one later.
// Every channel; each may wait for the user (a question first, and a
// notification to tap while the phone shows another app).

const label = { type: "string", description: "What the clock app shows with it, up to 100 characters" }

export const alarmTools: PhoneTool[] = [
  {
    name: "phone_alarm_set",
    description:
      "Set an alarm in the phone's clock app: hour 0-23 and minute 0-59 on the phone's clock; days: repeat on those weekdays (mon to sun), else it rings once, at the next such time; label: up to 100 characters. May ask the user first. The clock app keeps it: you can't read, change or delete it afterwards, the user does in the clock app. Returns {sent, time, days}; error no_app when no clock app takes alarms.",
    input: {
      type: "object",
      properties: {
        hour: { type: "integer", description: "0 to 23" },
        minute: { type: "integer", description: "0 to 59" },
        label,
        days: {
          type: "array",
          items: { type: "string", enum: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] },
          description: "Weekdays it repeats on (default: once)",
        },
      },
      required: ["hour", "minute"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) =>
      call("/alarm/set", { hour: args.hour, minute: args.minute, label: args.label, days: args.days }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_timer_set",
    description:
      "Start a countdown timer in the phone's clock app: seconds 1 to 86400 (24 hours); label: up to 100 characters. May ask the user first. The clock app keeps it: you can't read or stop it afterwards. Returns {sent, seconds}; error no_app when no clock app takes timers.",
    input: {
      type: "object",
      properties: {
        seconds: { type: "integer", description: "1 to 86400" },
        label,
      },
      required: ["seconds"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/timer/set", { seconds: args.seconds, label: args.label }, signal, USER_WAIT_MS),
  },
]
