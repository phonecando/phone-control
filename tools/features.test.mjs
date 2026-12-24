// The phone_* tools' features are sound, cover every tool exactly once, and
// validateFeature catches what a host would trip on.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { basicTools } from './basic.ts';
import { controlTools } from './control/index.ts';
import { validateFeature, validateFeatures } from './feature.ts';
import { publicFeatures } from './features/index.ts';
import { signalTools } from './signals.ts';

const tools = [...basicTools, ...signalTools, ...controlTools];
const sound = publicFeatures.find((f) => f.id === 'clipboard');
const broken = (change) => validateFeature({ ...structuredClone(sound), ...change });

describe('the phone tools features', () => {
  it('are sound and hold every phone_* tool exactly once', () => {
    assert.deepEqual(validateFeatures(publicFeatures, tools), []);
  });

  it('keep phone control off play and out of the builds without it', () => {
    const control = publicFeatures.find((f) => f.id === 'phone-control');
    assert.deepEqual(control.channels, ['full']);
    assert.equal(control.play.verdict, 'never');
    assert.deepEqual([...control.tools].sort(), controlTools.map((t) => t.name).sort());
  });

  it('never name the app their host is', () => {
    for (const f of publicFeatures) assert.doesNotMatch(JSON.stringify(f), /phonecando/i, f.id);
  });
});

describe('validateFeature', () => {
  it('passes a sound feature', () => {
    assert.deepEqual(validateFeature(sound), []);
  });

  it('wants a default per build, one of its levels', () => {
    const consent = { ...sound.consent, default: { full: 'never', lite: 'ask' } };
    assert.deepEqual(broken({ consent }), [
      'clipboard: the default on full is not one of its levels',
      'clipboard: the default on play is not one of its levels',
    ]);
  });

  it('wants fingerprint levels among its levels, on builds it ships on', () => {
    const consent = { ...sound.consent, fingerprint: { full: ['never'] } };
    assert.deepEqual(broken({ consent }), ['clipboard: fingerprint levels on full are not some of its levels']);
    const elsewhere = broken({ channels: ['full'], consent: { ...sound.consent, default: { full: 'ask' }, fingerprint: { play: ['always'] } } });
    assert.deepEqual(elsewhere, ['clipboard: fingerprint for play, which it does not ship on']);
  });

  it('lets only always need a fingerprint, never the default, and only with ask to fall back to', () => {
    const consent = (change) => ({ consent: { ...sound.consent, ...change } });
    assert.deepEqual(broken(consent({ fingerprint: { lite: ['always'] } })), []);
    assert.deepEqual(broken(consent({ fingerprint: { lite: ['ask'] } })), [
      'clipboard: only always may need a fingerprint (on lite)',
      'clipboard: the default on lite needs a fingerprint',
    ]);
    assert.deepEqual(broken(consent({ fingerprint: { full: ['always'] } })), ['clipboard: the default on full needs a fingerprint']);
    const noAsk = consent({
      levels: ['always', 'never'],
      labels: { always: 'Reads', never: 'Never reads' },
      default: { full: 'never', lite: 'never', play: 'never' },
      fingerprint: { full: ['always'] },
    });
    assert.deepEqual(broken(noAsk), ['clipboard: a fingerprint level on full needs ask to fall back to']);
  });

  it('adds permissions per build only on builds it ships on, naming none twice', () => {
    assert.deepEqual(broken({ channelPermissions: { full: ['a.B'] } }), []);
    assert.deepEqual(broken({ permissions: ['a.B'], channelPermissions: { full: ['a.B'] } }), [
      'clipboard: channel permissions on full are not a list of further names',
    ]);
    assert.deepEqual(broken({ channels: ['full'], consent: { ...sound.consent, default: { full: 'ask' } }, channelPermissions: { play: ['a.B'] } }), [
      'clipboard: permissions for play, which it does not ship on',
    ]);
  });

  it('keeps precise location out of play', () => {
    const location = publicFeatures.find((f) => f.id === 'location');
    assert.deepEqual(location.channelPermissions.play, undefined);
    assert.ok(!location.permissions.some((p) => p.endsWith('FINE_LOCATION')));
  });

  it('keeps a feature Play has not cleared off play', () => {
    assert.deepEqual(broken({ play: { ...sound.play, verdict: 'later' } }), ['clipboard: ships on play with the verdict later']);
  });

  it('wants a label for each level and its main tool among its tools', () => {
    const consent = { ...sound.consent, labels: { ask: 'Asks' } };
    assert.deepEqual(broken({ consent, mainTool: 'phone_paste' }), [
      'clipboard: mainTool phone_paste is not one of its tools',
      'clipboard: level always has no label',
    ]);
  });
});

describe('validateFeatures', () => {
  it('finds a tool in two features, one in none and a name that is no tool', () => {
    const twice = { ...structuredClone(sound), id: 'clipboard-again' };
    const clip = basicTools.find((t) => t.name === 'phone_clipboard');
    assert.deepEqual(validateFeatures([sound, twice], [clip]), ['phone_clipboard: in clipboard, clipboard-again, not exactly one']);
    const ping = basicTools.find((t) => t.name === 'phone_ping');
    assert.deepEqual(validateFeatures([sound], [ping]), [
      'clipboard: names phone_clipboard, which is no tool',
      'phone_ping: in no feature, not exactly one',
    ]);
  });

  it('keeps a full-only tool out of a feature lite or play ships', () => {
    const leak = { ...structuredClone(sound), tools: ['phone_observe'], mainTool: undefined, group: 'control' };
    assert.deepEqual(validateFeatures([leak], [controlTools.find((t) => t.name === 'phone_observe')]), [
      'clipboard: phone_observe is full only, the feature ships on full, lite, play',
    ]);
  });
});
