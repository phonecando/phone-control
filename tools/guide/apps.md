---
title: Apps, intents and directions
description: List the apps the user can open and open one, hand another app a link, a message, a calendar event, a contact or a number to dial, and show directions in a maps app (phone_apps_list, phone_app_open, phone_intent, phone_directions).
---
These open another app's screen for the user. Nothing is sent, saved,
bought or called by them alone: the user sees the app and makes every
last tap (Send, Save, Call). Use them when the user asks for it or a task
they gave you plainly needs it, and say in your chat what you opened.

- `phone_apps_list {query?}` lists the apps with a launcher icon, as
  `{label, package}` by name; `query` keeps those whose name or package
  contains it. The first list tells the user that their app names go to
  you and your AI provider, so list only when a task needs it, and prefer
  a `query`.
- `phone_app_open {package}` opens one at its start screen. `no_app`: no
  app with that package can be opened (look it up with
  `phone_apps_list`). `app_blocked`: the user blocked agents from it; don't
  try another way.
- `phone_directions {to, mode?}`: `to` is an address, a place name or
  `"lat,lng"`; `mode` is `drive` (default), `walk`, `bike` or `transit`.
  With Google Maps on the phone it opens directions in that mode
  (`maps: true`); otherwise any maps app gets the place and the mode is
  not applied (`mode: null`).

**phone_intent** hands an intent to whichever app takes it, from a fixed
list. It never names an app or a component; Android or the user picks.

| action | data | type | extras |
|---|---|---|---|
| `view` | an `http`, `https`, `geo`, `mailto` or `market` link, or an app's deep link (`spotify:…`) | optional | optional |
| `sendto` | `smsto:<number>` or `mailto:<address>` | none | `sms_body`, `android.intent.extra.SUBJECT`, `android.intent.extra.TEXT` |
| `insert`, `edit` | none | `vnd.android.cursor.dir/event` (calendar), `vnd.android.cursor.dir/raw_contact` (contact), or their `item` forms | the fields, e.g. `title`, `beginTime` (ms), `name`, `phone`, `email` |
| `dial` | `tel:<number>`, or none for an empty dialer | none | none |
| `web_search` | none | none | `query` |

- Refused: `file:`, `content:`, `intent:`, `javascript:` and `data:` URIs,
  `tel:` in `view` (use `dial`), a number with `*` or `#` (codes the
  dialer would run), any action not above, calls (`dial` only fills the
  number in), and alarms and timers (`phone_alarm_set`, `phone_timer_set`).
- `extras`: at most 16, each a string, a number or a boolean. A whole
  number that fits an int is sent as one, a larger one as a long (times in
  ms since 1970).
- An app's deep link reaches only screens that app opens from web links.
- `no_app`: no app on the phone takes it; `bad_action`, `bad_scheme`,
  `bad_type`, `bad_number`, `bad_extras`: the message says what the list
  takes.

**Asking and the background.** Each use may ask the user first (Allow
once, Always, No); `not_allowed` means No: don't try again unless they ask
in your chat, and `feature_off` means the user turned it off for you: the
error says how to ask for it.
When the phone can't bring a screen up at once (the app hosting you is in
the background), the user gets a notification to tap, and the call waits
up to 2 minutes: `expired` means they did not tap it; say in your chat
what is waiting for them.
