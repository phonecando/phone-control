---
title: Text, codes and languages on the phone
description: Read the text or the QR codes and barcodes in an image of yours and tell which language a text is in, all on the phone and offline (phone_ocr, phone_barcode_read, phone_language_id).
---
These tools run Google's ML Kit on the phone: what you hand them never
leaves it, which also makes them useful when you run on a local model.
They need Google Play services (without it: `not_available`).

- `phone_ocr {path}`: the text in an image file of yours (JPEG, PNG, WebP,
  HEIC …; Latin script: English, French, German, Spanish, Vietnamese …).
  Returns `text` (all of it, in reading order) and `blocks` (each
  paragraph-like block's `text` and `bounds`: `left`, `top`, `right`,
  `bottom` in pixels of the upright image, `width` by `height`).
- `phone_barcode_read {path}`: every QR code and barcode in an image file
  of yours, each with `text` (its raw content; `null` for a binary code,
  whose bytes come base64 in `bytes`), `display`, `format` (`qr_code`,
  `ean_13` …), `type` (`url`, `wifi`, `contact_info`, `text` …) and
  `bounds`. An empty `codes` when there is none.
- `phone_language_id {text}`: the text's language as a BCP 47 code (`en`,
  `fr`, `zh-Latn` for romanized Chinese …) with its `confidence` (0 to 1)
  and the other `candidates`; `und` when it can't tell.

Image paths are files in your home, as `~/…` or the full path you see.
Paths outside your home, `..`, and links are refused (`bad_path`);
`not_image` when the file is not an image the phone can read.
`model_loading`: Play services is fetching that tool's model the first
time; try again in a minute. `feature_off`: the user turned these off
for you; the error says how to ask for them.
