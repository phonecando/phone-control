---
title: Sensors and steps
description: List the phone's sensors and read one for a few seconds (motion, rotation, compass, air pressure, light, proximity, humidity, temperature), or read the step counter (phone_sensors_list, phone_sensor_read, phone_steps).
---
`phone_sensors_list` says what this phone has: each sensor's `type` (the
name `phone_sensor_read` takes, or Android's own name with `readable:
false`), its name, vendor, unit, range, resolution and fastest rate.
Phones differ: list first rather than assume a barometer or a
thermometer.

`phone_sensor_read {type, samples?, ms?, rateHz?}` reads one sensor for a
short while and stops at whichever comes first, `samples` readings
(at most 500) or `ms` milliseconds (at most 10000); `rateHz` is how often
Android is asked to report (1 to 200, default 50; it may report slower).
The reply has each axis's `min`, `max`, `mean` and `last`, and the
readings as `{t, v}` (`t` in ms from the first). Read as little as the
task needs: sensors cost battery.

- Continuous: `accelerometer`, `gravity` and `linear_acceleration`
  (m/s², x y z), `gyroscope` (rad/s), `magnetic_field` (µT),
  `rotation_vector` (x y z w, a unit quaternion of the phone's
  orientation), `pressure` (hPa: about 1013 at sea level, falling some
  12 hPa per 100 m up). Default: one second.
- On change: `light` (lx), `proximity` (cm; many phones report only near
  or far: 0 or the max range), `relative_humidity` (%),
  `ambient_temperature` (°C). They report when the value changes, often
  once when the read starts; an empty read means no change came within
  `ms` (default two seconds).
- `significant_motion` waits for the user to walk or ride (up to `ms`,
  default and at most 10 s) and returns `{triggered}`.

`no_sensor` means the phone lacks that sensor.

`phone_steps {since?}` reads the step counter: `count`, the steps since
the phone last started (`bootAt`), and `today {steps, since}`. The phone
counts only from its start and never says what the count was at
midnight, so `today.since` is when today's count begins: the phone's
start when that was today, else the last read kept from an earlier day
(steps late last night may count), else the first read today. To measure
a walk, keep the reply's `count` and pass it later as `since`:
`sinceCount` is the steps taken after it (null when the count went back,
as after a restart). The first read asks the user and
Android's physical activity permission; a read may ask again unless the
user said Always for you. `no_sensor` means the phone has no step
counter: say so plainly, nothing can count steps here.
