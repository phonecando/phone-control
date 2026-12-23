import { call, USER_WAIT_MS } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// The user's contacts through Android's own screens, never read whole:
// the contact picker hands over the one number or address the user picks,
// and a new contact is filled into the contacts app's screen, which the
// user saves themselves. Every channel; each may wait for the user (a
// question first, a notification to tap while the phone shows another
// app, then the picker).

export const contactTools: PhoneTool[] = [
  {
    name: "phone_contact_pick",
    description:
      "Ask the user to pick one contact in Android's contact picker; you get only what they pick: kind phone (default) one phone number, email one email address, any the contact's name alone. May ask the user first. Returns {cancelled} when they backed out, else {name, phone or email, type (mobile, home, work, fax, other… or the contact's own label)}; error no_app when the phone has no contact picker.",
    input: {
      type: "object",
      properties: {
        kind: { type: "string", enum: ["phone", "email", "any"], description: "What to pick (default phone)" },
      },
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/contact/pick", { kind: args.kind }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_contact_add",
    description:
      "Open the contacts app's new contact screen with name and a phone number or email filled in; the user checks it and taps Save, so nothing is saved without them, and the reply can't tell whether they did. May ask the user first. Returns {opened}; error no_app when no contacts app takes new contacts.",
    input: {
      type: "object",
      properties: {
        name: { type: "string", description: "The contact's name" },
        phone: { type: "string", description: "A phone number" },
        email: { type: "string", description: "An email address" },
      },
      required: ["name"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/contact/add", { name: args.name, phone: args.phone, email: args.email }, signal, USER_WAIT_MS),
  },
]
