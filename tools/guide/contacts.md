---
title: Contacts, texts, email and calls
description: Get one phone number or email address the user picks from their contacts, open a new contact for them to save, and open a text, an email or the dialer filled in for the user to send or call (phone_contact_pick, phone_contact_add, phone_compose_sms, phone_compose_email, phone_dial).
---
These go through Android's own screens: you never read the user's
contacts, and you never send a message or place a call. The user picks,
saves, taps Send or Call, or leaves it. Each may first ask the user
(Allow once, Always, No), and while the phone shows another app the user
taps a notification to go on, so a call may take minutes; say in your
chat what you are about to open. `not_allowed` means No: don't try again
unless they ask in your chat. `feature_off` means the user turned it off
for you: the error says how to ask for it. `no_app` means no app on the phone takes it: tell the user.

**Contacts.**

- `phone_contact_pick {kind?}` opens Android's contact picker for one
  entry: `kind: "phone"` (the default) gives the one number the user
  picks, `"email"` one email address, `"any"` a contact's name alone.
  The reply is `{name, phone}` or `{name, email}`, with `type` (`mobile`,
  `home`, `work`, `work mobile`, `main`, `fax`, `pager`, `other` or the
  contact's own label), or `{cancelled:
  true}` when they backed out. Nothing else of the contact reaches you.
- `phone_contact_add {name, phone?, email?}` opens the contacts app's
  new contact screen filled in. `opened: true` only means it opened: the
  user saves it, or not.

**Texts, email and calls.** Each opens the app with everything filled in;
the reply's `opened: true` means only that it showed, never that
anything was sent, so ask in your chat if it matters.

- `phone_compose_sms {to, body}`: the messaging app with a text to one
  number.
- `phone_compose_email {to, subject?, body?, attachments?}`: a mail app's
  compose screen (the user picks the app if there are several). `to` is
  a list of 1 to 20 addresses. `attachments` are up to 10 files of your
  home (`~/…` or full paths, no links, any size the phone can copy and
  still keep 1 GB free); the mail app gets read-only copies for about an
  hour, never the files themselves.
- `phone_dial {number}`: the dialer with the number in it.

Numbers take digits, `+` at the start, spaces, `-` and parentheses, at
most 32 characters; anything else is refused. `*` and `#` always are: service codes (USSD, MMI) can
change the phone's settings, its SIM or a carrier account, and never go
through these tools. A user who wants one types it themselves.
