import { call, USER_WAIT_MS } from "./client.ts"
import { noArgs, type PhoneTool } from "./tool.ts"

// What the phone knows about itself and around it: its state now (battery,
// network, screen, sound, Do Not Disturb, the next alarm), its sensors and
// its step counter. Every channel ships them; each is one bridge route.

/** The sensor types phone_sensor_read takes; the bridge's names, in its order. */
export const SENSOR_TYPES = [
  "accelerometer",
  "gyroscope",
  "rotation_vector",
  "gravity",
  "linear_acceleration",
  "magnetic_field",
  "pressure",
  "light",
  "proximity",
  "relative_humidity",
  "ambient_temperature",
  "significant_motion",
]

/** How exact a phone_location reading is asked to be; the bridge's names, the default first. */
export const LOCATION_ACCURACIES = ["rough", "precise"]

// A read waits up to 10 s for its samples, and the bridge needs a moment more.
const SENSOR_TIMEOUT_MS = 20_000

export const deviceTools: PhoneTool[] = [
  {
    name: "phone_state",
    description:
      "Read the phone's state now: battery {percent, charging}, thermal (none, light, moderate, severe, critical, emergency, shutdown), network {type (wifi, cellular, ethernet, other, none), online, metered, vpn}, screen {on, locked}, audio route (speaker, wired, bluetooth, usb), dnd (off, priority, alarms, silent) and nextAlarm (ISO local time, or null). Check it before a big download (metered) or a long job (battery).",
    input: noArgs,
    channel: "all",
    group: "phone",
    run: (_args, signal) => call("/phone/state", undefined, signal),
  },
  {
    name: "phone_sensors_list",
    description:
      "List the phone's sensors: for each its type (a phone_sensor_read type, or Android's own name), readable, name, vendor, unit, maxRange, resolution, maxRateHz and wakeUp.",
    input: noArgs,
    channel: "all",
    group: "phone",
    run: (_args, signal) => call("/sensors", undefined, signal),
  },
  {
    name: "phone_sensor_read",
    description:
      "Read one sensor for a short while: up to `samples` readings (≤ 500) within `ms` (≤ 10000) at `rateHz` (1-200, default 50). Returns {type, unit, axes, count, stats per axis {min, max, mean, last}, samples [{t (ms from the first), v [...]}]}. Light, proximity, pressure, humidity and temperature report on change; significant_motion waits for movement and returns {triggered}. Fails with no_sensor when the phone lacks it.",
    input: {
      type: "object",
      properties: {
        type: { type: "string", enum: SENSOR_TYPES, description: "The sensor" },
        samples: { type: "integer", minimum: 1, maximum: 500, description: "Stop after this many readings" },
        ms: { type: "integer", minimum: 1, maximum: 10_000, description: "Stop after this long (default 1000; 2000 for on-change sensors; 10000 for significant_motion)" },
        rateHz: { type: "integer", minimum: 1, maximum: 200, description: "Readings a second asked of Android (default 50)" },
      },
      required: ["type"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) =>
      call("/sensors/read", { type: args.type, samples: args.samples, ms: args.ms, rateHz: args.rateHz }, signal, SENSOR_TIMEOUT_MS),
  },
  {
    name: "phone_steps",
    description:
      "Read the phone's step counter: {count (steps since the phone started), bootAt, today {steps, since}, sinceCount}. `since`: a count from an earlier phone_steps reply, to get the steps taken after it. May ask the user first and needs Android's physical activity permission. Fails with no_sensor when the phone has no step counter.",
    input: {
      type: "object",
      properties: {
        since: { type: "integer", minimum: 0, description: "A count from an earlier reply" },
      },
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/steps", { since: args.since }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_location",
    description:
      "Read where the phone is, once: {latitude, longitude, accuracy_m, age_s, precise, note?}. `accuracy`: rough (default) or precise; some builds and users allow only rough, and the note says so. A rough reply to a rough request is not a failure: offer precise if the user may want it. No street address. May ask the user first, and when the app is not on screen waits for them to tap a notification. Fails with location_off or no_fix.",
    input: {
      type: "object",
      properties: {
        accuracy: { type: "string", enum: LOCATION_ACCURACIES, description: "rough (default) or precise; ask precise only when the task needs it" },
      },
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/phone/location", { accuracy: args.accuracy }, signal, USER_WAIT_MS),
  },
]
