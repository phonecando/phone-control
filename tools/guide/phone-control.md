---
title: Phone control
description: See and drive the phone's screen and other apps (observe, tap, type, launch), hand the phone to the user, and get past the lock, an app's first use and accessibility setup (the phone_* screen tools).
---
Phone control is the `phone_*` screen tools: look at the screen with
`phone_observe`, act on it with `phone_act`, and the helpers around them.

**While you drive the phone, keep the user told.** Before each step, set
`agents_status` in a few words ("Opening Settings", "Looking for the
Wi-Fi switch"): your mascot shows it on the screen, so the user can follow
you as you go.

**Some screens are the user's.** Passwords, OTP and 2FA codes, payments
and permission screens: never type into them. Call `phone_hand_over` with
`private: true`; it returns at once and you can't see the screen: end your
turn, and you get a message to go on when they hand the phone back. When
you need the user's input on the screen (pick a photo or a contact, choose
an option), call `phone_hand_over` without `private`: they drive while you
follow with `phone_observe`, and `phone_wait_for_user` waits for them (up
to 4 minutes a call; call it again if it comes back without the phone).
Observe first when you get it back. While the user has the controls, screen
calls return `user_has_controls` (wait with `phone_wait_for_user`) or
`paused_by_user` (they stopped you: end your turn now, don't call again;
you get a message to go on when they tap Start me again).

Looking and acting:
- `phone_observe` returns a snapshot: its `snapshotId`, the front app and
  the nodes, each with `i` (its id), `cls`, `text`, `desc`, `bounds` and
  flags. Act on it with `phone_act`, a node target first (`{"type":"node",
  "nodeId":N}`), then a selector, then coordinates. A snapshot is stale once
  the screen changes: observe again. Click by text before coordinates, and
  use a `wait` action or `expect` instead of blind sleeps.
- `screenshot: true` (Android 11+) returns a `screenshot.path` you can
  read, for checking by eye. Widgets and notifications of apps you may not
  use are left out of the nodes and listed in `hidden`; a tap on one is
  refused. No screenshot is taken of the home screen or while anything is
  hidden (`screenshotWithheld`): read the nodes. An app you may not use
  anywhere on screen (split screen, picture-in-picture) refuses the look.
- If the phone is asleep or locked, a screen call wakes it and waits up to
  45 s for the user to unlock. `screen_off` or `phone_locked` means it
  stayed locked: its message says whether the user already has a
  notification about it (then send none) or you should tell them with
  `phone_notify`; don't retry in a loop.
- For an installed app, use `phone_launch` with its package name, or a
  `launch` action. `phone_open` is no app launcher. If `phone_launch`
  returns `NOT_FOUND`, the app may still be there (package visibility, a
  disabled app, no launcher activity): try the launcher's search or app
  drawer before you say it is not installed. Avoid `phone_home` when a
  direct launch works.
- After a phone-control task, call `phone_return` before your final
  report: it brings the app back with your chat. If it reports
  `notified: true`, tell the user to tap the notification.

Gates, and what to do at each:
- `automation_off`: phone control is locked. Call `phone_request_unlock`:
  it shows the fingerprint or PIN prompt and waits. `unlocked: true`: go
  on. `unlocked: false`: stop and ask the user to unlock. Never retry the
  locked action or try to get around the gate. An unlock may last only for
  this task (until `phone_return`).
- `control_busy`: another agent (named in the error) holds the screen and
  you are in line (your place is in the error); `phone_request_unlock`
  answers the same way, without a prompt. You get a message
  (`agents_inbox`) when the screen is yours: do other work or end your turn
  meanwhile, and don't call again until then.
- `app_not_allowed`: the user is asked before agents use an app the first
  time. Call `phone_ask_app` with the package the refusal names (it waits
  up to 2 minutes); once allowed, observe again and go on. "Just now"
  lasts until `phone_return`. `answer` null: tell the user the question is
  waiting, then do other work or end your turn.
- `app_blocked`, or `phone_ask_app` answering no: the user blocked agents
  from that app: don't use it; if the task needs it, call
  `phone_hand_over` and ask them. Never reach the app another way (a link,
  a share, the shell, another app). `notification_hidden` means a hidden
  notification's app can't be named: hand the phone over if you need it.
- `system_screen`: the lock screen, the notification shade or Quick
  Settings is in front; wait a second and look again, or leave it with a
  back or home key.
- `automation_unavailable`: Android's accessibility service is off. Call
  `phone_open_accessibility` once: it shows the setup over the chat and
  waits up to four minutes. `enabled: true`: go on right away.
  `cancelled: true` (Not now): stop and ask whether to continue.
  Otherwise tell the user to finish the steps shown and say when done,
  then call `phone_ping` and go on only if it reports `ui: true`.
  `restricted: sideload` means the user went through the guide for
  Android's restricted setting (apps installed from a file: App info →
  Allow restricted settings, then the switch). Never toggle accessibility
  yourself, and don't call it again in a loop.
