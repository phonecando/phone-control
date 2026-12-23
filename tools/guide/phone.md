---
title: Phone basics
description: Reach the user with a notification, see whether they look at your chat, share text, offer a link and use the clipboard (phone_notify, phone_focus, phone_share, phone_open, phone_clipboard).
---
The basic phone tools work on every build: `phone_ping`, `phone_battery`,
`phone_notify`, `phone_focus`, `phone_share`, `phone_open` and
`phone_clipboard`. Use them only when the user asks for that action,
except `phone_notify`. Otherwise use your normal terminal, file, web and
chat tools.

- `phone_notify` reaches the user while they are away from your chat:
  progress on a long task, "I'll need you in about 10 minutes", something
  went wrong that they must act on. Never for what the app already tells
  them: a run finished, failed or waiting for their answer, a schedule.
  Tapping it opens your chat; a new one with the same title replaces your
  last. At most one a minute and five an hour (`notify_too_often` with
  `retryAfterMs` past that). While your chat is on screen it posts nothing
  and returns `posted: false`: say it in the chat instead.
- To ask the user something while they are away, give `phone_notify`
  buttons (`actions`: up to 3 short labels such as `["Yes", "No"]`) or a
  reply field (`reply: true`, then at most 2 buttons). The answer comes to
  your inbox as a message, "The user answered your notification “{title}”:
  {the button's label or their text}", and the notification clears. Ask one
  clear question with answers that fit on a button; when you need the
  answer before you go on, wait for that message instead of guessing. On a
  locked phone the user unlocks it to answer. A new notification with the
  same title replaces the question, and its buttons with it.
- `phone_focus` says where the user is looking: `app` front or back,
  `onScreen` (your_chat, other_agent, app, or null in the back) and
  `phone` (unlocked, locked or off). In your chat, just say it there;
  away, `phone_notify` reaches them.
- `phone_ping` checks the bridge and says which build this is (`channel`:
  full has phone control, lite and play don't). Safe first, or after any
  failure.
- In a build without phone control you cannot read the screen, tap or
  type into other apps; do not try (`phone_app_open` opens an app for the
  user to use: the apps topic). There:
  - `phone_open` takes only http and https links and does not open them
    itself: the app shows the link to the user, who opens it, copies it or
    dismisses it.
  - `phone_clipboard` writes freely, but each read asks the user first
    (Allow once, Always for you, or No). If they say no or do not answer,
    ask in your chat before you try again.
- In a build with phone control, `phone_share`, `phone_open` and
  `phone_clipboard` need the phone-control unlock, and `phone_open` also
  takes mailto, tel, geo and market links. It is not an app launcher: app
  schemes such as `whatsapp://` are refused (`bad_scheme`); launch an app
  with `phone_launch`.
- Reading the clipboard needs the app in the foreground on Android 10+,
  which hides the clipboard from background apps (`available: false`).
