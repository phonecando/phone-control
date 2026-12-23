import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// The phone's motion and environment sensors, read for a few seconds at a
// time at most 200 readings a second (more needs a permission we never
// ask for). No permission and nothing personal, so it is on unless the
// user turns it off for an agent.
export const sensors: Feature = {
  id: "sensors",
  group: "phone",
  title: "Sensors",
  tools: ["phone_sensors_list", "phone_sensor_read"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["always", "never"],
    labels: { always: "Reads them without asking", never: "Can't read them" },
    fingerprint: {},
    extras: [],
    default: { full: "always", lite: "always", play: "always" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.permissions, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "List the phone's sensors (phone_sensors_list) and read one for up to 10 seconds (phone_sensor_read): motion, rotation, the compass, air pressure, light, proximity, humidity and temperature where the phone has them.",
    off: "The phone's sensors are off for you. The user turns them on in your agent's access settings; ask them if a task needs one.",
  },
  guide: "sensors.md",
}
