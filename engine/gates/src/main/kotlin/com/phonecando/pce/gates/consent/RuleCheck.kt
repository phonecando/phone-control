package com.phonecando.pce.gates.consent

// The one check every rule passes before the host keeps it, whoever sets
// it (a page, a browser, an agent's request): nothing the feature's spec
// does not offer. The first problem found, or null when the rule is fine.
// Pure.
object RuleCheck {
  enum class Problem(val wire: String) {
    /** The feature does not offer this level. */
    LEVEL_NOT_OFFERED("level_not_offered"),

    /** The rule has an end time; the feature offers none. */
    UNTIL_NOT_OFFERED("until_not_offered"),

    /** The rule is limited to some things; the feature offers no such limit. */
    ONLY_NOT_OFFERED("only_not_offered"),

    /** The rule counts uses; the feature offers no cap. */
    CAP_NOT_OFFERED("cap_not_offered"),

    /** Never takes no extras: it holds for everything, for good. */
    EXTRAS_ON_NEVER("extras_on_never"),

    /** An empty limit would be a rule for nothing. */
    ONLY_EMPTY("only_empty"),

    /** A cap must allow at least one use. */
    CAP_NOT_POSITIVE("cap_not_positive"),
  }

  fun validate(spec: ConsentSpec, rule: Rule): Problem? {
    if (rule.level !in spec.levels) return Problem.LEVEL_NOT_OFFERED
    if (rule.until != null && Extra.UNTIL !in spec.extras) return Problem.UNTIL_NOT_OFFERED
    if (rule.only != null && Extra.ONLY !in spec.extras) return Problem.ONLY_NOT_OFFERED
    if (rule.cap != null && Extra.CAP !in spec.extras) return Problem.CAP_NOT_OFFERED
    val extras = rule.until != null || rule.only != null || rule.cap != null
    if (rule.level == Level.NEVER && extras) return Problem.EXTRAS_ON_NEVER
    if (rule.only?.isEmpty() == true) return Problem.ONLY_EMPTY
    val cap = rule.cap
    if (cap != null && cap < 1) return Problem.CAP_NOT_POSITIVE
    return null
  }
}
