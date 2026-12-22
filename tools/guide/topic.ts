// One guide topic: a markdown file in this folder that tells an agent how
// to use a feature's tools, beyond each tool's own short description. A
// host serves it when the agent asks for the topic and may make a skill of
// it, so it opens with front matter, one line each:
//
//   ---
//   title: Phone basics
//   description: What it is for and when to reach for it.
//   ---
//
// A feature names its topic file in `guide` (feature.ts). Like the
// features, a topic never names the app its host is.

export type Topic = {
  title: string
  /** One line: what the topic covers and when it helps (a skill's description). */
  description: string
  /** The markdown after the front matter, trimmed. */
  text: string
}

const TITLE_MAX = 80
/** Agent skills cap a description at 1024 characters. */
const DESCRIPTION_MAX = 1024
const FRONT = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/

/** The topic in `source` (the file `name`), or a throw naming what is wrong. */
export function parseTopic(name: string, source: string): Topic {
  const bad = (why: string): never => {
    throw new Error(`guide ${name}: ${why}`)
  }
  const match = FRONT.exec(source.replace(/\r\n/g, "\n"))
  if (!match) return bad("does not open with --- front matter ---")
  const fields = new Map<string, string>()
  for (const line of match[1].split("\n")) {
    const at = line.indexOf(":")
    if (at < 1) return bad(`front matter line ${JSON.stringify(line)} is not key: value`)
    const key = line.slice(0, at).trim()
    if (fields.has(key)) bad(`${key} is given twice`)
    fields.set(key, line.slice(at + 1).trim())
  }
  for (const key of fields.keys()) if (key !== "title" && key !== "description") bad(`unknown front matter key ${key}`)
  const title = fields.get("title") ?? ""
  const description = fields.get("description") ?? ""
  if (title.length === 0 || title.length > TITLE_MAX) bad(`title is not 1 to ${TITLE_MAX} characters`)
  if (description.length === 0 || description.length > DESCRIPTION_MAX) bad(`description is not 1 to ${DESCRIPTION_MAX} characters`)
  const text = match[2].trim()
  if (text.length === 0) bad("has no text")
  return { title, description, text }
}
