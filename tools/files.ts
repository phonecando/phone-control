import { call, USER_WAIT_MS } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// Files and photos between the phone and the agent's home: the user picks
// files into ~/phone/in, a file of the agent's goes into the phone's shared
// storage (the gallery, Downloads, Documents, Music, or a place the user
// picks), or out to another app through the share sheet. Every channel;
// each waits on the user (a slip, a picker, the share sheet), so their
// client timeouts outlast those screens.

const reason = { type: "string", description: "One line the user reads: what the files are for" }
const guestPath = { type: "string", description: "A file in your home: ~/… or its full path" }

export const fileTools: PhoneTool[] = [
  {
    name: "phone_files_pick",
    description:
      "Ask the user to pick files on the phone: the photo picker for image and video, the file picker otherwise. Copies land in ~/phone/in (names cleaned, never overwriting), where every agent of your machine can read them. At most 20 files, of any size the phone has room for (1 GB stays free) and that copy before the call ends. Returns {files: [{path, name, size, mime}], skipped: [{name, why}], cancelled}.",
    input: {
      type: "object",
      properties: {
        kinds: {
          type: "array",
          items: { type: "string", enum: ["image", "video", "audio", "document", "any"] },
          description: "What may be picked (default any)",
        },
        multiple: { type: "boolean", description: "Let the user pick more than one (default false)" },
        reason,
      },
      required: ["reason"],
      additionalProperties: false,
    },
    channel: "all",
    group: "files",
    run: (args, signal) => call("/files/pick", { kinds: args.kinds, multiple: args.multiple, reason: args.reason }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_media_save",
    description:
      "Save a file of yours into the phone's shared storage, in the app's own folder of: gallery (photos and videos only), downloads, documents or music (audio only). The user sees it in their Gallery or Files app. Returns {saved, place, name, size, mime}.",
    input: {
      type: "object",
      properties: {
        path: guestPath,
        to: { type: "string", enum: ["gallery", "downloads", "documents", "music"] },
        name: { type: "string", description: "The name to save it under (default: the file's own)" },
      },
      required: ["path", "to"],
      additionalProperties: false,
    },
    channel: "all",
    group: "files",
    run: (args, signal) => call("/files/save", { path: args.path, to: args.to, name: args.name }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_file_save_as",
    description:
      "Save a file of yours where the user picks, in Android's save screen (any folder or cloud drive). Returns {saved, name, size} or {saved: false, cancelled: true}.",
    input: {
      type: "object",
      properties: {
        path: guestPath,
        name: { type: "string", description: "The name the save screen suggests (default: the file's own)" },
      },
      required: ["path"],
      additionalProperties: false,
    },
    channel: "all",
    group: "files",
    run: (args, signal) => call("/files/save-as", { path: args.path, name: args.name }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_share_file",
    description:
      "Hand files of yours to another app through Android's share sheet, where the user picks the app (a chat, mail, a drive). Up to 20 files, of any size the phone has room to copy (1 GB stays free); text goes with them. Returns {opened, files}.",
    input: {
      type: "object",
      properties: {
        paths: { type: "array", items: guestPath, description: "The files to share" },
        text: { type: "string", description: "Text to send with them" },
      },
      required: ["paths"],
      additionalProperties: false,
    },
    channel: "all",
    group: "files",
    run: (args, signal) => call("/files/share", { paths: args.paths, text: args.text }, signal, USER_WAIT_MS),
  },
]
