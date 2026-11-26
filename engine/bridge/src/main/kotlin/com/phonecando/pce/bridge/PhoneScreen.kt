package com.phonecando.pce.bridge

/** The phone's screen as an agent would find it: on and unlocked, off, or on behind the lock screen. */
enum class ScreenState {
  AWAKE,
  OFF,
  LOCKED,
}

/** What a wake came to: [awake], the phone is on and unlocked now; [notified], a notice told the user. */
data class WakeOutcome(val awake: Boolean, val notified: Boolean)

/**
 * The host's side of the phone's screen, in full builds: what it is now,
 * and a wake for one agent's screen request. A wake lights the screen,
 * lets Android open a lock that needs nothing (a swipe), and for one that
 * needs you (a PIN, a pattern, a fingerprint) tells you and waits up to
 * `waitMs` for the phone to be [ScreenState.AWAKE], returning early once
 * it is or you dismiss the lock screen's prompt. Nobody but you enters a
 * credential: the host only asks Android to show its own lock screen.
 */
interface PhoneScreen<C : Caller> {
  fun state(): ScreenState

  fun wake(agent: C, waitMs: Long): WakeOutcome
}
