package com.phonecando.pce.gates.consent

/**
 * One agent's explicit choice for one feature. Only [level] is in use so
 * far; the extras are room for rules that end, hold for some things only
 * or count uses, and each counts only where the feature's [ConsentSpec]
 * offers it ([RuleCheck]).
 *
 * [until]: when the rule ends (epoch ms); from then on the feature's
 * default holds. [only]: what the rule is limited to, in the feature's own
 * terms (folders, apps, contacts). [cap]: at most this many uses a day.
 */
data class Rule(
  val level: Level,
  val until: Long? = null,
  val only: Set<String>? = null,
  val cap: Int? = null,
)
