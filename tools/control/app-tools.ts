import { call } from "../client.ts"
import { noArgs, type PhoneTool } from "../tool.ts"

// How long a hand-over call may take: the bridge waits up to 4 minutes
// for the user, and the client a little more.
const HANDS_WAIT_MS = 255_000

// The full-only tools that are not drivers: back to PhoneCanDo, the three
// prompts that ask the user (unlock, an app's first use, accessibility
// setup), and handing the user the phone's controls and waiting for them back.
export const appTools: PhoneTool[] = [
  {
    name: "phone_return",
    description:
      "Bring the app back to the front with your chat after a phone-control task: call it before your final report, not between steps. It hands the phone back and may end your unlock. tab: home (default), env or settings. notified: true: tell the user to tap the notification if the app did not come forward.",
    input: {
      type: "object",
      properties: {
        tab: {
          type: "string",
          enum: ["home", "env", "settings"],
          description: "Tab to show after returning (default home)",
        },
      },
      additionalProperties: false,
    },
    channel: "full",
    group: "control",
    run: (args, signal) =>
      call("/app", {
        tab: args.tab ?? "home",
        notify: true,
        reason: "return",
      }, signal),
  },
  {
    name: "phone_request_unlock",
    description:
      "After automation_off: show the fingerprint or PIN prompt over the chat and wait up to 45 s. It never unlocks by itself. unlocked: true: go on; unlocked: false: stop and ask the user to unlock. If another agent holds the screen it returns at once with your place in line (no prompt, not a refusal): you get a message when the screen is yours. Never retry the locked action or try to bypass the gate.",
    input: noArgs,
    channel: "full",
    group: "control",
    run: (_args, signal) => call("/unlock", { waitMs: 45_000 }, signal, 50_000),
  },
  {
    name: "phone_ask_app",
    description:
      "After app_not_allowed: ask the user (Always / Just now / No) whether agents may use the app, by the package the refusal names; waits up to 2 minutes and never allows anything itself. allowed: true: observe again, then go on (Just now lasts until phone_return). no or blocked: true: don't use the app; call phone_hand_over if the task needs it. answer null: tell the user the question waits; don't loop. Never reach the app another way.",
    input: {
      type: "object",
      properties: {
        package: {
          type: "string",
          description: "The app's package name, as the app_not_allowed refusal gives it (e.g. com.example.app)",
        },
      },
      required: ["package"],
      additionalProperties: false,
    },
    channel: "full",
    group: "control",
    // The bridge waits up to waitMs for the user; the client allows a little more.
    run: (args, signal) => call("/app-access", { package: args.package, waitMs: 120_000 }, signal, 135_000),
  },
  {
    name: "phone_open_accessibility",
    description:
      "After automation_unavailable (Android's accessibility service is off): show the setup over the chat and wait up to 4 minutes, returning once the service connects. It never enables anything itself. Returns {opened, enabled, cancelled, restricted}: enabled: true, go on; cancelled: true, stop and ask; otherwise ask the user to finish the steps and say when, then check phone_ping's ui. Call it once, not in a loop; never toggle accessibility yourself.",
    input: noArgs,
    channel: "full",
    group: "control",
    // The bridge waits up to waitMs for the service; the client allows a
    // little more. Both stay under five minutes, where HTTP clients give up.
    run: (_args, signal) => call("/accessibility", { waitMs: 240_000 }, signal, 255_000),
  },
  {
    name: "phone_hand_over",
    description:
      "Give the user the phone's controls. Watch (default): you need their input on the screen (pick a photo, choose an option); they drive, you may follow with phone_observe; it waits up to 4 minutes and returns {mode:\"watch\", back} (back: false: call phone_wait_for_user). private: true for passwords, payments, 2FA codes and permission screens: you can't see the screen and it returns at once: end your turn; you get a message when they hand it back. Requires phone-control unlock.",
    input: {
      type: "object",
      properties: {
        why: { type: "string", description: "What you need the user for, one short line they see (at most 120 characters)" },
        private: {
          type: "boolean",
          description: "true for passwords, payments, 2FA and permission screens",
        },
      },
      required: ["why"],
      additionalProperties: false,
    },
    channel: "full",
    group: "control",
    // A watch hand-over waits up to 4 minutes; the client allows a little more.
    run: (args, signal) => call("/hands/over", { why: args.why, private: args.private }, signal, HANDS_WAIT_MS),
  },
  {
    name: "phone_wait_for_user",
    description:
      "Wait while the user has the phone's controls and you watch, up to 4 minutes a call. {back: true}: observe first, then go on in this turn. {back: false, mode: \"watch\"}: still theirs, call again. {back: false, mode: \"private\"}: they stopped you: end your turn; you get a message to go on.",
    input: noArgs,
    channel: "full",
    group: "control",
    // The bridge waits up to 4 minutes; the client allows a little more.
    run: (_args, signal) => call("/hands/wait", {}, signal, HANDS_WAIT_MS),
  },
]
