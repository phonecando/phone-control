import { call, USER_WAIT_MS } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// Opening other apps for the user: the apps they can open (resolved on the
// phone), one of them, an intent from a fixed allowlist and directions in
// a maps app. The user sees what opens and makes any last tap (Send, Save,
// Call). Every channel ships them; each is one bridge route.

/** The intent actions phone_intent takes, as the bridge names them. */
export const INTENT_ACTIONS = ["view", "sendto", "insert", "edit", "dial", "web_search"]

/** How phone_directions travels. */
export const TRAVEL_MODES = ["drive", "walk", "bike", "transit"]

export const appsTools: PhoneTool[] = [
  {
    name: "phone_apps_list",
    description:
      "List the apps the user can open on the phone (those with a launcher icon), as Android names them: {apps: [{label, package}], count, truncated}, by name. query: only apps whose name or package contains it (case ignored). The first list may ask the user and tell them the list goes to you. Open one with phone_app_open.",
    input: {
      type: "object",
      properties: {
        query: { type: "string", description: "Part of an app's name or package, e.g. \"maps\"" },
      },
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/apps/list", { query: args.query }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_app_open",
    description:
      "Open an app on the phone at its start screen, for the user, by its package (from phone_apps_list). May ask the user first. When the phone can't bring it up at once (the app hosting you is in the background), the user gets a notification to tap that opens it, and the call waits up to 2 minutes for that. Returns {opened, package, label}; no_app: nothing with that package can be opened; app_blocked: the user blocked agents from that app.",
    input: {
      type: "object",
      properties: {
        package: { type: "string", description: "The app's package name, e.g. com.example.app" },
      },
      required: ["package"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/apps/open", { package: args.package }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_intent",
    description:
      "Hand an Android intent to whichever app takes it, from a fixed allowlist; the user sees that app and makes any last tap (Send, Save, Call). action view: data is an http, https, geo, mailto or market link, or another app's deep link (never file, content, intent, javascript or data URIs); sendto: data smsto:<number> or mailto:<address>, the text in extras (sms_body, android.intent.extra.SUBJECT, android.intent.extra.TEXT); insert or edit: type a calendar event (vnd.android.cursor.dir/event) or a contact (vnd.android.cursor.dir/raw_contact), no data, the fields in extras; dial: data tel:<number> (digits, +, spaces, - and parentheses; never * or #), the user taps Call; web_search: extras.query. No app or component can be named, and calls are never placed. Alarms and timers: phone_alarm_set, phone_timer_set. extras: up to 16 string, number or boolean values. May ask the user first, and the user may need to tap a notification to open it. Returns {opened, action}; no_app: no app on the phone takes it. See the apps guide topic.",
    input: {
      type: "object",
      properties: {
        action: { type: "string", enum: INTENT_ACTIONS },
        data: { type: "string", description: "The intent's URI, e.g. https://example.com or smsto:+15551234" },
        type: { type: "string", description: "A MIME type, for insert and edit (and optionally view)" },
        extras: {
          type: "object",
          description: "Named values for the receiving app, e.g. {\"sms_body\": \"On my way\"}: strings, numbers or booleans only",
        },
      },
      required: ["action"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) =>
      call("/intent", { action: args.action, data: args.data, type: args.type, extras: args.extras }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_directions",
    description:
      "Show the way to a place in the phone's maps app: to is an address, a place name or \"lat,lng\"; mode drive (default), walk, bike or transit. With Google Maps on the phone it starts its directions in that mode; otherwise any maps app gets the place, without a mode (mode: null in the reply). May ask the user first, and the user may need to tap a notification to open it. Returns {opened, maps (Google Maps used), mode}.",
    input: {
      type: "object",
      properties: {
        to: { type: "string", description: "Where to: an address, a place name or \"lat,lng\"" },
        mode: { type: "string", enum: TRAVEL_MODES, description: "How to travel (default drive)" },
      },
      required: ["to"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/directions", { to: args.to, mode: args.mode }, signal, USER_WAIT_MS),
  },
]
