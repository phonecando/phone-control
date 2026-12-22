// The Google Play policy pages a feature's Play verdict rests on
// (Feature.play.clause), all under the Play Console Help.
const HELP = "https://support.google.com/googleplay/android-developer/answer"

export const PLAY_CLAUSE = {
  /** Permissions and APIs that Access Sensitive Information. */
  permissions: `${HELP}/16558241`,
  /** The Accessibility API's rules: no AI agent acting through it. */
  accessibility: `${HELP}/10964491`,
  /** User Data, third-party AI integrations included. */
  userData: `${HELP}/10144311`,
  /** Device and Network Abuse. */
  deviceAndNetwork: `${HELP}/16559646`,
  /** Foreground service types. */
  foregroundServices: `${HELP}/13392821`,
}
