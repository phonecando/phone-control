---
title: Speech, sounds, vibration and torch
description: Get the user's attention away from the screen by saying something aloud, playing a short sound, vibrating or flashing the torch (phone_speak, phone_sound, phone_vibrate, phone_torch).
---
These tools reach a user who is near the phone but not looking at it.
Use them when the user asked for it ("tell me out loud when the tests
pass", "buzz when it's done") or when a long task they wait for ends.
Never to chat: one signal per event, then say the details in your chat or
with `phone_notify`. Check `phone_focus` first: when your chat is on
screen, just say it there.

- `phone_speak` says `text` (up to 1000 characters) with the phone's
  text-to-speech voice and returns once it is spoken (`finished: false`
  if it was still speaking after the wait). Keep it to a sentence or two.
  Give `lang` (a BCP 47 tag such as `en-US`, `de`, `hi-IN`) when the text
  is not in the phone's language; `rate` from 0.5 to 2 (1 is normal).
  `no_tts_engine`: the phone has no speech engine; `lang_unavailable`: its
  engine lacks that language, so say it in another or use a sound.
- `phone_sound` plays a short `chime`, `done` or `alert` at the phone's
  notification volume. It never changes the volume.
- `phone_vibrate` buzzes in a `pattern` of milliseconds: buzz, pause,
  buzz, ... (`[400]`, `[200, 100, 200]`). At most 20 steps and 10 seconds.
- `phone_torch` turns the torch `on` or `off`, or `blink`s it `count`
  times (1 to 20; it ends off). A torch you turn on stays on: turn it off
  when it has done its job. `camera_busy` means another app has the camera
  now.
- The phone's quiet settings win. While Do Not Disturb is on, nothing is
  said, played or vibrated; on silent, nothing plays or vibrates (on
  vibrate, vibration still works). The tool returns `spoke`, `played` or
  `vibrated` false with the reason: do not try another signal to get
  around it, use `phone_notify` instead.
