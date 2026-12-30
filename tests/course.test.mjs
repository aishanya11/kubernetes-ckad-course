import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = new URL('../',import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8');
const context = {location:{pathname:'/index.html'}};
context.window = context;
const modules = readdirSync(new URL('content/',root)).filter(f => f.startsWith('module-') && f.endsWith('.js'));
const scripts = ['assets/course.js', ...modules.map(file=>'content/'+file)];
for (const file of scripts) runInNewContext(read(file),context,{filename:file});
const {course} = context;

test('Every route, script and stylesheet exists and every page loads the catalog', () => {
  const pages = ['index.html', 'labs.html', ...course.pages];
  assert.deepEqual(readdirSync(root).filter(f=>f.endsWith('.html')).sort(),pages.sort());
  for (const page of pages) {
    const html = read(page);
    if (page !== 'labs.html') for (const script of scripts) assert.ok(html.includes('src="'+script+'"'),page+' misses '+script);
    for (const [,link] of html.matchAll(/(?:href|src)="([\w./-]+)"/g)) {
      assert.ok(existsSync(new URL(link,root)),page+' → '+link);
    }
    for (const [,body] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(()=>new Function(body),page);
    }
  }
});

for (const [id, module] of Object.entries(course.modules)) {
  test('Module '+id+' has teaching steps, examples and review targets',()=>{
    for (const lesson of module.lessons) {
      if (!lesson.steps) continue; // Custom interactive layouts in the opening modules.
      assert.ok(lesson.hook && lesson.next && lesson.tip);
      assert.ok(lesson.docs.length && lesson.docs.every(url => new URL(url).protocol==='https:'));
      for (const step of lesson.steps) {
        assert.ok(step.title && step.body && step.source && step.code,lesson.title);
        assert.equal(step.flow.length,3);
        if (/^(?:kubectl|minikube|docker) /.test(step.code)) {
          assert.ok(step.parts.length,step.code);
        }
        for (const [part,meaning] of step.parts) assert.ok(part && meaning, step.code);
      }
      for (const [file,body] of lesson.files) {
        assert.ok(file.endsWith('.yaml') && body.includes('kind:'), file);
      }
    }
    if (!module.quiz) return;
    assert.equal(module.quiz.questions.length,3);
    for (const q of module.quiz.questions) {
      assert.ok(q.q && q.why && q.o[q.a] && module.lessons[q.review-1]);
      assert.equal(new Set(q.o).size,4);
      assert.equal(q.flow.length,3);
    }
  });
}
