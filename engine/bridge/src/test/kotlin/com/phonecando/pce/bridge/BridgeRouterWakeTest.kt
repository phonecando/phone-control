package com.phonecando.pce.bridge

import com.phonecando.pce.gates.controllock.unlockedLock
import com.phonecando.pce.gates.lease.ScreenLease
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

// The phone asleep or locked (WakeGate) and a run barred from the phone,
// as the router meets them.
class BridgeRouterWakeTest {
  private class FakeScreen : PhoneScreen<TestCaller> {
    var state = ScreenState.AWAKE

    // What the user does while the phone waits: the state after the wake.
    var afterWake = ScreenState.AWAKE
    val woken = mutableListOf<String>()

    // The lease as it is while the wake waits.
    var during: () -> Unit = {}

    // Whether the host's notice told the user.
    var notifies = true

    override fun state() = state

    override fun wake(agent: TestCaller, waitMs: Long): WakeOutcome {
      woken += agent.id
      during()
      state = afterWake
      return WakeOutcome(awake = state == ScreenState.AWAKE, notified = notifies)
    }
  }

  private var now = 0L
  private val lock = unlockedLock { now }
  private val dir = FakeDirectory(agent("a1"), agent("a2"))
  private val lease = ScreenLease(30_000) { now }
  private val screen = FakeScreen()
  private val handled = mutableListOf<String>()
  private val echo: RouteHandler<TestCaller> = { call ->
    handled += "${call.agent.id} ${call.route.path}"
    Reply.ok(JSONObject())
  }
  private val agentTurns = mutableSetOf<String>()
  private val barred = mutableSetOf<String>()

  private fun router(full: Boolean = true) = BridgeRouter(
    full,
    { null },
    lock,
    lease,
    { dir.get(it) != null },
    ALL_ROUTES.associateWith { echo },
    ALL_ROUTES,
    startedByAgent = { it in agentTurns },
    phoneScreen = screen,
    runBarsPhone = { it in barred },
  )

  private fun a(i: Int) = dir.records[i]

  private fun code(reply: Reply) = JSONObject(reply.body).optString("code")

  @Test fun anAwakePhoneIsNeverWoken() {
    assertEquals(200, router().handle(a(0), "POST", "/open", "{}").status)
    assertEquals(emptyList<String>(), screen.woken)
  }

  @Test fun aLockedPhoneIsWokenAndTheRequestGoesOnOnceUnlocked() {
    screen.state = ScreenState.LOCKED
    // Nobody else takes the screen while the user unlocks.
    screen.during = { assertEquals(409, router().handle(a(1), "POST", "/open", "{}").status) }
    assertEquals(200, router().handle(a(0), "POST", "/open", "{}").status)
    assertEquals(listOf("a1"), screen.woken)
    assertEquals(listOf("a1 /open"), handled)
    assertEquals("a1", lease.holderId())
  }

  @Test fun nobodyUnlockingRefusesAndPassesTheScreenOn() {
    screen.state = ScreenState.OFF
    screen.afterWake = ScreenState.LOCKED
    val reply = router().handle(a(0), "POST", "/open", "{}")
    assertEquals(409, reply.status)
    assertEquals("phone_locked", code(reply))
    assertEquals(emptyList<String>(), handled)
    screen.afterWake = ScreenState.OFF
    assertEquals("screen_off", code(router().handle(a(1), "POST", "/open", "{}")))
    assertEquals(listOf("a1", "a2"), screen.woken)
  }

  @Test fun anAgentToldTheUserWasNotifiedSendsNoNoticeOfItsOwn() {
    screen.state = ScreenState.LOCKED
    screen.afterWake = ScreenState.LOCKED
    val told = router().handle(a(0), "POST", "/open", "{}")
    assertEquals(WakeGate.NOT_UNLOCKED_TOLD, JSONObject(told.body).optString("message"))
    screen.notifies = false
    val untold = router().handle(a(0), "POST", "/open", "{}")
    assertEquals(WakeGate.NOT_UNLOCKED, JSONObject(untold.body).optString("message"))
  }

