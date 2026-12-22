// The guide topics: each one a sound topic file, each feature with tools
// naming one, and none naming the app its host is.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { publicFeatures } from './features/index.ts';
import { parseTopic } from './guide/topic.ts';

const DIR = new URL('./guide/', import.meta.url);
const files = readdirSync(DIR).filter((f) => f.endsWith('.md'));
const topic = (file) => parseTopic(file, readFileSync(new URL(file, DIR), 'utf8'));

describe('the guide topics', () => {
  it('parse, and never name the app', () => {
    for (const file of files) assert.doesNotMatch(JSON.stringify(topic(file)), /phonecando/i, file);
  });

  it('cover every feature with tools, each naming a file here', () => {
    for (const f of publicFeatures.filter((x) => x.tools.length > 0)) assert.ok(files.includes(f.guide), f.id);
    assert.ok(publicFeatures.find((f) => f.id === 'phone-control').skill);
  });
});

describe('parseTopic', () => {
  const head = '---\ntitle: T\ndescription: D\n---\n';

  it('reads the front matter and the text', () => {
    assert.deepEqual(parseTopic('t.md', `${head}\nHow.\n`), { title: 'T', description: 'D', text: 'How.' });
  });

  it('wants a title, a description and a text, and no other key', () => {
    assert.throws(() => parseTopic('t.md', 'How.'), /front matter/);
    assert.throws(() => parseTopic('t.md', '---\ntitle: T\n---\nHow.'), /description/);
    assert.throws(() => parseTopic('t.md', `${head}  \n`), /no text/);
    assert.throws(() => parseTopic('t.md', '---\ntitle: T\ndescription: D\nskill: yes\n---\nHow.'), /unknown/);
    assert.throws(() => parseTopic('t.md', `---\ntitle: T\ndescription: ${'d'.repeat(1025)}\n---\nHow.`), /description/);
  });
});
