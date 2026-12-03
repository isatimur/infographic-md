// CLI tests: run the real entry point as a user would and check exit codes and files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION } from '../skills/infographic-md/scripts/infographic-md.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(root, 'cli', 'infographic-md.mjs');
const ENGINE = path.join(root, 'skills', 'infographic-md', 'scripts', 'infographic-md.mjs');
const example = path.join(root, 'examples', 'library-year.json');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'infographic-md-cli-'));
const run = (args, bin = CLI) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8', cwd: tmp });
const write = (name, value) => {
  const p = path.join(tmp, name);
  fs.writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value));
  return p;
};
const small = { title: 'T', source: 'S', blocks: [{ type: 'bigNumber', value: 3, label: 'x' }] };

test('help and version', () => {
  const r = run(['help']);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /Usage:/);
  assert.equal(run([]).status, 0);
  assert.equal(run(['--version']).stdout.trim(), VERSION);
});

test('the wrapper and the engine inside the skill give the same result', () => {
  assert.equal(run(['themes'], ENGINE).stdout, run(['themes']).stdout);
  const list = JSON.parse(run(['themes', '--json']).stdout);
  assert.equal(list.length, 5);
  assert.ok(list.every((t) => t.id && t.label));
  assert.match(run(['formats']).stdout, /long\s+1080 x 3000 px/);
  assert.match(run(['icons']).stdout, /bus\s+bus/);
});

test('validate: ok exits 0; a bad file exits 1 and lists every problem', () => {
  const ok = run(['validate', example]);
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /is valid/);
  const bad = run(['validate', write('bad.json', { title: '', theme: 'neon', extra: 1, blocks: [{ type: 'bigNumber', value: '5', label: 'x' }] })]);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /5 problems/);
  assert.match(bad.stderr, /not text/);
  const nosrc = run(['validate', write('nosrc.json', { title: 'T', blocks: small.blocks })]);
  assert.equal(nosrc.status, 1);
  assert.match(nosrc.stderr, /needs a "source" line/);
  const broken = run(['validate', write('broken.json', '{ "title": ')]);
  assert.equal(broken.status, 1);
  assert.match(broken.stderr, /not valid JSON/);
  assert.match(run(['validate', 'missing.json']).stderr, /no such file/);
  const bom = run(['validate', write('bom.json', String.fromCharCode(0xfeff) + JSON.stringify(small))]);
  assert.equal(bom.status, 0, bom.stderr);
});

test('render writes the HTML file; theme and format flags apply', () => {
  const out = path.join(tmp, 'out', 'page.html');
  const r = run(['render', example, '--theme', 'bold', '--format', 'letter', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /theme bold, format letter/);
  const html = fs.readFileSync(out, 'utf8');
  assert.match(html, /class="ig theme-bold fmt-letter"/);
  assert.match(html, /@page\{size:215.9mm 279.4mm/);
});

test('render defaults the output next to the input file', () => {
  const input = write('note.json', small);
  assert.equal(run(['render', input]).status, 0);
  assert.ok(fs.existsSync(path.join(tmp, 'note.html')));
  assert.ok(fs.existsSync(input), 'keeps the input');
});

test('preview renders the chosen themes', () => {
  const out = path.join(tmp, 'prev.html');
  const r = run(['preview', example, '--themes', 'editorial,bold,swiss', '--out', out]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal((fs.readFileSync(out, 'utf8').match(/<figure class="preview"/g) || []).length, 3);
});

test('usage errors exit 2', () => {
  assert.equal(run(['bogus']).status, 2);
  assert.equal(run(['render']).status, 2);
  assert.equal(run(['render', example, '--theme', 'neon']).status, 2);
  assert.equal(run(['render', example, '--format']).status, 2);
  assert.equal(run(['pdf']).status, 2);
  assert.equal(run(['png']).status, 2);
});

test('png and pdf of a missing file exit 1 with a clear message', () => {
  for (const cmd of ['pdf', 'png']) {
    const r = run([cmd, 'nope.html']);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /no such file/);
  }
});
