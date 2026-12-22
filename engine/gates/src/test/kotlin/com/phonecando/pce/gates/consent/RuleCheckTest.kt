package com.phonecando.pce.gates.consent

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

// The one shared check: levels and extras only where the spec offers them.
class RuleCheckTest {
  private val askAlways = ConsentSpec(setOf(Level.ASK, Level.ALWAYS), default = Level.ASK)
  private val every = ConsentSpec(Level.entries.toSet(), extras = Extra.entries.toSet(), default = Level.ASK)

  private fun check(spec: ConsentSpec, rule: Rule) = RuleCheck.validate(spec, rule)

  @Test fun offeredLevelsPass() {
    assertNull(check(askAlways, Rule(Level.ASK)))
    assertNull(check(askAlways, Rule(Level.ALWAYS)))
  }

  @Test fun aLevelNotOfferedIsRejected() {
    assertEquals(RuleCheck.Problem.LEVEL_NOT_OFFERED, check(askAlways, Rule(Level.NEVER)))
  }

  @Test fun extrasNotOfferedAreRejected() {
    assertEquals(RuleCheck.Problem.UNTIL_NOT_OFFERED, check(askAlways, Rule(Level.ALWAYS, until = 5)))
    assertEquals(RuleCheck.Problem.ONLY_NOT_OFFERED, check(askAlways, Rule(Level.ALWAYS, only = setOf("a"))))
    assertEquals(RuleCheck.Problem.CAP_NOT_OFFERED, check(askAlways, Rule(Level.ALWAYS, cap = 3)))
    // Each extra needs its own offer.
    val untilOnly = ConsentSpec(setOf(Level.ALWAYS), extras = setOf(Extra.UNTIL), default = Level.ALWAYS)
    assertNull(check(untilOnly, Rule(Level.ALWAYS, until = 5)))
    assertEquals(RuleCheck.Problem.CAP_NOT_OFFERED, check(untilOnly, Rule(Level.ALWAYS, until = 5, cap = 1)))
  }

  @Test fun offeredExtrasPass() {
    assertNull(check(every, Rule(Level.ALWAYS, until = 5, only = setOf("a", "b"), cap = 1)))
    assertNull(check(every, Rule(Level.ASK, cap = 10)))
  }

  @Test fun neverTakesNoExtras() {
    assertNull(check(every, Rule(Level.NEVER)))
    assertEquals(RuleCheck.Problem.EXTRAS_ON_NEVER, check(every, Rule(Level.NEVER, until = 5)))
    assertEquals(RuleCheck.Problem.EXTRAS_ON_NEVER, check(every, Rule(Level.NEVER, only = setOf("a"))))
    assertEquals(RuleCheck.Problem.EXTRAS_ON_NEVER, check(every, Rule(Level.NEVER, cap = 1)))
  }

  @Test fun emptyLimitsAndCapsBelowOneAreRejected() {
    assertEquals(RuleCheck.Problem.ONLY_EMPTY, check(every, Rule(Level.ALWAYS, only = emptySet())))
    assertEquals(RuleCheck.Problem.CAP_NOT_POSITIVE, check(every, Rule(Level.ALWAYS, cap = 0)))
    assertEquals(RuleCheck.Problem.CAP_NOT_POSITIVE, check(every, Rule(Level.ALWAYS, cap = -1)))
  }

  @Test fun theLevelIsCheckedFirst() {
    assertEquals(RuleCheck.Problem.LEVEL_NOT_OFFERED, check(askAlways, Rule(Level.NEVER, cap = 0)))
  }
}
