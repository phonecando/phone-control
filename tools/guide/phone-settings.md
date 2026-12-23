---
title: Do Not Disturb, volume and brightness
description: Silence the phone, set a volume or the screen's brightness, each shown to the user with Undo, for good or until a time (phone_dnd, phone_volume, phone_brightness).
---
These change the user's phone. Change one only when the user asked for it
or a task they gave you plainly needs it ("silence the phone while I
sleep", "turn the music down"), and say in your chat what you changed and
whether it goes back, and when.

- `phone_dnd {on, until?}` turns Do Not Disturb on (priority only: the
  user's own exceptions, alarms among them, still come through) or off.
- `phone_volume {stream, level, until?}`: `stream` is `media` (music,
  videos), `ring`, `notification`, `alarm` or `call` (in a call); `level`
  is percent of that volume's range, 0 mutes. A phone has only a few
  steps per volume (often 7 to 25), so the level is rounded to one; the
  reply's `level`, `steps` and `maxSteps` say what it got.
- `phone_brightness {level | auto, until?}`: `level` is percent of the
  brightness slider as the phone draws it (its middle may be far dimmer
  than half the screen's power), and turns adaptive brightness off; `auto:
  true` hands it back to adaptive brightness. Older Android tells no app
  how its slider is drawn, so the first time the user may be asked to show
  it; if the reply has a `note`, pass it on: the slider may show another
  number than you set.

**How long it lasts.** Without `until`, a change stays until the user
changes it: nothing puts it back when your reply or your run ends. With
`until` (`"HH:MM"`, the next such time on the phone's clock, or a length
like `"45m"`, `"2h"`, `"1h30m"`; at most 24 hours) it is put back at that
time. So pass `until` when the change is for a while ("silence the phone
for an hour"), and leave it out when the user wants the setting itself
("set the brightness to half"). Put back means the value from before; a
time on top of a change without one goes back to that one's value, and a
second time on top of a first goes back to the value from before the
first. What the user set by hand after you is theirs: it is never put back
over it.

**The user sees it.** Every change posts a notification naming you, with
Undo, which puts the value back at once. A change may first ask the user
(Allow once, Always, No); `not_allowed` means No: don't try again unless
they ask in your chat. `feature_off` means the user turned this off for
you, and the error says how to ask for it. `notifications_off` means the user could not see the change or its
Undo, so nothing changed: ask them to turn the app's notifications on.

**Android's own switches.** Do Not Disturb needs "Do Not Disturb access"
and brightness needs "Modify system settings", each turned on once by
the user in Android's settings; the first call opens that page for them.
Muting the ringer or the notification volume, or raising either while the
phone is silent, may switch Do Not Disturb or the ringer mode, so it needs
Do Not Disturb access too. `android_denied` means the user left it off:
say what it is for and let them turn it on.

**Android 15 and later.** There an app cannot change the phone's own Do
Not Disturb: `phone_dnd {on: true}` turns on a mode of this app's own,
which the user sees in Settings → Modes (named after the app) and in the
status bar as Do Not Disturb. `on: false` and Undo end only that mode: if
the user turned on Do Not Disturb or another mode themselves, it stays
on, and the reply's `on` stays true.
