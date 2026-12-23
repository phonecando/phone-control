---
title: Phone state
description: Read the phone's battery, heat, network (metered or not), screen, sound route, Do Not Disturb and next alarm before a big download, a long job or a sound (phone_state).
---
`phone_state` reads the phone as it is now, in one call, with no question
to the user. Use it to decide, not to report: the user can see their
phone.

- `network.type` is `wifi`, `cellular`, `ethernet`, `other` or `none`;
  `online` says Android found a working internet connection, `metered`
  that data may cost money (mobile data, a hotspot), and `vpn` that a VPN
  carries the traffic. On a metered network, ask the user in your chat
  before a download of more than about 100 MB (a model, an image, a big
  dependency tree).
- `battery` is `{percent, charging}`; `thermal` is `none` up to
  `shutdown`. Before a long build or a model run on battery below about
  20 %, or with `thermal` at `severe` or worse, say so and offer to wait
  for the charger.
- `screen.on` and `screen.locked` say whether the user could see the
  phone now; `phone_focus` says whether they look at your chat.
- `audio` is where sound goes now: `speaker`, `wired`, `bluetooth` or
  `usb`.
- `dnd` is Do Not Disturb: `off`, `priority`, `alarms` or `silent`. While
  it is on, keep notifications to what the user must act on.
- `nextAlarm` is the next alarm the user set, as local time with its
  offset (`2026-12-23T07:00:00+05:30`), or null.

The guide's overview has a short "Now:" line of the most useful of these
(battery and charging, the network and whether it is metered, Do Not
Disturb), read when you asked for it; call `phone_state` for the rest or
a fresh look.
