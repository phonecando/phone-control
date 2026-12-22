package com.phonecando.pce.gates.consent

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

// What a feature spec may say, and the wire ids hosts store.
class ConsentSpecTest {
  private fun refused(make: () -> ConsentSpec) {
    try {
      make()
    } catch (_: IllegalArgumentException) {
      return
    }
    throw AssertionError("spec was accepted")
  }

  @Test fun aSoundSpecIsAccepted() {
    ConsentSpec(setOf(Level.ASK, Level.ALWAYS, Level.NEVER), setOf(Level.ALWAYS), default = Level.ASK)
    ConsentSpec(setOf(Level.ALWAYS, Level.NEVER), default = Level.ALWAYS)
  }

  @Test fun theDefaultMustBeOffered() {
    refused { ConsentSpec(setOf(Level.ASK, Level.ALWAYS), default = Level.NEVER) }
  }

  @Test fun fingerprintLevelsMustBeOfferedAlwaysOnly() {
    refused { ConsentSpec(setOf(Level.ASK), setOf(Level.ALWAYS), default = Level.ASK) }
    refused { ConsentSpec(setOf(Level.ASK, Level.NEVER), setOf(Level.NEVER), default = Level.ASK) }
    refused { ConsentSpec(setOf(Level.ASK, Level.ALWAYS), setOf(Level.ASK), default = Level.ALWAYS) }
  }

  @Test fun theDefaultCannotNeedAFingerprint() {
    refused { ConsentSpec(setOf(Level.ASK, Level.ALWAYS), setOf(Level.ALWAYS), default = Level.ALWAYS) }
  }

  @Test fun aFingerprintLevelNeedsAskToFallBackTo() {
    refused { ConsentSpec(setOf(Level.ALWAYS, Level.NEVER), setOf(Level.ALWAYS), default = Level.NEVER) }
  }

  @Test fun wireIds() {
    for (l in Level.entries) assertEquals(l, Level.fromWire(l.wire))
    for (e in Extra.entries) assertEquals(e, Extra.fromWire(e.wire))
    assertEquals(Level.ALWAYS, Level.fromWire("always"))
    assertEquals(Extra.UNTIL, Extra.fromWire("until"))
    assertNull(Level.fromWire("Always"))
    assertNull(Level.fromWire(null))
    assertNull(Extra.fromWire("forever"))
    assertEquals("unavailable", Verdict.UNAVAILABLE.wire)
  }
}
