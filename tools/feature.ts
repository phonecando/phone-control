import type { PhoneTool } from "./tool.ts"

// One feature: a set of phone tools the user allows or blocks per agent as
// one thing, with what it needs from the phone, how it asks, whether a
// Google Play build may carry it and the words that tell an agent about
// it. A host turns these into its tool lists, settings rows and checks, so
// a feature is data only. The ids, levels and tool names are a contract:
// stored rules name them, so keep them stable.

/** The builds a host ships: full has phone control, lite and play don't. */
export type BuildChannel = "full" | "lite" | "play"

/** What the user picks for one agent: ask each time, always, or never. */
export type Level = "ask" | "always" | "never"

/** What a rule may add to a level: a time limit, a list it is limited to, a count cap. */
export type Extra = "until" | "only" | "cap"

/** Google Play's word on a feature: only `ok` and `conditions` may ship on play. */
export type PlayVerdict = "ok" | "conditions" | "later" | "never"

export type Feature = {
  /** Kebab-case, stable: stored rules name it. */
  id: string
  /** The settings and guide group it is shown under; its tools carry the same. */
  group: string
  title: string
  /** Every tool of the feature, by name; a tool belongs to exactly one feature. */
  tools: string[]
  /** The tool an agent gets listed once its level is always. */
  mainTool?: string
  /** The builds it ships on. */
  channels: BuildChannel[]
  /** Phone hardware it needs (e.g. "nfc"); a phone without it never shows it. */
  hardware?: string[]
  /** The Android permissions it needs. */
  permissions: string[]
  /**
   * Permissions only some builds it ships on declare, on top of
   * `permissions` (precise location, which a Play build leaves out).
   */
  channelPermissions?: Partial<Record<BuildChannel, string[]>>
  /** The foreground service type it runs under, if any. */
  fgsType?: string
  consent: {
    /** The levels a rule may take, in the order they are offered. */
    levels: Level[]
    /** What each level means for this feature, as the user reads it. */
    labels: Partial<Record<Level, string>>
    /**
     * Per build, the levels that need the user's fingerprint or screen lock
     * first: only always, never the default, and only with ask offered.
     */
    fingerprint: Partial<Record<BuildChannel, Level[]>>
    extras: Extra[]
    /** The level of an agent that never chose, per build it ships on. */
    default: Partial<Record<BuildChannel, Level>>
  }
  /** The Play policy verdict, the clause it rests on and when it was read. */
  play: { verdict: PlayVerdict; clause: string; checked: string }
  /** Each kind of data it may send off the phone, with the notice the user agrees to. */
  notices: { type: string; version: number; text: string }[]
  texts: {
    /** What it is and how to use it, for an agent that has it. */
    on: string
    /** What it is, where the user turns it on and how to ask, for one that doesn't. */
    off: string
    /** One line for a phone or build that can't have it. */
    notHere?: string
  }
  /**
   * Its guide topic (guide/topic.ts): a markdown file in the guide/ folder
   * beside the features/ folder it is defined in. Features may share one.
   */
  guide?: string
  /** Whether a host may make a skill of its guide topic; features sharing a topic agree. */
  skill?: boolean
}

export const CHANNELS: BuildChannel[] = ["full", "lite", "play"]
export const LEVELS: Level[] = ["ask", "always", "never"]
export const EXTRAS: Extra[] = ["until", "only", "cap"]
export const VERDICTS: PlayVerdict[] = ["ok", "conditions", "later", "never"]

const KEBAB = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
const TOOL = /^[a-z][a-z0-9_]*$/
const DATE = /^\d{4}-\d{2}-\d{2}$/

const text = (v: unknown) => typeof v === "string" && v.trim().length > 0
const unique = (list: unknown[]) => new Set(list).size === list.length
const within = <T>(list: unknown[], allowed: T[]) => list.every((v) => allowed.includes(v as T))

