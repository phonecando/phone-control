---
title: Files and photos
description: Get files and photos from the user's phone into ~/phone/in, save your files into the phone's gallery, Downloads, Documents or Music or where the user picks, and share files to another app (phone_files_pick, phone_media_save, phone_file_save_as, phone_share_file).
---
Four tools move files between the phone and your home. Each one waits for
the user (a question first, then Android's picker, save screen or share
sheet), so call it only when the task needs it, say in your chat what you
are about to ask for, and expect a wait of minutes.

- `phone_files_pick {kinds, multiple, reason}`: the user picks files.
  `kinds` is a list of `image`, `video`, `audio`, `document` or `any`
  (default `any`); image and video alone open the photo picker, anything
  else the file picker. `reason` is one line the user reads: say what the
  files are for. Copies land in `~/phone/in/`, each under its own name
  cleaned of anything unsafe (no folders, no leading dot), with `-1`, `-2`
  added rather than replacing a file already there. The reply lists
  `files` (`path` as `~/phone/in/<name>`, `name`, `size`, `mime`),
  `skipped` (with why: not enough free space, out of time, over 20 files,
  unreadable) and
  `cancelled` when the user backed out. Every agent of your machine can
  read `~/phone/in`: move a file elsewhere if it is only yours, and
  delete what you no longer need.
- `phone_media_save {path, to, name}`: saves one of your files into the
  phone's shared storage, in a folder of the app's own under Pictures
  (`gallery`: photos and videos only, checked by their content), Download
  (`downloads`), Documents (`documents`) or Music (`music`: audio only).
  The user sees it at once in their Gallery or Files app. A file of the
  same name there gets a number; the reply's `place` and `name` say where
  it went.
- `phone_file_save_as {path, name}`: Android's save screen, where the user
  picks the folder or cloud drive and may change the name. `cancelled`
  when they back out.
- `phone_share_file {paths, text}`: Android's share sheet with your files
  (and text), where the user picks the app: a chat, mail, a drive. The
  reply says the sheet opened, not what the user did with it.

Paths are files in your home, as `~/…` or the full path you see. Paths
outside your home, `..`, and links (a file or a folder on the way that
is a symlink) are refused (`bad_path`); copy the file into your home
first.

There is no size limit on a file, but the phone must keep 1 GB free: a
copy that would leave less is refused (`no_space`), so ask the user to
free some space. A copy must also end within the call (under 5 minutes,
the time the user takes to answer and pick included): one that doesn't is
cut (`too_slow`, or listed in `skipped`). Either way nothing of that file
is kept, so send fewer or smaller files rather than the same call again.

When the user says no, `not_allowed`; when the feature is off for you,
`feature_off`: the error says how to ask for it. `expired`: nobody
answered in time.
