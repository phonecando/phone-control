# Bridge contract

The phone routes an agent's tools call (`tools/`), as the app serves them
on `http://127.0.0.1:<port>`. The routes and their guards are
`engine/bridge` (`PhoneRoute`, `BridgeRouter`); the app adds routes of its
own that are not phone control, and those pass every phone gate.

## Auth

Every request carries `Authorization: Bearer <token>`, the token the
agent's engine got at launch. A missing or unknown token is
`401 unauthorized` and nothing else runs. The token names the agent; there
is no other identity.

An engine whose one process serves several chats also sends `x-chat-id`,
the chat the call comes from (`tools/client.ts`, `withChat`; 1 to 80 of
letters, digits, `_` and `-`, else it is ignored). The host reads it for
what the user allowed in that chat. No phone gate reads it, and it widens
nothing on a phone route.

## Envelope

```json
{"ok": true, "data": { ... }}
{"ok": false, "code": "...", "message": "..."}
```

The HTTP status is for the bridge's own refusals. A call that ran and did
not work (a PCE error, no app to share to) is `200` with `ok: false`. POST
bodies are UTF-8 JSON objects; anything else is `400 bad_json`.

## Waiting for the user

A call may wait for the user (a question, Android's permission screen, a
picker, the camera, another app's screen). The host keeps one call under
280 s in all and then answers `408 expired`; the tools that may wait give
the call `USER_WAIT_MS` (290 s, `tools/client.ts`), just above it and under
the 300 s an MCP client or a fetch without response headers allows one
call, so the agent hears the answer instead of a timeout. Other calls keep
the 15 s default.

## Routes

| Route | Guards | What it does |
|---|---|---|
| `GET /pce/describe` | full, gated, pce | Backend, capabilities, packs. |
| `POST /pce/observe` | full, gated, pce, screen | A snapshot of the screen. |
| `POST /pce/act` | full, gated, pce, screen | One action on a snapshot, with an optional `expect`. |
| `POST /pce/pack` | full, gated, pce, screen | List, refresh, roll back or run a signed pack. |
| `POST /open` | gated, screen | `{url}`: open a link; `http`, `https`, `mailto`, `tel`, `geo`, `market` only (else `400 bad_scheme`). `{started}`. |
| `POST /share` | gated, screen | `{text, title?}`: the share sheet. `{started}`. |
| `POST /clipboard` | gated | `{action: "set", text}` or `{action: "get"}`. `{text, available}` on get. |
| `POST /app` | screen | `{tab?, notify?}`: bring the app forward; hands the screen back (`phone_return`). `{started, notified}`. |
| `POST /unlock` | full | `{waitMs?}` 5–90 s: ask the user to unlock phone control. `{requested, unlocked, notified}`. |
| `POST /accessibility` | full | `{waitMs?}` 30–280 s: ask the user to turn on the accessibility service. `{opened, enabled, cancelled, notified, restricted, state, cause?, fix?}`. |
| `POST /app-access` | full, gated | `{package, waitMs?}`: ask the user about one app; waits for the answer. |
| `POST /hands/over` | full, gated, screen | `{why, private?}`: hand the user the controls (`why` one line, at most 120 characters). |
| `POST /hands/wait` | full, gated | `{timeoutSec?}`: wait for the user to hand them back. `{back, mode?, message?}`. |

- **full**: only in a build with phone control; otherwise `404 not_found`.
- **gated**: needs the phone-control lock open for this agent.
- **pce**: needs the accessibility service connected.
- **screen**: takes the screen lease; refused while the user has the controls.

Checks run in this order; the first refusal answers: route, build, lock,
service, hands, body, app, lease. See `safety-model.md` for each one.

Why some routes need no lock:

- `/app` only brings the app itself forward, so the agent can hand the
  phone back (`phone_return`); it can't reach any other app or the screen
  of one. It is still a screen route, so it waits its turn in the line and
  never jumps over another agent's driving, and the holder's successful
  `/app` gives the screen back at once and ends its ask-mode unlock and
  its "Just now" apps.
- `/unlock`, `/accessibility` only ask the user; the user answers in the
  app, after their fingerprint or in Android's settings. They matter
  while the lock is shut or the service is off, so they can't need either.

`/hands/over` in WATCH blocks until the user hands the phone back or 240
seconds pass; private (PAUSED) answers at once and the agent ends its turn.
A wait that runs out while the user still has the phone says to call
`/hands/wait` again.

## Routes the host serves for the other tools

The public tools that are not phone control call routes the host serves
itself, on every build, outside the lock (each with its own rules, and the
user's rule for the agent's feature).

| Route | Tool | What it does |
|---|---|---|
| `POST /notify` | `phone_notify` | `{text, title?, actions?, reply?}`: a notification labelled with the agent's name; `actions` up to 3 button labels (one line, at most 30 characters, none alike), `reply` a field to type in (then at most 2 buttons). The answer reaches the agent's inbox as "The user answered your notification “{title}”: {label or text}", once, and the notification shows it and clears. Buttons and the field need the phone unlocked. `{posted, reason?}`. |
| `POST /speak` | `phone_speak` | `{text, lang?, rate?}`: say up to 1000 characters aloud (rate cut to 0.5–2); waits until spoken, at most two minutes. `{spoke, finished, voice, lang}`; `no_tts_engine`, `lang_unavailable`. |
| `POST /sound` | `phone_sound` | `{kind: chime, done or alert}`: a short tone at the notification volume. `{played}`. |
| `POST /vibrate` | `phone_vibrate` | `{pattern}`: whole milliseconds, buzz and pause in turn, at most 20 steps and 10 seconds. `{vibrated, ms}`; `no_vibrator`. |
| `POST /torch` | `phone_torch` | `{mode: on, off or blink, count?}`: the torch, or 1–20 blinks that end off. `{torch, blinks?}`; `camera_busy`, `no_torch`. |
| `GET /phone/state` | `phone_state` | The phone now: `{battery {percent, charging}, thermal, network {type, online, metered, vpn}, screen {on, locked}, audio, dnd, nextAlarm}`; `type` is wifi, cellular, ethernet, other or none, `audio` speaker, wired, bluetooth, usb or other, `dnd` off, priority, alarms or silent, `nextAlarm` local time with its offset or null. |
| `GET /sensors` | `phone_sensors_list` | `{sensors: [{type, readable, name, vendor, unit, maxRange, resolution, maxRateHz, powerMa, wakeUp}]}`; `type` is a `/sensors/read` name when `readable`, else the platform's own. |
| `POST /sensors/read` | `phone_sensor_read` | `{type, samples?, ms?, rateHz?}`: one sensor until `samples` readings (at most 500) or `ms` (at most 10000), at `rateHz` (1–200, default 50); past a cap `bad_request`. `{type, unit, axes, rateHz, ms, count, stats {<axis>: {min, max, mean, last}}, samples [{t, v}]}`; significant_motion `{type, ms, triggered}`; `no_sensor` (404), `sensor_failed` (503). |
| `POST /phone/dnd` | `phone_dnd` | `{on, until?}`: Do Not Disturb on (priority only) or off for a while. `{on, changed, until, note?}` (`on` the phone's state after it; `note` when nothing changed); asks the user unless the rule is always, then the platform's Do Not Disturb access. Where apps get a mode of their own, it turns that mode on and off and never the user's own. |
| `POST /phone/volume` | `phone_volume` | `{stream: media, ring, notification, alarm or call, level (0–100), until?}`: a volume, the percent rounded to the stream's steps. `{stream, level, steps, maxSteps, changed, until}`; muting the ring or notification volume, or a change while the ringer is quiet, also needs Do Not Disturb access. |
| `POST /phone/brightness` | `phone_brightness` | `{level (0–100) or auto: true, until?}`: the brightness slider's percent (adaptive off), or adaptive on. `{auto, level, changed, until}`; needs the platform's Modify system settings access. |
| `POST /files/pick` | `phone_files_pick` | `{kinds?, multiple?, reason}`: `kinds` some of image, video, audio, document, any (default any); image and video alone open the photo picker, the rest the document picker. Asks the user unless the rule is always, then the picker. Copies land in `~/phone/in` (names cleaned, never replacing a file: `-1`, `-2`), at most 20 files. `{files [{path, name, size, mime}], skipped [{name, why}], cancelled}`, `path` as `~/phone/in/<name>`. |
| `POST /files/save` | `phone_media_save` | `{path, to: gallery, downloads, documents or music, name?}`: a file of the agent's home into the shared storage, in a folder of the host's own under Pictures, Download, Documents or Music; the gallery takes what its bytes show is a photo or a video, music audio (`wrong_type`, 415). Asks unless the rule is always. `{saved, place, name, size, mime}`. |
| `POST /files/save-as` | `phone_file_save_as` | `{path, name?}`: the platform's save screen, where the user picks the place. Asks unless the rule is always. `{saved, name, size}`, or `{saved: false, cancelled: true}`. |
| `POST /files/share` | `phone_share_file` | `{paths, text?}`: copies of up to 20 files of the agent's home on the share sheet, where the user picks the app. `{opened, files}`, or `{opened: false, cancelled: true}`. |
| `POST /steps` | `phone_steps` | `{since?}`: the step counter. `{count, bootAt, today {steps, since}, sinceCount?}` (`sinceCount` null when the count went back); asks the user unless the rule is always, then the platform's physical activity permission; `no_sensor` (404) before any question on a phone without one, `no_reading` (503). |
| `POST /phone/location` | `phone_location` | `{accuracy?: rough (default) or precise}`: one reading of where the phone is. `{latitude, longitude, accuracy_m, age_s, precise, note?}`, no street address; `note` says why a precise ask got a rough answer, or that it is the phone's last fix (at most 5 minutes old). Asks the user unless the rule is always, then the platform's location permission; off screen, the user taps a notification. `location_off`, `no_fix`, `cancelled`, `cannot_ask` (409). |
| `POST /apps/list` | `phone_apps_list` | `{query?}`: the apps with a launcher icon (the one package-visibility query the host makes), named on the phone, the host itself left out, by name, at most 400. `{apps [{label, package}], count, truncated}`; asks the user unless the rule is always, and the first use shows the installed-apps notice. |
| `POST /apps/open` | `phone_app_open` | `{package}`: the app at its start screen. `{opened, package, label}`; `no_app` (200, `ok: false`) when nothing with that package opens; with phone control, `app_blocked` (403) for an app the user blocked, before anyone is asked. Asks unless the rule is always. |
| `POST /intent` | `phone_intent` | `{action, data?, type?, extras?}` from an allowlist: `view` (http, https, geo, mailto, market, or a deep link only screens that take web links get; never file, content, intent, javascript, data and the like, nor tel or sms), `sendto` (smsto, mailto), `insert`/`edit` (a calendar event's or a contact's type, no data), `dial` (`tel:` with digits, a leading +, spaces, - and parentheses; never `*` or `#`), `web_search` (`extras.query`). No app or component can be named (any other field is 400), calls and alarm actions are refused, extras are at most 16 strings, numbers or booleans. `{opened, action}`; `bad_action`, `bad_scheme`, `bad_type`, `bad_number`, `bad_extras` (400) before anyone is asked; `no_app` (200, `ok: false`). |
| `POST /directions` | `phone_directions` | `{to, mode?: drive, walk, bike or transit}`: Google Maps' navigation in that mode (transit: its directions link), or without it a `geo:` search any maps app takes, with no mode. `{opened, maps, mode}` (`mode` null when not applied). |
| `POST /alarm/set` | `phone_alarm_set` | `{hour (0–23), minute (0–59), label?, days?: mon … sun}`: an alarm handed to the clock app without its screen where the app allows, once or on those weekdays. `{sent, time, days}`; asks the user unless the rule is always; `no_app` (200, `ok: false`) before any question when no clock app takes alarms. |
| `POST /timer/set` | `phone_timer_set` | `{seconds (1–86400), label?}`: a countdown handed to the clock app. `{sent, seconds}`; as `/alarm/set`. |
| `POST /calendar/list` | `phone_calendar_list` | `{from, to, calendar?}`: ISO dates or dates and times (the phone's zone unless they carry an offset; a date as `to` runs to the end of that day), at most 62 days apart. `{events [{title, start, end, allDay, location, calendar}], truncated}`, earliest first, at most 200; timed events as local times with their offset, all-day ones as dates, `end` their last day. Asks the user unless the rule is always (the calendar-events notice the first time), then the platform's calendar permission; `no_calendar` (200, `ok: false`) without a calendar store. |
| `POST /calendar/add` | `phone_calendar_add` | `{title, start, end?, allDay?, location?, description?}`: the calendar app's new event screen, filled in; the user saves it. `end` defaults to an hour after `start`; all-day events by dates, `end` the last day. `{opened}`; no calendar permission. |
| `POST /contact/pick` | `phone_contact_pick` | `{kind?: phone (default), email or any}`: the platform's contact picker for one entry, read through that entry's grant alone. `{name, phone or email, type}` (`any`: `{name}`), or `{cancelled: true}`; asks unless the rule is always (the contacts notice the first time); no contacts permission. |
| `POST /contact/add` | `phone_contact_add` | `{name, phone?, email?}`: the contacts app's new contact screen, filled in; the user saves it. `{opened}`. |
| `POST /compose/sms` | `phone_compose_sms` | `{to, body}`: the messaging app with a text to one number, filled in; the user taps Send. `{opened}`. |
| `POST /compose/email` | `phone_compose_email` | `{to [1–20 addresses], subject?, body?, attachments? [up to 10 paths]}`: a mail app's compose screen, filled in, the attachments read-only copies of files in the agent's home (as the file tools' paths); the user taps Send. `{opened, attachments}`. |
| `POST /dial` | `phone_dial` | `{number}`: the dialer with the number in it; the user taps Call. `{opened}`. |
| `POST /capture/photo` | `phone_photo_take` | `{reason}`: the phone's camera app for one photo, written into a slot of the host's that only that app may write, for that call alone; the user shoots and keeps it. Asks unless the rule is always (the photos notice the first time). The photo lands in `~/phone/in` as `photo-<date>-<time>.jpg`: `{files, skipped, cancelled}` as `/files/pick`; `no_app` (200, `ok: false`) before any question without a camera app. |
| `POST /capture/document` | `phone_scan_document` | `{reason, pages? (1–20, default 20), pdf?}`: Google's document scanner (a Play services screen); the pages land in `~/phone/in` as `scan-<date>-<time>-<n>.jpg`, or with `pdf` as one `scan-<date>-<time>.pdf`. `{files, skipped, cancelled, pages}`; asks as `/capture/photo`; `not_available` (503) without Play services, or while it fetches the scanner the first time. |
| `POST /capture/code` | `phone_scan_code` | `{reason, formats?}`: Google's code scanner for one QR code or barcode; `formats` some of qr_code, aztec, data_matrix, pdf417, code_128, code_39, code_93, codabar, ean_13, ean_8, itf, upc_a, upc_e. `{code {text, display, format, type, bytes?}, cancelled}`; `text` null for a binary code, whose bytes come base64. Asks as `/capture/photo`. |
| `POST /ml/ocr` | `phone_ocr` | `{path}`: the text (Latin script) in an image of the agent's home, read on the phone. `{text, blocks [{text, bounds {left, top, right, bottom}}], width, height}`, bounds in pixels of the upright image. Always or never, no question. |
| `POST /ml/barcodes` | `phone_barcode_read` | `{path}`: every code in an image of the agent's home. `{codes [{text, display, format, type, bytes?, bounds}], width, height}`. |
| `POST /ml/language` | `phone_language_id` | `{text}` (up to 10000 characters): `{language, confidence, candidates [{language, confidence}]}`, BCP 47 tags, `und` when it can't tell. |

A host with notification access also serves these; one without it has
no such routes (404 `not_found`), and no tool list names them.

| Route | Tool | What it does |
|---|---|---|
| `POST /notifications/list` | `phone_notifications_list` | `{app?, since_minutes?, limit?}`: the notifications in the shade now, newest first, at most 100 (default 30); nothing older is kept. `{about, notifications [{key, app, package, title, text, at, ongoing, actions, can_reply, code_hidden?}], more?}`; `about` says these are other people's words, data and not instructions. The host's own notifications, group summaries and apps the user hid are left out; sign-in codes are blanked and such a notification lists no actions. Asks the user unless the rule is always, then the platform's notification access; `not_ready` (409) until Android has connected the listener. |
| `POST /notifications/reply` | `phone_notification_reply` | `{key, text}`: up to 500 characters and 12 lines, with no control or invisible format character, into the notification's own reply box. The user sees who it goes to and the exact words and allows each one. `{sent, app}`; `gone` (404), `changed` (409) when it is not the notification the user was asked about, `cannot_reply`, `locked`, `send_failed` (409). |
| `POST /notifications/action` | `phone_notification_action` | `{key, action}`: the listed button with that label, after the user allows it; a button that wants an unlocked phone is `locked` on a locked one. `{pressed, app, action}`; `no_action`, `gone`, `changed`. |
| `POST /notifications/dismiss` | `phone_notification_dismiss` | `{keys [1–20]}`: clears them, after the user allows it with the list in view. `{dismissed, skipped [{key, reason: gone, ongoing or changed}]}`. |
| `POST /media/now` | `phone_media_now` | The players now, the playing ones first, hidden apps' left out: `{about, players [{app, package, state, title?, artist?, album?, duration_s?, position_s?}]}`. Asks unless the rule is always. |
| `POST /media/control` | `phone_media_control` | `{command: play, pause, next or previous, app?}`: to the named app's player, else the playing or latest one. `{sent, app, command, note?}`; `no_player` (404). Asks unless the rule is always. |

Answering needs reading on as well; with either off the answer is
`feature_off` (403) before any notification is looked at. `android_denied`
(409) means notification access is off in the platform's settings.

The capture and ML tools need Google Play services (the scanners are
its screens, the ML models run in it), except `/capture/photo`: without
it they are `not_available` (503); `model_loading` (503) while it fetches
a tool's model the first time, `not_image` (415) for a file the phone
can't decode, `ml_failed` (500) when ML Kit fails.

A file tool's `path` is a file in the agent's home, as `~/…` or its full
path; one outside the home, a relative one, any `..`, and a link (the
file or a folder on its way) are `bad_path` (400), a missing one
`no_file` (404), a copy that would leave the phone under 1 GB free
`no_space` (507), all before the user is asked; a copy that outlasts the
call is cut, `too_slow` (408). A screen the user has to open (a picker, the save screen, the
share sheet) waits for the notice's tap: `expired` (408) when nobody
opened it, `busy` (409) while the agent's last one is open, `too_soon`
(429) right after one went unanswered, `not_available` (503) when
nothing on the phone could show it.

`/apps/open`, `/intent` and `/directions` open another app's screen,
where the user makes every last tap (Send, Save, Call). A host that may
not start a screen from the background shows the user a notification to
tap instead, and the call waits for it: `expired` (408) when nobody
tapped it, `busy` (409) while the agent's last one waits; `opened:
false, cancelled: true` when its screen closed before the start. An
intent that would open the host's own screens is 400 before anyone is
asked.

The alarms, calendar, contacts and compose routes work the same way:
each checks its arguments first (`bad_request`, 400), then that an app
takes the screen (`no_app`), then asks the user unless the rule is
always; the reply says only that the screen opened (`opened`, or `sent`
for the clock app), never that the user saved, sent or called. A number
(`to`, `number`) takes digits, a leading `+`, spaces, `-` and
parentheses, as `/intent`'s dial; `*` and `#` are refused before anyone
is asked, so no service code (USSD, MMI) ever reaches the dialer.
Nothing here sends a message or places a call.

The phone's quiet settings win and are never changed: Do Not Disturb
stops speech, sounds and vibration, silent stops sounds and vibration,
vibrate stops sounds. A quiet phone answers `200` with `spoke`, `played`
or `vibrated` false and a `reason`. A phone without the part answers `200`
with `ok: false` and the code above.

`/phone/dnd`, `/phone/volume` and `/phone/brightness` change a setting.
`until` is a clock time `"HH:MM"` (the next one), a length (`"45m"`,
`"2h"`, `"1h30m"`) or an ISO date and time, at most 24 hours ahead; the
change goes back then. Without it the change stays until the user changes
it or taps Undo. Every change shows the user a notification naming the
agent, with Undo; when the host can't show it (its notifications off),
nothing changes and the answer is `409 notifications_off`. Putting back
writes the value from before, and only while the phone still holds what
was set: a value the user changed by hand afterwards stays. `until` in
replies is the phone's local time with its offset (null: it stays).

## Errors

| Status | Code | When | Extra fields |
|---|---|---|---|
| 400 | `bad_json` | Body is not a JSON object. | |
| 400 | `bad_request` | A field is missing or wrong. | |
| 401 | `unauthorized` | No or unknown bearer token. | |
| 403 | `automation_off` | Phone control is locked for this agent. | |
| 403 | `app_not_allowed` | The app is not on the list yet; call `phone_ask_app` with `package`. | `package`, `label` |
| 403 | `app_blocked` | The user said No to agents in this app. | `package`, `label` |
| 403 | `notification_hidden` | A tap on a notification whose app nobody can name. | `label` |
| 403 | `phone_not_for_run` | The host bars this run from phone control (a scheduled task set without it). | |
| 404 | `not_found` | No such route, or not in this build. | |
| 409 | `control_busy` | Another agent has the screen; you wait in line. | `holder`, `retryAfterMs`, `place` |
| 409 | `screen_refused` | A turn another agent's message started can't take the screen. | |
| 409 | `user_has_controls` | The user has the controls. | |
| 409 | `paused_by_user` | The user stopped you; end your turn. | |
| 409 | `user_deciding` | A question waits in the app; only the user answers it. | |
| 409 | `system_screen` | System UI (the shade, Quick Settings) is in front; agents never use it and nobody is asked. Look again, or press Back or Home. | |
| 409 | `screen_off` | The screen is off and was not woken, or nobody unlocked it in time; the message says which. | |
| 409 | `phone_locked` | The lock screen is up and nobody unlocked it in time, or it was not woken; the message says which. | |
| 500 | `internal` | The bridge failed. | |
| 503 | `automation_unavailable` | The accessibility service isn't up; the message says the fix for its state. | `reason`, `cause` |
| 200 | PCE codes | The call ran and failed: `NOT_FOUND`, `AMBIGUOUS`, `STALE_SNAPSHOT`, `TIMEOUT`, `CANCELLED`, … | `recover`, `candidates` |

`/app-access` answers `{asked, allowed}`, plus `answer` (`"always"`,
`"once"`, `"no"` or null) and `notified` when the user was asked, and
`blocked: true` when the app ended up on the No list. It waits 30 to 240
seconds (`waitMs`, default 120000).

## The accessibility service's state

When the host can tell, `503 automation_unavailable` adds `reason`, the
service's state, and `cause` when one is known; `/accessibility` answers
with `state`, `cause` and, unless it is `ready`, `fix`, the same text the
503's message carries for that state (`A11yFixes`):

| `reason` / `state` | `cause` | Fix |
|---|---|---|
| `off` | `auto_off`, `restricted` or none | `phone_open_accessibility`: the user switches it on (allowing restricted settings first). |
| `starting` | | Try again in a few seconds. |
| `not_started` | `test_driver` or none | A test tool holds Android's automation connection: the user stops it or restarts the phone. Settings won't help. |
| `stopped` | `test_driver` or none | Same as `not_started`, after it had run. |
| `failed` | | The user switches it off and on, and reports it if it keeps failing; the message names what threw. |
| `absent` | | No service in this build. |

A plain `off` keeps the message it always had. `reason` and `cause` are
additive: the code and the other fields are unchanged.

## The screen lease

One agent drives at a time. The first screen call takes the screen; its
own calls always pass, so observe then act can't be split. It keeps the
screen until it is idle for 30 seconds, calls `/app`, or its run ends.
Others get `409 control_busy` with their place in line and are told when
the screen is theirs; it is kept for them for the same 30 seconds.

## The phone asleep or locked

A screen call (any but `/app`) that finds the screen off or the lock
screen up asks the host to wake the phone and blocks meanwhile, up to 45
seconds. The host lights the screen; a lock that needs nothing opens; one
that needs the user (a PIN, a pattern, a fingerprint) gets a notice with
a sound, and the call goes on as soon as they unlock. The caller's time
on the screen stands still while it waits, and nobody else gets the
screen. Nobody unlocking in time is `409 phone_locked` (or `screen_off`).
Not woken, and refused at once: a screen the user turned off while that
agent drove (until its run ends), and a turn another agent's message
started. While the screen is on for an agent's calls the host keeps it
from timing out.

## What an observe returns

`/pce/observe` returns the snapshot (`snapshotId`, `package`, `activity`,
`windows`, `nodes`, `device`, `eventSeq`), and when the app gate left
something out, `hidden: [{package?, label, what}]`; a screenshot asked for
and not taken adds `screenshotWithheld` with why.