/** What is wrong with one feature, each problem a line naming it; empty when it is sound. */
export function validateFeature(f: Feature): string[] {
  const id = typeof f.id === "string" ? f.id : "?"
  const out: string[] = []
  const bad = (why: string) => out.push(`${id}: ${why}`)
  if (!KEBAB.test(id)) bad("id is not kebab-case")
  if (!KEBAB.test(f.group ?? "")) bad("group is not kebab-case")
  if (!text(f.title)) bad("no title")

  const tools = Array.isArray(f.tools) ? f.tools : []
  if (!Array.isArray(f.tools) || !tools.every((t) => TOOL.test(t))) bad("tools are not tool names")
  if (!unique(tools)) bad("a tool is named twice")
  if (f.mainTool !== undefined && !tools.includes(f.mainTool)) bad(`mainTool ${f.mainTool} is not one of its tools`)

  const channels = Array.isArray(f.channels) ? f.channels : []
  if (channels.length === 0 || !unique(channels) || !within(channels, CHANNELS)) bad("channels are not some of full, lite, play")
  if (f.hardware !== undefined && (!Array.isArray(f.hardware) || !f.hardware.every((h) => KEBAB.test(h)) || !unique(f.hardware))) {
    bad("hardware is not a list of kebab-case names")
  }
  if (!Array.isArray(f.permissions) || !f.permissions.every(text) || !unique(f.permissions)) bad("permissions are not a list of names")
  for (const [channel, extra] of Object.entries(f.channelPermissions ?? {})) {
    if (!channels.includes(channel as BuildChannel)) bad(`permissions for ${channel}, which it does not ship on`)
    if (!Array.isArray(extra) || !extra.every(text) || !unique([...(f.permissions ?? []), ...extra])) {
      bad(`channel permissions on ${channel} are not a list of further names`)
    }
  }
  if (f.fgsType !== undefined && !text(f.fgsType)) bad("fgsType is empty")

  const c = f.consent ?? ({} as Feature["consent"])
  const levels = Array.isArray(c.levels) ? c.levels : []
  if (levels.length === 0 || !unique(levels) || !within(levels, LEVELS)) bad("consent levels are not some of ask, always, never")
  const labels = c.labels ?? {}
  for (const level of levels) if (!text(labels[level])) bad(`level ${level} has no label`)
  for (const level of Object.keys(labels)) if (!levels.includes(level as Level)) bad(`label for ${level}, which is not one of its levels`)
  const defaults = c.default ?? {}
  // The rules of the gates' ConsentSpec, per build: only Always lets an
  // agent in further, so only it may need a fingerprint; nobody gave one
  // for a default; and an Always without one reads as Ask, which the
  // feature must then offer.
  for (const [channel, need] of Object.entries(c.fingerprint ?? {})) {
    if (!channels.includes(channel as BuildChannel)) bad(`fingerprint for ${channel}, which it does not ship on`)
    if (!Array.isArray(need) || !unique(need) || !within(need, levels)) {
      bad(`fingerprint levels on ${channel} are not some of its levels`)
      continue
    }
    if (!need.every((level) => level === "always")) bad(`only always may need a fingerprint (on ${channel})`)
    if (need.includes(defaults[channel as BuildChannel] as Level)) bad(`the default on ${channel} needs a fingerprint`)
    if (need.length > 0 && !levels.includes("ask")) bad(`a fingerprint level on ${channel} needs ask to fall back to`)
  }
  if (!Array.isArray(c.extras) || !unique(c.extras) || !within(c.extras, EXTRAS)) bad("extras are not some of until, only, cap")
  for (const channel of channels) {
    if (!levels.includes(defaults[channel] as Level)) bad(`the default on ${channel} is not one of its levels`)
  }
  for (const channel of Object.keys(defaults)) {
    if (!channels.includes(channel as BuildChannel)) bad(`a default for ${channel}, which it does not ship on`)
  }

  const play = f.play ?? ({} as Feature["play"])
  if (!VERDICTS.includes(play.verdict)) bad("play verdict is not ok, conditions, later or never")
  if (!/^https:\/\/\S+$/.test(play.clause ?? "")) bad("play clause is not an https link")
  if (!DATE.test(play.checked ?? "")) bad("play checked is not a YYYY-MM-DD date")
  if (channels.includes("play") && play.verdict !== "ok" && play.verdict !== "conditions") {
    bad(`ships on play with the verdict ${play.verdict}`)
  }

  const notices = Array.isArray(f.notices) ? f.notices : null
  if (notices === null) bad("notices is not a list")
  for (const n of notices ?? []) {
    if (!KEBAB.test(n.type ?? "") || !Number.isInteger(n.version) || n.version < 1 || !text(n.text)) {
      bad(`notice ${n.type ?? "?"} needs a kebab-case type, a version from 1 and a text`)
    }
  }
  if (notices && !unique(notices.map((n) => n.type))) bad("a notice type is named twice")

  if (!text(f.texts?.on) || !text(f.texts?.off)) bad("texts need on and off")
  if (f.texts?.notHere !== undefined && !text(f.texts.notHere)) bad("texts.notHere is empty")
  if (f.guide !== undefined && !/^[a-z0-9][a-z0-9/_-]*\.md$/.test(f.guide)) bad("guide is not a relative .md path")
  if (f.skill !== undefined && typeof f.skill !== "boolean") bad("skill is not true or false")
  if (f.skill === true && f.guide === undefined) bad("skill without a guide topic to make it from")
  return out
}

/**
 * What is wrong with a set of features against the tools they cover: each
 * feature on its own, unique ids, every tool in exactly one feature, every
 * named tool there, a tool in its feature's group, and no full-only tool in
 * a feature a build without phone control ships.
 */
export function validateFeatures(features: Feature[], tools: PhoneTool[]): string[] {
  const out = features.flatMap(validateFeature)
  const ids = features.map((f) => f.id)
  for (const id of new Set(ids)) if (ids.filter((x) => x === id).length > 1) out.push(`${id}: two features have this id`)
  const byName = new Map(tools.map((t) => [t.name, t]))
  for (const f of features) {
    for (const name of f.tools ?? []) {
      const tool = byName.get(name)
      if (!tool) {
        out.push(`${f.id}: names ${name}, which is no tool`)
        continue
      }
      if (tool.group !== f.group) out.push(`${f.id}: ${name} is in group ${tool.group}, the feature in ${f.group}`)
      if (tool.channel === "full" && f.channels.some((c) => c !== "full")) {
        out.push(`${f.id}: ${name} is full only, the feature ships on ${f.channels.join(", ")}`)
      }
    }
  }
  for (const tool of tools) {
    const owners = features.filter((f) => (f.tools ?? []).includes(tool.name)).map((f) => f.id)
    if (owners.length !== 1) out.push(`${tool.name}: in ${owners.length === 0 ? "no feature" : `${owners.join(", ")}`}, not exactly one`)
  }
  return out
}
