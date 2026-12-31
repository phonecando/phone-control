import { AsyncLocalStorage } from "node:async_hooks"

// The engine runs as a separate process from the app, so the agent reaches
// Android through the loopback bridge in the app process. URL + token come
// from the engine env (never hardcoded, never on disk); the token is this
// engine's own, so the bridge knows which agent is calling.
const BASE = process.env.PHONECANDO_BRIDGE_URL
const TOKEN = process.env.PHONECANDO_BRIDGE_TOKEN

type Envelope = {
  ok?: boolean
  data?: unknown
  code?: string
  message?: string
  holder?: string
  /** control_busy: the caller's place in the screen queue, 1-based. */
  place?: number
}

// The client timeout of every call that may wait for the user (a
// question, Android's permission screen, a picker, the camera, an app's
// screen): just above the bridge's own limit for one call (280 s), which
// every wait for the user inside it shares, so the agent hears the
// bridge's answer (408 expired included) instead of a timeout, and under
// the 300 s an MCP client or Node's fetch gives one call.
export const USER_WAIT_MS = 290_000

// Which chat a call comes from, for an engine whose one process serves
// several chats: its adapter runs a tool inside withChat, and every call
// made there says so in x-chat-id (the bridge reads it for what the user
// allowed in that chat).
const chat = new AsyncLocalStorage<string>()

/** Runs [run] with its calls naming the chat [id]; no id: they name none. */
export const withChat = <T>(id: string | undefined, run: () => T): T => (id ? chat.run(id, run) : run())

// One bridge call; the result is always text for the model: the data as
// JSON, or a readable error. 15 s client timeout by default.
export async function call(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
  timeoutMs = 15_000,
): Promise<string> {
  if (!BASE || !TOKEN) {
    return "phonecando bridge unavailable: engine not started by PhoneCanDo (missing PHONECANDO_BRIDGE_URL/TOKEN)"
  }
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  const relay = () => ctrl.abort()
  signal?.addEventListener("abort", relay)
  const chatId = chat.getStore()
  try {
    const res = await fetch(BASE + path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        authorization: `Bearer ${TOKEN}`,
        "content-type": "application/json",
        ...(chatId ? { "x-chat-id": chatId } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    })
    const text = await res.text()
    let parsed: Envelope
    try {
      parsed = JSON.parse(text)
    } catch {
      return `bridge ${res.status}: ${text.slice(0, 300)}`
    }
    if (parsed.ok === true) return JSON.stringify(parsed.data ?? {})
    return errorText(parsed, res.status)
  } catch (e) {
    if (ctrl.signal.aborted) return `bridge timeout (${Math.round(timeoutMs / 1000)}s)`
    return `bridge call failed: ${e instanceof Error ? e.message : String(e)}`
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener("abort", relay)
  }
}

// `error <code>: <message>`. control_busy (another agent holds the screen,
// and the caller joined the queue for it) names the holder and the caller's
// place in line, and says a message comes when the screen is the caller's,
// so the model does other work instead of hammering the bridge. Every other
// code (screen_refused, user_has_controls and paused_by_user among them) is
// the bridge's own message.
export function errorText(e: Envelope, status: number): string {
  if (e.code === "control_busy") {
    const place = typeof e.place === "number" ? `; you are #${e.place} in line` : ""
    return `error control_busy: ${e.holder ?? "another agent"} holds the screen${place}. We'll message you (agents_inbox) when it is yours; do other work or end your turn instead of calling again.`
  }
  return `error ${e.code ?? status}: ${e.message ?? "unknown"}`
}
