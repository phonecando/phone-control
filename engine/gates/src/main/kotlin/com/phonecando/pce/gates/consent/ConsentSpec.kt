package com.phonecando.pce.gates.consent

/**
 * What one feature lets the user choose: the [levels] it offers, the
 * levels that need a record signed right after the user's fingerprint or
 * PIN ([fingerprint]), the [extras] a rule may carry, and the [default]
 * for an agent with no rule of its own. The host picks the default of the
 * build it runs in before it makes one. A spec that breaks these rules is
 * a bug in the host's feature list, so it throws.
 */
data class ConsentSpec(
  val levels: Set<Level>,
  val fingerprint: Set<Level> = emptySet(),
  val extras: Set<Extra> = emptySet(),
  val default: Level,
) {
  init {
    require(default in levels) { "default $default is not offered" }
    require(levels.containsAll(fingerprint)) { "a fingerprint level is not offered" }
    // Only Always lets an agent in further; Ask and Never only block more,
    // which needs no fingerprint.
    require(fingerprint.all { it == Level.ALWAYS }) { "only always may need a fingerprint" }
    // Nobody gave a fingerprint for a default, and an Always without one
    // reads as Ask, which the feature must offer.
    require(default !in fingerprint) { "the default cannot need a fingerprint" }
    require(fingerprint.isEmpty() || Level.ASK in levels) { "a fingerprint level needs ask to fall back to" }
  }
}
