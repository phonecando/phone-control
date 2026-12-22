package com.phonecando.pce.gates.consent

// A rights store in memory: each agent's verdict per feature as set, and
// [fallback] for anything not set.
class FakeRightsSource(var fallback: Verdict = Verdict.ASK) : RightsSource {
  private val verdicts = mutableMapOf<Pair<String, String>, Verdict>()

  fun set(agentId: String, feature: String, verdict: Verdict) {
    verdicts[agentId to feature] = verdict
  }

  override fun rule(agentId: String, feature: String): Verdict = verdicts[agentId to feature] ?: fallback
}
