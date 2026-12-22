package com.phonecando.pce.gates.consent

// The parts of a rule beyond its level that a feature may offer (each
// maps to a field of [Rule]). `wire` is the id feature specs use. Pure.
enum class Extra(val wire: String) {
  /** [Rule.until]: the rule ends at a time ("Allow for 1 hour"). */
  UNTIL("until"),

  /** [Rule.only]: the rule holds for these things only (folders, apps, contacts). */
  ONLY("only"),

  /** [Rule.cap]: at most this many uses a day. */
  CAP("cap"),
  ;

  companion object {
    fun fromWire(wire: String?): Extra? = entries.firstOrNull { it.wire == wire }
  }
}
