import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// Files and photos between the phone and an agent's home. None needs an
// Android permission: Android's own pickers, its save screen and its share
// sheet are where the user chooses, and a save goes into the app's own
// folders of the shared storage.

// Picking: the user picks every file in Android's picker; the slip before
// it says why the agent wants files and, the first time, that what they
// pick may reach the agent's AI provider.
export const filesPick: Feature = {
  id: "files-pick",
  group: "files",
  title: "Pick files and photos",
  tools: ["phone_files_pick"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["ask", "always", "never"],
    labels: {
      ask: "Asks before opening the picker",
      always: "Opens the picker without asking",
      never: "Can't ask you for files",
    },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-22" },
  notices: [
    {
      type: "files-and-docs",
      version: 1,
      text:
        "Files you pick are copied into the agent's machine, where every agent of that machine can read them. An agent may send what is in them to its AI provider.",
    },
    {
      type: "photos",
      version: 1,
      text:
        "Photos and videos you pick are copied into the agent's machine, where every agent of that machine can read them. An agent may send them to its AI provider.",
    },
  ],
  texts: {
    on: "Ask the user to pick files or photos on the phone; copies land in ~/phone/in (phone_files_pick).",
    off: "Picking files from the phone is off for you. The user turns it on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "files.md",
  skill: true,
}

// Saving: a file of the agent's into the phone's shared storage, where
// other apps see it; each save asks unless the user said Always.
export const filesSave: Feature = {
  id: "files-save",
  group: "files",
  title: "Save files to the phone",
  tools: ["phone_media_save", "phone_file_save_as"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["ask", "always", "never"],
    labels: {
      ask: "Asks before each save",
      always: "Saves without asking",
      never: "Can't save to the phone",
    },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "Save a file of yours into the phone's gallery, Downloads, Documents or Music (phone_media_save), or where the user picks (phone_file_save_as).",
    off: "Saving files to the phone is off for you. The user turns it on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "files.md",
  skill: true,
}

// Sharing out: the share sheet is where the user picks the app (or none),
// so it needs no slip of its own.
export const filesShare: Feature = {
  id: "files-share",
  group: "files",
  title: "Share files",
  tools: ["phone_share_file"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["always", "never"],
    labels: { always: "Can open the share sheet with its files", never: "Can't share files" },
    fingerprint: {},
    extras: [],
    default: { full: "always", lite: "always", play: "always" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-22" },
  notices: [],
  texts: {
    on: "Hand files of yours to another app through the share sheet, where the user picks the app (phone_share_file).",
    off: "Sharing files is off for you. The user turns it on in your agent's access settings; ask them if a task needs it.",
  },
  guide: "files.md",
  skill: true,
}
