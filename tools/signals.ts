import { call } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// Getting the user's attention without the screen: speech, a short sound,
// a vibration, the torch. Every channel ships them; each follows the
// phone's own quiet settings (Do Not Disturb, silent) instead of going
// around them. Speech waits until it is spoken, so its call may take a
// while; the torch's blink and a vibration end within ten seconds.
export const signalTools: PhoneTool[] = [
  {
    name: "phone_speak",
    description:
      "Say text aloud with the phone's text-to-speech voice, for a user near the phone but away from the screen (\"The build is done\"). text: up to 1000 characters; lang: a BCP 47 tag (en-US, de, hi-IN) when the text is not in the phone's language; rate: 0.5 to 2 (1 is normal). Waits until it is spoken. Nothing is said while Do Not Disturb is on (spoke: false, with why). Returns {spoke, finished, voice, lang}; error no_tts_engine when the phone has no speech engine, lang_unavailable when its engine lacks that language.",
    input: {
      type: "object",
      properties: {
        text: { type: "string", description: "What to say" },
        lang: { type: "string", description: "BCP 47 language tag (default: the phone's language)" },
        rate: { type: "number", description: "Speech rate, 0.5 to 2 (default 1)" },
      },
      required: ["text"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    // The engine may need to start, then the text takes its time: SpeakRules caps the wait at two minutes.
    run: (args, signal) => call("/speak", { text: args.text, lang: args.lang, rate: args.rate }, signal, 150_000),
  },
  {
    name: "phone_sound",
    description:
      "Play a short sound on the phone to get the user's attention: kind chime (a soft prompt), done (a task finished) or alert (something needs them now). It plays at the phone's notification volume; nothing plays while Do Not Disturb is on or the phone is on silent or vibrate (played: false, with why). Returns {played, reason?}.",
    input: {
      type: "object",
      properties: {
        kind: { type: "string", enum: ["chime", "done", "alert"] },
      },
      required: ["kind"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/sound", { kind: args.kind }, signal),
  },
  {
    name: "phone_vibrate",
    description:
      "Vibrate the phone in a pattern: pattern is milliseconds, alternating buzz and pause, starting with a buzz ([400] one buzz; [200, 100, 200] two short ones). At most 20 steps and 10 seconds in all. It follows the phone's settings: nothing while the phone is on silent or Do Not Disturb is on (vibrated: false, with why). Returns {vibrated, ms, reason?}; error no_vibrator on a phone without one.",
    input: {
      type: "object",
      properties: {
        pattern: {
          type: "array",
          items: { type: "integer" },
          description: "Buzz, pause, buzz, ... in milliseconds",
        },
      },
      required: ["pattern"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/vibrate", { pattern: args.pattern }, signal, 30_000),
  },
  {
    name: "phone_torch",
    description:
      "Turn the phone's torch (the camera's flash) on or off, or blink it: mode on, off or blink (count: 1 to 20 blinks, default 3; a blink always ends with the torch off). A torch left on stays on until you or the user turn it off. Returns {torch: on or off}; error camera_busy while another app uses the camera, no_torch on a phone without one.",
    input: {
      type: "object",
      properties: {
        mode: { type: "string", enum: ["on", "off", "blink"] },
        count: { type: "integer", description: "Blinks when mode is blink, 1 to 20 (default 3)" },
      },
      required: ["mode"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/torch", { mode: args.mode, count: args.count }, signal, 30_000),
  },
]
