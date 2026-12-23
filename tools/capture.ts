import { call, USER_WAIT_MS } from "./client.ts"
import type { PhoneTool } from "./tool.ts"

// The user takes the picture: a photo in the phone's camera app, a
// document scan, a code scan. None needs a camera permission: the camera
// app and Google's scanners are their own screens, and the user frames,
// shoots and confirms there. Photos and scans land in ~/phone/in; a code
// scan returns its text. Every channel; each waits on the user (a slip,
// a notification to tap while the phone shows another app, then the
// screen itself), so their client timeouts outlast those screens.

const reason = { type: "string", description: "One line the user reads: what it is for" }

export const captureTools: PhoneTool[] = [
  {
    name: "phone_photo_take",
    description:
      "Ask the user to take a photo with the phone's camera app. The photo lands in ~/phone/in (where every agent of your machine can read it). Returns {files: [{path, name, size, mime}], skipped, cancelled}; error no_app when the phone has no camera app.",
    input: {
      type: "object",
      properties: { reason },
      required: ["reason"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/capture/photo", { reason: args.reason }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_scan_document",
    description:
      "Ask the user to scan a document with Google's document scanner (it finds the page edges and flattens them). pages: at most this many (1-20, default 20); pdf: true for one PDF of every page instead of a JPEG per page. The files land in ~/phone/in. Returns {files: [{path, name, size, mime}], skipped, cancelled, pages}; error not_available without Google Play services.",
    input: {
      type: "object",
      properties: {
        pages: { type: "integer", description: "The most pages the user may scan, 1 to 20 (default 20)" },
        pdf: { type: "boolean", description: "One PDF of every page instead of a JPEG per page (default false)" },
        reason,
      },
      required: ["reason"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/capture/document", { pages: args.pages, pdf: args.pdf, reason: args.reason }, signal, USER_WAIT_MS),
  },
  {
    name: "phone_scan_code",
    description:
      "Ask the user to scan a QR code or barcode with Google's code scanner. formats: only these (default every format). Returns {code: {text, display, format, type}, cancelled: false} or {code: null, cancelled: true}; text is the code's raw content (null for a binary code, whose bytes come base64 in bytes), type what it holds (url, wifi, contact_info, text …); error not_available without Google Play services.",
    input: {
      type: "object",
      properties: {
        formats: {
          type: "array",
          items: {
            type: "string",
            enum: ["qr_code", "aztec", "data_matrix", "pdf417", "code_128", "code_39", "code_93", "codabar", "ean_13", "ean_8", "itf", "upc_a", "upc_e"],
          },
          description: "The code formats to look for (default all)",
        },
        reason,
      },
      required: ["reason"],
      additionalProperties: false,
    },
    channel: "all",
    group: "phone",
    run: (args, signal) => call("/capture/code", { formats: args.formats, reason: args.reason }, signal, USER_WAIT_MS),
  },
]
