package com.phonecando.pce.gates.consent

// How far one agent may use one phone feature, as the user set it. `wire`
// is the id the host's stored rules and feature specs use. Pure.
enum class Level(val wire: String) {
  /** Ask the user each time. */
  ASK("ask"),

  /** Go on without asking. */
  ALWAYS("always"),

  /** Refuse without asking. */
  NEVER("never"),
  ;

  companion object {
    fun fromWire(wire: String?): Level? = entries.firstOrNull { it.wire == wire }
  }
}