  @Test fun anotherAgentsDrivingMeansWaitingInLineNotWaking() {
    val r = router()
    assertEquals(200, r.handle(a(0), "POST", "/open", "{}").status)
    screen.state = ScreenState.LOCKED
    assertEquals("control_busy", code(r.handle(a(1), "POST", "/open", "{}")))
    assertEquals(emptyList<String>(), screen.woken)
  }

  @Test fun theScreenTurnedOffWhileDrivingIsNotWokenForThatAgent() {
    val r = router()
    assertEquals(200, r.handle(a(0), "POST", "/open", "{}").status)
    r.screenWentOff()
    screen.state = ScreenState.LOCKED
    val reply = r.handle(a(0), "POST", "/open", "{}")
    assertEquals("phone_locked", code(reply))
    assertEquals(WakeGate.TURNED_OFF, JSONObject(reply.body).optString("message"))
    assertEquals(emptyList<String>(), screen.woken)
    // Its run ended: the next one wakes the phone again.
    lease.runEnded("a1")
    assertEquals(200, r.handle(a(0), "POST", "/open", "{}").status)
    assertEquals(listOf("a1"), screen.woken)
  }

  @Test fun theScreenTimingOutWithNobodyDrivingIsWokenLater() {
    val r = router()
    assertEquals(200, r.handle(a(0), "POST", "/open", "{}").status)
    now += 31_000
    r.screenWentOff()
    screen.state = ScreenState.OFF
    assertEquals(200, r.handle(a(0), "POST", "/open", "{}").status)
    assertEquals(listOf("a1"), screen.woken)
  }

  @Test fun anAgentsTurnNeverWakesThePhone() {
    agentTurns += "a1"
    screen.state = ScreenState.OFF
    val reply = router().handle(a(0), "POST", "/open", "{}")
    assertEquals("screen_off", code(reply))
    assertEquals(emptyList<String>(), screen.woken)
  }

  @Test fun handingThePhoneBackWakesNothing() {
    screen.state = ScreenState.OFF
    assertEquals(200, router().handle(a(0), "POST", "/app", "{}").status)
    assertEquals(emptyList<String>(), screen.woken)
  }

  @Test fun routesOffTheScreenNeverWake() {
    screen.state = ScreenState.OFF
    assertEquals(200, router().handle(a(0), "POST", "/clipboard", "{}").status)
    assertEquals(200, router().handle(a(0), "POST", "/notify", "{}").status)
    assertEquals(emptyList<String>(), screen.woken)
  }

  @Test fun liteNeverChecksTheScreen() {
    screen.state = ScreenState.OFF
    barred += "a1"
    assertEquals(200, router(full = false).handle(a(0), "POST", "/open", "{}").status)
    assertEquals(emptyList<String>(), screen.woken)
  }

  @Test fun aBarredRunGetsNoPhoneControlAtAll() {
    barred += "a1"
    screen.state = ScreenState.OFF
    for (path in listOf("/open", "/share", "/clipboard", "/unlock", "/accessibility", "/app-access", "/pce/observe", "/hands/over")) {
      val reply = router().handle(a(0), "POST", path, "{}")
      assertEquals(path, 403, reply.status)
      assertEquals(path, "phone_not_for_run", code(reply))
    }
    assertEquals(emptyList<String>(), screen.woken)
    assertNull(lease.holderId())
    // What is not phone control still works, and other agents drive.
    assertEquals(200, router().handle(a(0), "POST", "/notify", "{}").status)
    assertEquals(200, router().handle(a(0), "POST", "/app", "{}").status)
    screen.state = ScreenState.AWAKE
    assertEquals(200, router().handle(a(1), "POST", "/open", "{}").status)
  }
}
