import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// The user takes the picture: a photo in the phone's camera app, a
// document scan or a code scan in Google's scanners. No camera permission:
// those apps' own screens are where the user frames, shoots and keeps or
// drops each shot. The slip before says why the agent wants it and, the
// first time, that what the user takes may reach the agent's AI provider
// (the same photos notice as picking photos: agreeing to one is agreeing
// to both).
export const capture: Feature = {
  id: "capture",
  group: "phone",
  title: "Take photos and scan",
  tools: ["phone_photo_take", "phone_scan_document", "phone_scan_code"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["ask", "always", "never"],
    labels: {
      ask: "Asks before opening the camera or a scanner",
      always: "Opens the camera or a scanner without asking",
      never: "Can't ask you for photos or scans",
    },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-23" },
  notices: [
    {
      type: "photos",
      version: 1,
      text:
        "Photos and scans you take are copied into the agent's machine, where every agent of that machine can read them. An agent may send them to its AI provider.",
    },
  ],
  texts: {
    on: "Ask the user to take a photo (phone_photo_take) or scan a document (phone_scan_document) into ~/phone/in, or scan a QR code or barcode (phone_scan_code).",
    off: "Photos and scans from the phone are off for you. The user turns them on in your agent's access settings; ask them if a task needs one.",
  },
  guide: "capture.md",
  skill: true,
}
