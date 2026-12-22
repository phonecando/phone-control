package com.phonecando.pce.gates.consent

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Test

// The verdict order as a truth table over build × app switch × rule ×
// grant × default × until, then the rules that hold over every row.
class ConsentRulesTest {
  private val now = 1_000L
  private val all = setOf(Level.ASK, Level.ALWAYS, Level.NEVER)

  private fun spec(default: Level, fingerprint: Boolean = false, extras: Set<Extra> = setOf(Extra.UNTIL)) =
    ConsentSpec(all, if (fingerprint) setOf(Level.ALWAYS) else emptySet(), extras, default)

  private fun verdict(
    spec: ConsentSpec = spec(Level.ASK),
    inBuild: Boolean = true,
    appOff: Boolean = false,
    rule: Rule? = null,
    grant: Boolean = false,
  ) = ConsentRules.verdict(spec, inBuild, appOff, rule, grant, now)

  private fun rule(level: Level, until: Long? = null) = Rule(level, until = until)

  // One row: what goes in, what comes out.
  private class Row(
    val inBuild: Boolean,
    val appOff: Boolean,
    val rule: Rule?,
    val grant: Boolean,
    val default: Level,
    val fingerprint: Boolean,
    val want: Verdict,
  )

  private val ended = now
  private val later = now + 1

  private val table = listOf(
    // Not in the build: nothing else counts.
    Row(false, false, rule(Level.ALWAYS), true, Level.ALWAYS, false, Verdict.UNAVAILABLE),
    Row(false, true, null, false, Level.ASK, false, Verdict.UNAVAILABLE),
    // Off app-wide: Never over every rule, grant and default.
    Row(true, true, rule(Level.ALWAYS), true, Level.ALWAYS, false, Verdict.NEVER),
    Row(true, true, rule(Level.ASK), false, Level.ASK, false, Verdict.NEVER),
    Row(true, true, null, false, Level.ALWAYS, false, Verdict.NEVER),
    // The agent's Never holds over the default and a grant, even past its until.
    Row(true, false, rule(Level.NEVER), true, Level.ALWAYS, false, Verdict.NEVER),
    Row(true, false, rule(Level.NEVER, until = ended), false, Level.ALWAYS, false, Verdict.NEVER),
    // Always: no fingerprint needed.
    Row(true, false, rule(Level.ALWAYS), false, Level.ASK, false, Verdict.ALWAYS),
    Row(true, false, rule(Level.ALWAYS), false, Level.NEVER, false, Verdict.ALWAYS),
    // Always with a fingerprint: only with a verified grant, else Ask.
    Row(true, false, rule(Level.ALWAYS), true, Level.ASK, true, Verdict.ALWAYS),
    Row(true, false, rule(Level.ALWAYS), false, Level.ASK, true, Verdict.ASK),
    Row(true, false, rule(Level.ALWAYS), false, Level.NEVER, true, Verdict.ASK),
    // Until passed: back to the default, whichever way that goes.
    Row(true, false, rule(Level.ALWAYS, until = ended), false, Level.ASK, false, Verdict.ASK),
    Row(true, false, rule(Level.ALWAYS, until = ended), true, Level.NEVER, true, Verdict.NEVER),
    Row(true, false, rule(Level.ASK, until = ended), false, Level.ALWAYS, false, Verdict.ALWAYS),
    // Until still ahead: the rule holds.
    Row(true, false, rule(Level.ALWAYS, until = later), false, Level.NEVER, false, Verdict.ALWAYS),
    Row(true, false, rule(Level.ASK, until = later), false, Level.ALWAYS, false, Verdict.ASK),
    // Ask over any default.
    Row(true, false, rule(Level.ASK), true, Level.ALWAYS, false, Verdict.ASK),
    Row(true, false, rule(Level.ASK), false, Level.NEVER, false, Verdict.ASK),
    // No rule: the default.
    Row(true, false, null, false, Level.ASK, false, Verdict.ASK),
    Row(true, false, null, true, Level.ALWAYS, false, Verdict.ALWAYS),
    Row(true, false, null, false, Level.NEVER, true, Verdict.NEVER),
  )

  @Test fun truthTable() {
    for ((i, r) in table.withIndex()) {
      val got = verdict(spec(r.default, r.fingerprint), r.inBuild, r.appOff, r.rule, r.grant)
      assertEquals("row $i", r.want, got)
    }
  }

  private val rules: List<Rule?> = listOf(null) + Level.entries.flatMap {
    listOf(rule(it), rule(it, until = ended), rule(it, until = later))
  }

  // Every combination; skips the specs ConsentSpec refuses.
  private fun everyRow(check: (ConsentSpec, Boolean, Boolean, Rule?, Boolean, Verdict) -> Unit) {
    for (inBuild in listOf(true, false)) for (appOff in listOf(true, false))
      for (grant in listOf(true, false)) for (fingerprint in listOf(true, false))
        for (default in Level.entries) {
          if (fingerprint && default == Level.ALWAYS) continue
          val s = spec(default, fingerprint)
          for (r in rules) check(s, inBuild, appOff, r, grant, verdict(s, inBuild, appOff, r, grant))
        }
  }

  @Test fun unavailableOnlyOutsideTheBuild() = everyRow { _, inBuild, _, _, _, v ->
    assertEquals(!inBuild, v == Verdict.UNAVAILABLE)
  }

  @Test fun appSwitchOffIsAlwaysNever() = everyRow { _, inBuild, appOff, _, _, v ->
    if (inBuild && appOff) assertEquals(Verdict.NEVER, v)
  }

  @Test fun neverWithoutAGrantWhereAFingerprintIsNeeded() = everyRow { s, _, _, _, grant, v ->
    if (Level.ALWAYS in s.fingerprint && !grant) assertNotEquals(Verdict.ALWAYS, v)
  }

  @Test fun anEndedRuleReadsAsNoRule() = everyRow { s, inBuild, appOff, r, grant, v ->
    if (r != null && r.level != Level.NEVER && r.until == ended) {
      assertEquals(verdict(s, inBuild, appOff, null, grant), v)
    }
  }

  @Test fun theEndIsAtUntilItself() {
    val s = spec(Level.NEVER)
    val r = rule(Level.ALWAYS, until = now)
    assertEquals(Verdict.NEVER, ConsentRules.verdict(s, true, false, r, false, now))
    assertEquals(Verdict.ALWAYS, ConsentRules.verdict(s, true, false, r, false, now - 1))
  }

  @Test fun aRuleTheSpecDoesNotOfferGetsNoMoreThanTheDefault() {
    val askOnly = ConsentSpec(setOf(Level.ASK, Level.NEVER), default = Level.ASK)
    assertEquals(Verdict.ASK, verdict(askOnly, rule = rule(Level.ALWAYS), grant = true))
    // An end time the spec doesn't offer: Always falls back to the default.
    val noExtras = spec(Level.NEVER, extras = emptySet())
    assertEquals(Verdict.NEVER, verdict(noExtras, rule = rule(Level.ALWAYS, until = later)))
    // A stricter one still counts: Ask where the spec offers Always and Never only.
    val noAsk = ConsentSpec(setOf(Level.ALWAYS, Level.NEVER), default = Level.ALWAYS)
    assertEquals(Verdict.ASK, verdict(noAsk, rule = rule(Level.ASK)))
  }

  @Test fun aNeverTheSpecDoesNotOfferStillBlocks() {
    val noNever = ConsentSpec(setOf(Level.ASK, Level.ALWAYS), default = Level.ALWAYS)
    assertEquals(Verdict.NEVER, verdict(noNever, rule = rule(Level.NEVER)))
  }
}
