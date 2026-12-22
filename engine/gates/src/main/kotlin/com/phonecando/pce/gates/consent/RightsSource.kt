package com.phonecando.pce.gates.consent

/**
 * Where the gates read what an agent may do with a feature: the host's
 * rights store, which answers with [ConsentRules] over its own records.
 */
interface RightsSource {
  /** The verdict for [agentId]'s use of [feature] (a feature spec's id) now. */
  fun rule(agentId: String, feature: String): Verdict
}
