import type { Feature } from "../feature.ts"
import { basics } from "./basics.ts"
import { clipboard } from "./clipboard.ts"
import { phoneControl } from "./phone-control.ts"
import { shareOpen } from "./share-open.ts"

// The features of the phone_* tools: every tool in basic.ts and control/
// belongs to exactly one of them (features.test.mjs).
export const publicFeatures: Feature[] = [basics, shareOpen, clipboard, phoneControl]
