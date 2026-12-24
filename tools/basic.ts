import { alarmTools } from "./alarms.ts"
import { appsTools } from "./apps.ts"
import { calendarTools } from "./calendar.ts"
import { captureTools } from "./capture.ts"
import { call } from "./client.ts"
import { composeTools } from "./compose.ts"
import { contactTools } from "./contacts.ts"
import { deviceTools } from "./device.ts"
import { fileTools } from "./files.ts"
import { mediaTools } from "./media.ts"
import { mlTools } from "./ml.ts"
import { notificationTools } from "./notifications.ts"
import { settingsTools } from "./settings.ts"
import { noArgs, type PhoneTool } from "./tool.ts"

// The basic, non-automation tools, files.ts's, device.ts's, settings.ts's,
// apps.ts's, alarms.ts's, calendar.ts's, contacts.ts's, compose.ts's,
// capture.ts's and ml.ts's among them.
// Every channel ships them; phone control lives in control/, which only
// full ships.
export const basicTools: PhoneTool[] = [
  {
    name: "phone_ping",
    description:
      "Check the phone bridge. Returns {channel (full, lite or play), sdk, model, automation, unlocked (the phone-control gate), ui (accessibility available), pce (its backend)}. Safe to call first or after any failure; only full builds have the phone-control tools.",
    input: noArgs,
    channel: "all",
    group: "phone",
    run: (_args, signal) => call("/ping", undefined, signal),
  },
  {
    name: "phone_battery",
    description: "Read the phone's battery. Ungated; returns {percent, charging} as reported by Android.",
    input: noArgs,
    channel: "all",
    group: "phone",
    run: (_args, signal) => call("/battery", undefined, signal),
  },
  {
    name: "phone_notify",
    description:
      "Post a notification on the phone, labelled with your name; tapping it opens your chat. Use it to reach the user while they are away from your chat (progress on a long task, when you will need them, something they must act on), never for what PhoneCanDo already tells them: a run finished, failed or waiting for their answer, a schedule, the phone hand-over. At most one a minute and five an hour. While your chat is on screen it posts nothing (posted: false): say it there. To ask the user something, add up to 3 buttons (actions: short labels) or a reply field (reply: true, then at most 2 buttons): their tap or typed text reaches your inbox as a message (\"The user answered your notification ...\"), and the notification clears. Returns {posted, reason?}.",
    input: {
      type: "object",
      properties: {
        title: { type: "string", description: "Title (default: your name)" },
        text: { type: "string", description: "Notification body" },
        actions: {
          type: "array",
          items: { type: "string" },
          description: "Button labels, up to 3 (at most 2 with reply), each up to 30 characters",
        },
        reply: { type: "boolean", description: "Add a field the user can type an answer in" },
      },
      required: ["text"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    core: true,
    run: (args, signal) =>
      call("/notify", { title: args.title, text: args.text, actions: args.actions, reply: args.reply }, signal),
  },
  {
    name: "phone_focus",
    description:
      "Where the user is looking now, before you reach them. Returns {app (front or back), onScreen (your_chat, other_agent, app, or null in the back), phone (unlocked, locked or off)}. In your chat, say it there; away, phone_notify reaches them.",
    input: noArgs,
    channel: "all",
    group: "phone",
    run: (_args, signal) => call("/focus", {}, signal),
  },
  {
    name: "phone_share",
    description:
      "Open the Android share sheet with text (title: an optional subject); the user picks the app. Requires phone-control unlock in full builds.",
    input: {
      type: "object",
      properties: {
        text: { type: "string", description: "Text to share" },
        title: { type: "string", description: "Optional subject/title" },
      },
      required: ["text"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/share", { text: args.text, title: args.title }, signal),
  },
  {
    name: "phone_open",
    description:
      "Open a URL with the phone's default app: http, https, mailto, tel, geo or market only. NOT an app launcher: app schemes (whatsapp://) fail with bad_scheme; launch an app with phone_launch. Requires phone-control unlock in full builds.",
    input: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "An absolute URL with its scheme",
        },
      },
      required: ["url"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/open", { url: args.url }, signal),
  },
  {
    name: "phone_clipboard",
    description:
      "Read or write the phone clipboard: action get or set (with text). Reading needs the app in the foreground on Android 10+. Requires phone-control unlock in full builds.",
    input: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["get", "set"] },
        text: { type: "string", description: "Text to copy when action=set" },
      },
      required: ["action"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/clipboard", { action: args.action, text: args.text }, signal),
  },
  ...fileTools,
  ...deviceTools,
  ...settingsTools,
  ...appsTools,
  ...alarmTools,
  ...calendarTools,
  ...contactTools,
  ...composeTools,
  ...captureTools,
  ...mlTools,
  // Served only by builds with notification access (their features' channels).
  ...notificationTools,
  ...mediaTools,
]
