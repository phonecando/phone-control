import { call, USER_WAIT_MS } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// A text, an email or a call made ready in the phone's own apps for the
// user to send or place: the messaging app's, a mail app's compose screen
// or the dialer, filled in. Nothing is ever sent or dialled by itself: the
// user taps Send or Call, or leaves it. Every channel; each may wait for
// the user (a question first, a notification to tap while the phone shows
// another app).

const number = (what: string) => ({
  type: "string",
  description: `${what}: digits, + at the start, spaces, - and parentheses only`,
})

export const composeTools: PhoneTool[] = [
  {
    name: "phone_compose_sms",
    description:
      "Open the messaging app with a text to `to` filled in; the user taps Send, so you never send it yourself and the reply can't tell whether they did. body: up to 5000 characters. May ask the user first. Returns {opened}; error no_app when no messaging app takes it.",
    input: {
      type: "object",
      properties: {
        to: number("The phone number"),
        body: { type: "string", description: "The text" },
      },
      required: ["to", "body"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/compose/sms", { to: args.to, body: args.body }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_compose_email",
    description:
      "Open a mail app's compose screen with the email filled in; the user taps Send, so you never send it yourself and the reply can't tell whether they did. to: 1 to 20 addresses; attachments: up to 10 files of your home (~/… or full paths), handed to the mail app as copies (the phone keeps 1 GB free). May ask the user first. Returns {opened, attachments}; error no_app when no mail app takes it.",
    input: {
      type: "object",
      properties: {
        to: { type: "array", items: { type: "string" }, description: "Email addresses" },
        subject: { type: "string", description: "The subject" },
        body: { type: "string", description: "The text" },
        attachments: { type: "array", items: { type: "string" }, description: "Files in your home to attach" },
      },
      required: ["to"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) =>
      call("/compose/email", { to: args.to, subject: args.subject, body: args.body, attachments: args.attachments }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_dial",
    description:
      "Open the phone's dialer with a number filled in; the user taps Call, so you never place a call yourself. * and # are refused: service codes (USSD, MMI) change the phone's settings or account. May ask the user first. Returns {opened}; error no_app when the phone has no dialer.",
    input: {
      type: "object",
      properties: {
        number: number("The number"),
      },
      required: ["number"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/dial", { number: args.number }, signal, USER_WAIT_MS),
  },
]
