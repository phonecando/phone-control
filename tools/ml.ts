import { call } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// On-device helpers from Google's ML Kit: text and barcodes in an image
// file of the agent's, and which language a text is in. They run on the
// phone (nothing leaves it), which makes them useful to an agent on a
// local model too. They come through Google Play services, which fetches
// each one's model once on first use (error model_loading meanwhile);
// without Play services they answer not_available. Every channel.

// Reading an image or a text on the phone, Play services' first fetch of a model.
const ML_MS = 2 * 60_000

const imagePath = { type: "string", description: "An image file in your home (JPEG, PNG, WebP, HEIC …): ~/… or its full path" }

export const mlTools: PhoneTool[] = [
  {
    name: "phone_ocr",
    description:
      "Read the text in an image file of yours, on the phone (Latin script). Returns {text, blocks: [{text, bounds: {left, top, right, bottom}}], width, height}: bounds in pixels of the upright image (width by height).",
    input: {
      type: "object",
      properties: { path: imagePath },
      required: ["path"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/ml/ocr", { path: args.path }, signal, ML_MS),
  },
  {
    name: "phone_barcode_read",
    description:
      "Find the QR codes and barcodes in an image file of yours, on the phone. Returns {codes: [{text, display, format, type, bounds}], width, height}: text is a code's raw content (null for a binary code, whose bytes come base64 in bytes), bounds in pixels of the upright image.",
    input: {
      type: "object",
      properties: { path: imagePath },
      required: ["path"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/ml/barcodes", { path: args.path }, signal, ML_MS),
  },
  {
    name: "phone_language_id",
    description:
      "Tell which language a text is in, on the phone. Returns {language, confidence, candidates: [{language, confidence}]}: BCP 47 codes (en, fr, zh-Latn for romanized Chinese …), language und when unsure.",
    input: {
      type: "object",
      properties: { text: { type: "string", description: "The text, up to 10000 characters" } },
      required: ["text"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/ml/language", { text: args.text }, signal, ML_MS),
  },
]
