---
title: Location
description: Read where the phone is, once, as coordinates, rough or precise (phone_location). For what is near the user, local weather or time of travel.
---
`phone_location {accuracy?}` reads where the phone is, once. It does not
track: each call is one reading.

`accuracy` is `rough` (default, about a kilometre or two) or `precise`.
Ask for `precise` only when the task needs it (the nearest entrance, how
far to walk); rough answers weather, the town, what is nearby. Some
builds give rough only, and the user may allow only approximate
location: the reading then comes back with `precise: false` and a `note`
saying why. Use it as it is; do not ask again for a precise one.

A rough reply to a rough request is what was asked for, not a failure:
never say precise was unavailable. Where it can be had the `note` says
so; tell the user precise is there if they want it.

The reply is `{latitude, longitude, accuracy_m, age_s, precise, note?}`:
`accuracy_m` is how far off the point may be, `age_s` how old the fix
is. When the phone gets no new fix in time it may give its last one, a
few minutes old, and the `note` says so.

There is no street address. To name a place, look the coordinates up
with a tool or site of your own, and only if the task needs a name:
that sends them on to that service too. Keep coordinates out of files,
commits and messages unless the user asked for them there.

A read may ask the user first. When the app is not on screen, Android
gives a location only while one of its screens is up, so the user taps a
notification to share it: the call waits for them.

Errors:

- `location_off`: location is switched off on the phone; ask the user to
  turn it on (quick settings), then try again.
- `no_fix`: no fix came in time (weak signal indoors, or the screen was
  locked). Try again later, or ask the user where they are.
- `feature_off`, `not_allowed`, `android_denied`: the user has not given
  it. Say what you need it for and leave it to them.
- `expired`: nobody tapped in time; ask in your chat before you try
  again.
