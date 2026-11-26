package com.phonecando.pce.bridge

import com.phonecando.pce.gates.lease.ScreenLease

// A screen request that finds the phone asleep or locked (full builds): an
// agent never drives the lock screen. The host wakes it (PhoneScreen): it
// lights the screen, a lock that needs nothing opens, and one that needs
// you asks you with a sound and waits for you to unlock. Meanwhile the
// agent's time on the screen stands still, as for its unlock dialog
// (ScreenLease.promptOpened), so nobody drives over the lock screen and
// nobody takes the screen while you unlock; while another agent has the
// screen the caller waits in line instead and nothing is woken. After an
// unlock its time starts over and the request goes on; otherwise it gets
// 409 screen_off or phone_locked and the screen passes on. When the host's
// notice told you, the agent hears so and sends none of its own: one
// locked phone, one notification.
//
// Never woken:
// - the screen you turned off while an agent drove (the power key: the
//   host keeps the screen on while an agent drives, so it did not time
//   out), for that agent while it keeps the screen; its next run, or a
//   phone you unlocked meanwhile, starts over;
// - for a turn another agent's message started, which never takes a free
//   screen either.
// Pure: the host's screen, the lease and the agent checks are injected.
class WakeGate<C : Caller>(
  private val screen: PhoneScreen<C>,
  private val lease: ScreenLease,
  private val alive: (agentId: String) -> Boolean,
  private val startedByAgent: (agentId: String) -> Boolean,
  private val waitMs: Long = WAIT_MS,
) {
  // The agent that was driving when the screen last went off; null when nobody was.
  @Volatile private var offWhileDriving: String? = null

  /** The screen went off: you turned it off if an agent was driving. */
  fun screenWentOff() {
    offWhileDriving = lease.driver()?.agentId
  }

  /** Null when the phone is awake, or woke and was unlocked for [agent]; else the refusal. */
  fun check(agent: C): Reply? {
    val state = screen.state()
    if (state == ScreenState.AWAKE) return null
    if (offWhileDriving == agent.id && lease.holderId() == agent.id) return Reply.phoneAsleep(state, TURNED_OFF)
    if (startedByAgent(agent.id)) return Reply.phoneAsleep(state, AGENT_TURN)
    lease.promptOpened(agent.id, agent.name, alive)?.let { claim ->
      return when (claim) {
        is ScreenLease.Busy -> Reply.busy(claim.holderName, claim.retryAfterMs, claim.place)
        else -> Reply.screenRefused()
      }
    }
    var outcome = WakeOutcome(awake = false, notified = false)
    try {
      outcome = screen.wake(agent, waitMs)
    } finally {
      lease.promptClosed(agent.id, keep = outcome.awake)
    }
    if (outcome.awake) return null
    return Reply.phoneAsleep(screen.state(), if (outcome.notified) NOT_UNLOCKED_TOLD else NOT_UNLOCKED)
  }

  companion object {
    /** How long a wake waits for you to unlock, as long as phone_unlock's dialog. */
    const val WAIT_MS = 45_000L

    const val TURNED_OFF =
      "the user turned the screen off while you drove: they took the phone back. Don't try to wake it; " +
        "tell the user what is left (phone_notify), then do other work or end your turn"

    const val LOCK_SCREEN =
      "the lock screen came up during your call. Call again: the phone is woken for you and the user asked to unlock it"

    const val AGENT_TURN =
      "the phone is asleep, and a turn another agent's message started doesn't wake it; do other work or end your turn"

    const val NOT_UNLOCKED =
      "the phone is locked and nobody unlocked it in time. Tell the user with phone_notify that you need the phone, " +
        "then do other work or end your turn; don't call again in a loop"

    const val NOT_UNLOCKED_TOLD =
      "the phone is locked and nobody unlocked it in time. The user already has a notification saying you need " +
        "the phone, so don't send another: do other work or end your turn, and don't call again in a loop"
  }
}
