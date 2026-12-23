import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// On-device helpers (Google's ML Kit): text and barcodes in an image of
// the agent's own, a text's language. They read only what
// the agent hands them and run on the phone, so nothing leaves it and
// there is no question to ask each time: every agent may use them unless
// the user turns them off for it. ML Kit's own usage reports to Google
// are its library's, listed in the store's data safety form.
export const mlHelpers: Feature = {
  id: "ml-helpers",
  group: "phone",
  title: "Read text, codes and languages",
  tools: ["phone_ocr", "phone_barcode_read", "phone_language_id"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["always", "never"],
    labels: { always: "Can read text and codes in its images, and tell languages", never: "Can't use them" },
    fingerprint: {},
    extras: [],
    default: { full: "always", lite: "always", play: "always" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-23" },
  notices: [],
  texts: {
    on: "Read the text (phone_ocr) or the codes (phone_barcode_read) in an image of yours and tell a text's language (phone_language_id), all on the phone.",
    off: "Reading text, codes and languages on the phone is off for you. The user turns it on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "ml.md",
  skill: true,
}
