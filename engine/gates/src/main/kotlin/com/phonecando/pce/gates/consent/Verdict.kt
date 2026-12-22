package com.phonecando.pce.gates.consent

// What one agent's use of one feature gets now ([ConsentRules]): go on,
// ask the user first, refuse, or nothing at all because the build has no
// such feature. `wire` is the id the host's replies use. Pure.
enum class Verdict(val wire: String) {
  ALWAYS("always"),
  ASK("ask"),
  NEVER("never"),
  UNAVAILABLE("unavailable"),
  ;

  companion object {
    fun of(level: Level): Verdict = when (level) {
      Level.ASK -> ASK
      Level.ALWAYS -> ALWAYS
      Level.NEVER -> NEVER
    }
  }
}
