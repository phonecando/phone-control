import type { Feature } from "../feature.ts"
import { alarms } from "./alarms.ts"
import { apps, intents } from "./apps.ts"
import { basics } from "./basics.ts"
import { calendar } from "./calendar.ts"
import { capture } from "./capture.ts"
import { clipboard } from "./clipboard.ts"
import { compose } from "./compose.ts"
import { contacts } from "./contacts.ts"
import { filesPick, filesSave, filesShare } from "./files.ts"
import { mlHelpers } from "./ml.ts"
import { phoneControl } from "./phone-control.ts"
import { phoneSettings } from "./phone-settings.ts"
import { phoneState } from "./phone-state.ts"
import { sensors } from "./sensors.ts"
import { shareOpen } from "./share-open.ts"
import { signals } from "./signals.ts"
import { steps } from "./steps.ts"

// The features of the phone_* tools: every tool in basic.ts and control/
// belongs to exactly one of them (features.test.mjs).
export const publicFeatures: Feature[] = [basics, shareOpen, clipboard, phoneControl, filesPick, filesSave, filesShare, phoneState, sensors, steps, signals, phoneSettings, apps, intents, alarms, calendar, contacts, compose, capture, mlHelpers]
