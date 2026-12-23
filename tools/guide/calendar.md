---
title: Alarms, timers and calendar
description: Set an alarm or a timer in the phone's clock app, read the events of the phone's calendars, and open a new event for the user to save (phone_alarm_set, phone_timer_set, phone_calendar_list, phone_calendar_add).
---
Each of these may first ask the user (Allow once, Always, No), and while
the phone shows another app the user taps a notification to go on, so a
call may take minutes. `not_allowed` means No: don't try again unless they
ask in your chat. `feature_off` means the user turned it off for you; the
error says how to ask for it.

**Alarms and timers** go to the phone's clock app, which keeps them; you
can't read, change or delete one afterwards (the user does, in the clock
app), so say in your chat what you set.

- `phone_alarm_set {hour, minute, label?, days?}`: `hour` 0-23 and
  `minute` 0-59 on the phone's clock (phone_state says its time and
  zone). Without `days` it rings once, at the next such time, today or
  tomorrow; with `days` (`mon` … `sun`) it repeats on those weekdays.
- `phone_timer_set {seconds, label?}`: a countdown, 1 second to 24 hours.
- Most clock apps take them without a screen; some show their own first,
  where the user confirms. `no_app` means no clock app on the phone takes
  them: tell the user.

**Reading the calendar.** `phone_calendar_list {from, to, calendar?}`
gives the events of every calendar the user shows, earliest first. `from`
and `to` are ISO dates (`2026-12-24`) or dates and times
(`2026-12-24T09:30`), on the phone's clock unless they carry an offset
(`+01:00`, `Z`); a date as `to` runs to the end of that day, so
`{from: "2026-12-24", to: "2026-12-24"}` is that whole day. At most 62
days a call, and at most 200 events (`truncated: true` when there were
more: ask for a shorter stretch). Each event has `title`, `start`, `end`,
`allDay`, `location` and `calendar` (its calendar's name, which
`calendar` takes to read only that one). Timed events give local times
with their offset; all-day ones give dates, `end` being their last day.
The first read asks for Android's calendar permission; `android_denied`
means the user left it off (`blocked: true`: only Android's settings turn
it on now). Read only the days a task needs; what you read goes to your
AI provider.

**A new event.** `phone_calendar_add {title, start, end?, allDay?,
location?, description?}` opens the calendar app's new event screen
filled in. The user checks it and taps Save; nothing is saved without
them, and `opened: true` only means the screen opened, so ask in your
chat whether they saved it if it matters. `end` defaults to an hour after
`start`; with `allDay: true` give dates, `end` being the last day.
