import type { Feature } from "../feature.ts"
import { PLAY_CLAUSE } from "./play.ts"

// The user's contacts through Android's own screens, with no contacts
// permission: the picker hands over the one number or address the user
// picks (a grant for that entry alone), and a new contact fills the
// contacts app's screen, which the user saves themselves. Each use asks
// unless the user said Always for the agent; the first says what goes to
// the agent's AI provider.
export const contacts: Feature = {
  id: "contacts",
  group: "phone",
  title: "Contacts",
  tools: ["phone_contact_pick", "phone_contact_add"],
  channels: ["full", "lite", "play"],
  permissions: [],
  consent: {
    levels: ["ask", "always", "never"],
    labels: {
      ask: "Asks before opening the picker or a new contact",
      always: "Opens them without asking",
      never: "Can't ask you for contacts",
    },
    fingerprint: {},
    extras: [],
    default: { full: "ask", lite: "ask", play: "ask" },
  },
  play: { verdict: "ok", clause: PLAY_CLAUSE.userData, checked: "2026-12-23" },
  notices: [
    {
      type: "contacts",
      version: 1,
      text: "The contact you pick (a name with one phone number or email address) goes to the agent and the AI provider it uses.",
    },
  ],
  texts: {
    on: "Ask the user to pick a contact's phone number or email address (phone_contact_pick), or open the contacts app's new contact screen filled in for them to save (phone_contact_add). Each may ask the user first.",
    off: "Contacts are off for you. The user turns them on in your agent's access settings; ask them if a task needs one.",
  },
  guide: "contacts.md",
}
