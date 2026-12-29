// Print Kit examples as JSON for a YAML parser. Nothing is sent to a cluster.
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const root = new URL('../content/',import.meta.url);
const course = {modules:{}};
for (const filename of readdirSync(root).filter(f=>f.endsWith('.js'))) {
  runInNewContext(readFileSync(new URL(filename,root),'utf8'),{course},{filename});
}
const examples = course.earlyKit.map(entry=>entry[3]).filter(Boolean);
for (const module of Object.values(course.modules)) {
  for (const lesson of module.lessons) examples.push(...(lesson.files || []));
}
process.stdout.write(JSON.stringify(examples));
