import { call } from "../client.ts"
import { noArgs, type PhoneTool } from "../tool.ts"
import { actTimeoutMs } from "./pce.ts"

// The typed PCE tools: one bridge route each.
export const pceTools: PhoneTool[] = [
  {
    name: "phone_describe",
    description:
      "Describe the phone-control engine (PCE) without observing the screen: contract, version, backend, capabilities, sdk, model, unlocked and installed packs. Requires the unlock and the accessibility service; phone_ping is the cheap health check.",
    input: noArgs,
    channel: "full",
    group: "control",
    run: (_args, signal) => call("/pce/describe", undefined, signal),
  },
  {
    name: "phone_observe",
    description:
      "Observe the current screen: a snapshot {snapshotId, package, activity, windows, nodes}, each node with i (its id), cls, text, desc, id, bounds [l,t,r,b], parent and flags. Pass snapshotId to phone_act; observe again once the screen changes. screenshot=true (Android 11+) gives a screenshot.path you can read. Apps you may not use are left out (hidden). It still works while the user has the controls you handed over; a locked phone is woken and waits up to 45 s for the user. Details: the phone-control guide topic.",
    input: {
      type: "object",
      properties: {
        screenshot: { type: "boolean", description: "Capture a screenshot (Android 11+)" },
        includeInvisible: { type: "boolean", description: "Include nodes marked invisible" },
        windows: { type: "boolean", description: "Include window metadata (default true)" },
        maxNodes: { type: "number", description: "Node cap (default 500, max 2000)" },
      },
      additionalProperties: false,
    },
    channel: "full",
    group: "control",
    core: true,
    run: (args, signal) =>
      call("/pce/observe", {
        screenshot: args.screenshot === true,
        includeInvisible: args.includeInvisible === true,
        windows: args.windows !== false,
        maxNodes: args.maxNodes,
      }, signal),
  },
  {
    name: "phone_act",
    description:
      "Run one typed PCE action against a snapshotId from phone_observe. Targets: {\"type\":\"node\",\"nodeId\":N} (preferred), {\"type\":\"selector\",\"selector\":{...}} or {\"type\":\"coordinates\",\"point\":{\"x\":N,\"y\":N}}. Actions: tap; long_press (durationMs); type_text (text, target?, clear); key (ENTER|BACK|HOME|RECENTS|TAB|ESCAPE|UP|DOWN|LEFT|RIGHT|DELETE); scroll (UP|DOWN|LEFT|RIGHT, target?, amount); swipe (from, to, durationMs); wait (selector, timeoutMs); assert (selector); launch (packageName, activityName?). expect is a selector to wait for after it. timeoutMs (default 30000, max 120000) caps a wait action, expectTimeoutMs (default 5000, max 30000) the expect wait. Passwords, payments, 2FA codes, permission dialogs and pickers are the user's: call phone_hand_over instead.",
    input: {
      type: "object",
      properties: {
        snapshotId: { type: "number", description: "snapshotId from phone_observe" },
        action: { type: "object", description: "PCE action JSON", additionalProperties: true },
        expect: { type: "object", description: "Selector to wait for after the action", additionalProperties: true },
        timeoutMs: { type: "number", description: "Action timeout (default 30000, max 120000)" },
        expectTimeoutMs: { type: "number", description: "Postcondition wait (default 5000, max 30000)" },
      },
      required: ["snapshotId", "action"],
      additionalProperties: false,
    },
    channel: "full",
    group: "control",
    core: true,
    run: (args, signal) =>
      call("/pce/act", {
        snapshotId: args.snapshotId,
        action: args.action,
        expect: args.expect,
        timeoutMs: args.timeoutMs,
        expectTimeoutMs: args.expectTimeoutMs,
      }, signal, actTimeoutMs(args)),
  },
  {
    name: "phone_pack",
    description:
      "List, refresh, roll back or run signed app packs. list: each active pack's version, flows and parameters. refresh: fetch manifestUrl (HTTPS, or loopback HTTP for testing; manifest.json.sig beside it), check every pack's sha256 and Ed25519 signature and install them at once. rollback (id): the previous version. run (id, flow, string params): each step's result. Requires the unlock and the accessibility service.",
    input: {
      type: "object",
      properties: {
        action: { type: "string", enum: ["list", "refresh", "rollback", "run"] },
        manifestUrl: {
          type: "string",
          description: "HTTPS URL of manifest.json",
        },
        id: { type: "string", description: "Pack id for rollback or run" },
        flow: { type: "string", description: "Flow id for run" },
        params: { type: "object", description: "String flow parameters for run", additionalProperties: true },
      },
      required: ["action"],
      additionalProperties: false,
    },
    channel: "full",
    group: "control",
    run: (args, signal) =>
      call("/pce/pack", {
        action: args.action,
        manifestUrl: args.manifestUrl,
        id: args.id,
        flow: args.flow,
        params: args.params,
      }, signal, 120_000),
  },
]
