import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('labs.html', root), 'utf8');
const sections = [...html.matchAll(/<section id="m(\d+)">([\s\S]*?)<\/section>/g)].map(m => m[2]);
const project = sections.slice(1).join('\n');

test('Every lesson has a project destination and return link', () => {
  assert.equal(sections.length, 10);
  for (const file of readdirSync(root).filter(f => /^[1-9]-\d+\.html$/.test(f))) {
    const id = file.split('.')[0];
    assert.ok(sections[Number(id[0])].includes('id="l'+id+'" href="'+file+'"'), file);
  }
  for (const [,file] of html.matchAll(/(?:href="|\s)(labs\/[\w.-]+|\d-\w\.html)/g)) {
    assert.ok(existsSync(new URL(file,root)),file);
  }
});

test('The nine modules share a single namespace, release and Service', () => {
  assert.equal(project.match(/create namespace chat/g)?.length,1);
  assert.doesNotMatch(project,/delete (namespace|deployment|service|pvc)\b/);
  for (const [,cmd] of project.matchAll(/kubectl --context ([^<\n]+)/g)) {
    assert.match(cmd,/^chaigpt-lab (?:-n chat |create namespace chat$)/);
  }
  assert.match(sections[1],/labs\/app.yaml/);
  assert.match(sections[4],/rollout undo deployment\/chaigpt/);
  assert.doesNotMatch(sections.slice(5).join(''),/release-v2.yaml/);
  assert.match(sections[6],/labs\/service.yaml/);
  assert.match(sections[7],/storage-patch.yaml/);
  assert.match(sections[8],/health-patch.yaml/);
  assert.match(sections[9],/cat \/data\/reply/);
  assert.match(sections[9],/metadata.uid/);
});
