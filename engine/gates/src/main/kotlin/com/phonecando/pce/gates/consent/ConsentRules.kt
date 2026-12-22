package com.phonecando.pce.gates.consent

// What one agent's use of one feature gets, in this order:
//   the build has no such feature      UNAVAILABLE
//   the user turned it off app-wide    NEVER
//   the agent's rule is Never          NEVER (whatever else the record says)
//   no rule, or its `until` passed     the feature's default
//   the rule is Always                 ALWAYS, or ASK when the spec wants a
//                                      fingerprint and no signed grant
//                                      checked out
//   the rule is Ask                    ASK
// A rule the spec does not offer (RuleCheck) never gets more than the
// default: it counts only where it is stricter. A stored Never blocks even
// where the spec does not offer one, as a forged one only blocks more.
// [grantVerified]: the host checked the agent's signed Always for this
// feature. Pure.
object ConsentRules {
  fun verdict(
    spec: ConsentSpec,
    inBuild: Boolean,
    appOff: Boolean,
    rule: Rule?,
    grantVerified: Boolean,
    now: Long,
  ): Verdict {
    if (!inBuild) return Verdict.UNAVAILABLE
    if (appOff) return Verdict.NEVER
    if (rule?.level == Level.NEVER) return Verdict.NEVER
    val default = Verdict.of(spec.default)
    if (rule == null || ended(rule, now)) return default
    val chosen = when (rule.level) {
      Level.ALWAYS -> if (Level.ALWAYS in spec.fingerprint && !grantVerified) Verdict.ASK else Verdict.ALWAYS
      Level.ASK, Level.NEVER -> Verdict.ASK
    }
    return if (RuleCheck.validate(spec, rule) == null) chosen else stricter(chosen, default)
  }

  private fun ended(rule: Rule, now: Long): Boolean = rule.until?.let { now >= it } ?: false

  // ALWAYS < ASK < NEVER; neither side is ever UNAVAILABLE here.
  private fun stricter(a: Verdict, b: Verdict): Verdict = if (rank(a) >= rank(b)) a else b

  private fun rank(v: Verdict): Int = when (v) {
    Verdict.ALWAYS -> 0
    Verdict.ASK -> 1
    Verdict.NEVER, Verdict.UNAVAILABLE -> 2
  }
}
