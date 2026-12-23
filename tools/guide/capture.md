---
title: Photos and scans
description: Have the user take a photo in the camera app, scan a document with Google's scanner into ~/phone/in, or scan a QR code or barcode for its text (phone_photo_take, phone_scan_document, phone_scan_code).
---
Three tools let the user take the picture for you. Each one waits for the
user (a question first, then a notification to tap while the phone shows
another app, then the camera or the scanner), so call it only when the
task needs it, say in your chat what you are about to ask for, and expect
a wait of minutes. `reason` is one line the user reads: say what the
photo or scan is for ("the whiteboard from today's meeting").

- `phone_photo_take {reason}`: the phone's camera app opens; the user
  takes the photo and keeps it. It lands in `~/phone/in/` as
  `photo-<date>-<time>.jpg`. `no_app` when the phone has no camera app.
- `phone_scan_document {pages, pdf, reason}`: Google's document scanner
  finds the page's edges, flattens it and lets the user retake, crop or
  add pages (at most `pages`, 1 to 20, default 20). The pages land in
  `~/phone/in/` as `scan-<date>-<time>-1.jpg`, `-2.jpg` …, or with
  `pdf: true` as one `scan-<date>-<time>.pdf`; the reply's `pages` counts
  them.
- `phone_scan_code {formats, reason}`: Google's code scanner reads one QR
  code or barcode and returns `code`: `text` (its raw content; `null` for
  a binary code, whose bytes come base64 in `bytes`), `display` (a
  readable form), `format` (`qr_code`, `ean_13` …) and `type` (what it
  holds: `url`, `wifi`, `contact_info`, `text` …). `formats` limits what
  it looks for.

Photos and scans reply like a file pick: `files` (`path` as
`~/phone/in/<name>`, `name`, `size`, `mime`), `skipped` (with why) and
`cancelled` when the user backed out. Names never replace a file already
there (`-1`, `-2` are added). Every agent of your machine can read
`~/phone/in`: move a file elsewhere if it is only yours, and delete what
you no longer need. To read the text or codes in a photo, pass its path to
`phone_ocr` or `phone_barcode_read`.

The scanners are Google Play services' screens: without Play services
they answer `not_available`, and the first time Play services may still
be fetching one (`not_available` saying so: try again in a minute).

When the user says no, `not_allowed`: ask in your chat before you try
again. When the feature is off for you, `feature_off`: the error says how
to ask for it. `expired`: nobody answered in time; `busy`: your last such
screen is still open; `too_soon`: the user left the last one unanswered a
moment ago.
