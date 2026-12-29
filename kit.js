// My kit: every command and YAML file from the lessons so far, on the right. Shared by all pages.
(() => {
  // Lessons in course order. Add one entry per new lesson.
  const KIT = [
    ['1-3.html', '1.3 Objects and desired state', [
      ['kubectl apply -f app.yaml', 'send your file to the cluster'],
      ['kubectl create deployment chaigpt --image=chaigpt:v2 --dry-run=client -o yaml', 'let kubectl write the YAML for you'],
    ], ['app.yaml', `apiVersion: apps/v1
kind: Deployment
metadata:
  name: chaigpt
spec:
  replicas: 5
  selector:              # Module 3 explains
    matchLabels:         # these 6 lines
      app: chaigpt
  template:
    metadata:
      labels:
        app: chaigpt
    spec:
      containers:
      - name: app
        image: chaigpt:v2`]],
    ['2-2.html', '2.2 Your first Pod', [
      ['kubectl run chaigpt --image=chaigpt:v2 --dry-run=client -o yaml > pod.yaml', 'write pod.yaml for you'],
      ['kubectl apply -f pod.yaml', 'create the Pod'],
      ['kubectl get pods', 'is it running?'],
      ['kubectl logs chaigpt', 'what did it print?'],
      ['kubectl describe pod chaigpt', 'why is it stuck? read Events'],
      ['kubectl exec -it chaigpt -- sh', 'open a shell inside'],
      ['kubectl delete pod chaigpt', 'remove it'],
    ], ['pod.yaml', `apiVersion: v1
kind: Pod
metadata:
  name: chaigpt
spec:
  containers:
  - name: app
    image: chaigpt:v2`]],
    ['2-3.html', '2.3 Many containers, one Pod', [
      ['kubectl get pod chaigpt', 'Init:0/1 → PodInitializing → Running 2/2'],
      ['kubectl logs chaigpt -c log-shipper', 'logs of one container (-c)'],
      ['kubectl logs chaigpt -c get-model', 'stuck on Init? read this'],
    ], ['pod.yaml', `apiVersion: v1
kind: Pod
metadata:
  name: chaigpt
spec:
  initContainers:  # run first
  - name: get-model
    image: get-model:v1
  containers:
  - name: app
    image: chaigpt:v2
    volumeMounts:
    - name: logs
      mountPath: /logs
  - name: log-shipper  # sidecar
    image: log-shipper:v1
    volumeMounts:
    - name: logs
      mountPath: /logs
  volumes:
  - name: logs
    emptyDir: {}`]],
    ['3-1.html', '3.1 Who runs what?', [
      ['kubectl create deployment chaigpt --image=chaigpt:v2 --replicas=5', 'always on'],
      ['kubectl create job import-chats --image=chaigpt-tools:v1 -- python import.py', 'run once, until done'],
      ['kubectl create cronjob nightly-cleanup --image=chaigpt-tools:v1 --schedule="0 2 * * *" -- python cleanup.py', 'every night at 2 AM'],
      ['kubectl get deploy,jobs,cronjobs,ds', 'see every kind at once'],
    ]],
    ['3-2.html', '3.2 Pods that come back', [
      ['kubectl get deploy,rs,pods', 'the three layers'],
      ['kubectl get pods --show-labels', 'see each Pod\'s tags'],
      ['kubectl get pods -l app=chaigpt', 'only Pods with this tag'],
      ['kubectl delete pod chaigpt-7d4b9-x2k8p', 'a new one comes back'],
      ['kubectl scale deployment chaigpt --replicas=8', 'change the count'],
    ], ['app.yaml', `apiVersion: apps/v1
kind: Deployment
metadata:
  name: chaigpt
spec:
  replicas: 5
  selector:            # count Pods with this tag
    matchLabels:
      app: chaigpt
  template:            # the Pod recipe
    metadata:
      labels:          # the tag each Pod gets
        app: chaigpt   # must match the selector
    spec:
      containers:
      - name: app
        image: chaigpt:v2`]],
    ['3-3.html', '3.3 Jobs and CronJobs', [
      ['kubectl get jobs', 'COMPLETIONS 1/1 = done'],
      ['kubectl logs job/cleanup', 'what the run printed'],
      ['kubectl get cronjobs', 'schedule and last run'],
      ['kubectl create job test-run --from=cronjob/nightly-cleanup', 'run it now, no waiting'],
    ], ['cronjob.yaml', `apiVersion: batch/v1
kind: CronJob
metadata:
  name: nightly-cleanup
spec:
  schedule: "0 2 * * *"      # 2:00 AM, every day
  jobTemplate:
    spec:
      backoffLimit: 4        # tries before giving up
      template:
        spec:
          restartPolicy: OnFailure   # or Never
          containers:
          - name: cleanup
            image: chaigpt-tools:v1
            command: ["python", "cleanup.py"]`]],
  ];
  const ORDER = ['index.html', '1-2.html', '1-3.html', '1-q.html', '2-1.html', '2-2.html', '2-3.html', '2-q.html', '3-1.html', '3-2.html', '3-3.html', '3-q.html'];
  const page = location.pathname.split('/').pop() || 'index.html';
  const at = ORDER.indexOf(page), upto = at < 0 ? ORDER.length : at;
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const got = KIT.filter(([p]) => ORDER.indexOf(p) <= upto);
  // One cheat sheet, exam style: all commands first, then all YAML files. Course order; the tag says where you learnt it.
  const tag = t => `<i class="ltag">${t.split(' ')[0]}</i>`;
  const seenCmd = new Set(), cmds = [], files = [];
  for (const [, t, cs, y] of got) {
    for (const [c, w] of cs) if (!seenCmd.has(c)) { seenCmd.add(c); cmds.push(`<div class="cmd"><pre>${esc(c)}</pre><span>${tag(t)}${w}</span></div>`); }
    // YAML is folded: only the file name shows until you click it.
    if (y) files.push(`<details class="yf"><summary>${y[0]} ${tag(t)}</summary><pre class="yml">${esc(y[1])}</pre></details>`);
  }
  const body = got.length ? `<input id="kq" type="search" placeholder="Search: logs, init, delete…" aria-label="Search my kit"><p id="knone" hidden>No match.</p>
    <div class="ktabs" role="tablist"><button data-k="c" class="on">Commands <i>${cmds.length}</i></button><button data-k="y">YAML <i>${files.length}</i></button></div>
    <section data-k="c">${cmds.join('')}</section><section data-k="y" hidden>${files.join('')}</section>`
    : '<p>Nothing yet. Your first command comes in 1.3.</p>';

  const css = `
  /* Drawer tabs on the right edge. They ride along with the open panel. */
  #rtabs { position: fixed; top: 110px; right: 0; z-index: 3; display: flex; flex-direction: column; gap: 8px; transition: right .2s }
  body.kopen #rtabs { right: var(--kw) } body.jopen #rtabs { right: 320px }
  #rtabs button { position: static; height: auto; writing-mode: vertical-rl; padding: 14px 8px; border: 1px solid var(--line); border-right: 0; border-radius: 10px 0 0 10px; background: var(--card); color: var(--ink); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: -2px 2px 8px rgba(0,0,0,.06) }
  #rtabs button { display: flex; align-items: center; gap: 8px }
  #rtabs svg { flex: none }
  #rtabs button:hover { color: var(--accent) }
  body.kopen #ktoggle, body.jopen #jtoggle { background: var(--accent); border-color: var(--accent); color: #fff }
  #kit { position: fixed; inset: 0 0 0 auto; width: var(--kw); padding: 64px 14px 24px; background: var(--card); border-left: 1px solid var(--line); overflow-y: auto; transition: translate .2s; z-index: 2 }
  :root { --kw: clamp(340px, 30vw, 520px) }
  body:not(.kopen) #kit { translate: 100% 0 }
  #kit h2 { margin: 0 4px 2px; font-size: 16px } #kit > p { margin: 0 4px 12px; font-size: 13px; color: var(--muted) }
  #kit section { margin-bottom: 18px } #kit h3 { margin: 0 4px 8px; font-size: 14px; color: var(--accent) }
  #kit pre { margin: 0; padding: 8px 10px; border-radius: 8px; background: #1E2433; color: #BFDDFB; font: 400 12.5px/1.55 ui-monospace, Menlo, monospace; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;   /* light-on-dark looks bold on Mac without this */ white-space: pre-wrap; word-break: break-word; cursor: copy }
  #kit .yml { color: #D5DAE3; white-space: pre; overflow-x: auto } #kit .cmd { margin-bottom: 8px } #kit .cmd span { display: block; margin: 3px 4px 0; font-size: 12.5px; color: var(--muted) }
  #kit .ltag { display: inline-block; margin-right: 6px; padding: 0 6px; border-radius: 6px; background: var(--soft); color: var(--accent); font-style: normal; font-weight: 400; font-size: 11.5px }
  #kit .ktabs { display: flex; margin: 0 0 12px; border-bottom: 1px solid var(--line) }
  #kit .ktabs button { flex: 1; padding: 8px 4px; border: 0; border-bottom: 3px solid transparent; background: none; color: var(--muted); font: inherit; font-size: 14px; font-weight: 400; cursor: pointer }
  #kit .ktabs button.on { color: var(--accent); border-bottom-color: var(--accent) }
  #kit .ktabs i { font-style: normal; font-size: 12px; padding: 0 6px; border-radius: 99px; background: var(--soft) }
  #kit #kq { width: 100%; box-sizing: border-box; margin: 0 0 14px; padding: 9px 12px; border: 1px solid var(--line); border-radius: 10px; background: var(--bg); color: var(--ink); font: inherit; font-size: 14px }
  #kit #kq:focus { outline: 2px solid var(--accent); border-color: transparent }
  #kit .yf { margin-bottom: 6px } #kit .yf summary { padding: 8px 10px; border: 1px solid var(--line); border-radius: 8px; font-size: 13px; font-weight: 400; cursor: pointer }
  #kit .yf[open] summary { border-radius: 8px 8px 0 0; border-bottom: 0 } #kit .yf pre { border-radius: 0 0 8px 8px }
  #kit pre.copied { outline: 2px solid var(--ok) }
  body.kopen #kit { box-shadow: -8px 0 24px rgba(0,0,0,.12) }
  /* A right panel slides the lesson left. max-width grows too, so the lesson keeps its width when the screen has room. */
  @media (min-width: 1000px) {
    body.kopen main { padding-right: calc(var(--kw) + 72px); max-width: calc(1320px + var(--kw)) } body.kopen .bar { padding-right: var(--kw) }
    body.jopen main { padding-right: 392px; max-width: 1640px } body.jopen .bar { padding-right: 320px } }
  @media (prefers-reduced-motion: reduce) { #kit, #rtabs { transition: none } }`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<button id="ktoggle" aria-label="Show or hide my kit">🧰 My kit</button>
    <aside id="kit" aria-label="Commands and YAML so far"><h2>My kit</h2><p>Every command and file so far. Click one to copy it.</p>${body}</aside>`);
  const b = document.body;
  // Line icons (not emoji) so the tabs match the page's colours.
  const ico = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = { ktoggle: [ico('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 10 3 2-3 2M13 15h4"/>'), 'My kit'],
                 jtoggle: [ico('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>'), 'Journey'] };
  for (const [id, [svg, label]] of Object.entries(ICON)) { const e = document.getElementById(id); if (e) e.innerHTML = svg + `<span>${label}</span>`; }
  { const t = document.createElement('div'); t.id = 'rtabs'; t.append(...['ktoggle', 'jtoggle'].map(i => document.getElementById(i)).filter(Boolean)); b.append(t); }
  if (localStorage.getItem('kit') === 'open' && innerWidth >= 1000) { b.classList.add('kopen'); b.classList.remove('jopen'); }
  // Narrow screens: fold the lesson list away while a panel is open, so the lesson is not squeezed. Put it back after.
  let folded = false;
  const fit = () => { const open = b.classList.contains('kopen') || b.classList.contains('jopen');
    if (open && innerWidth < 1500 && !b.classList.contains('closed')) { b.classList.add('closed'); folded = true; }
    else if (!open && folded) { b.classList.remove('closed'); folded = false; } };
  // One right panel at a time: opening the kit closes the journey, and the other way round.
  document.getElementById('ktoggle').onclick = () => { const on = b.classList.toggle('kopen'); if (on) { b.classList.remove('jopen'); localStorage.setItem('jrny', 'closed'); } localStorage.setItem('kit', on ? 'open' : 'closed'); fit(); };
  const jt = document.getElementById('jtoggle');
  if (jt) jt.addEventListener('click', () => { if (b.classList.contains('jopen')) { b.classList.remove('kopen'); localStorage.setItem('kit', 'closed'); } fit(); });
  fit();
  // Search: hide what does not match. A match inside a YAML file opens that file.
  const q = document.getElementById('kq');
  if (q) q.oninput = () => { const v = q.value.trim().toLowerCase(); let any = false;
    document.querySelectorAll('#kit section').forEach(sec => { let n = 0;
      sec.querySelectorAll('.cmd, .yf').forEach(el => { const hit = !v || el.textContent.toLowerCase().includes(v); el.hidden = !hit; n += hit;
        if (el.matches('.yf')) el.open = !!v && hit; });
      document.querySelector(`#kit .ktabs [data-k="${sec.dataset.k}"] i`).textContent = n; any ||= n > 0; });
    document.getElementById('knone').hidden = any; };
  document.getElementById('kit').onclick = e => { const tb = e.target.closest('.ktabs button');
    if (tb) { document.querySelectorAll('#kit .ktabs button').forEach(x => x.classList.toggle('on', x === tb));
      document.querySelectorAll('#kit section').forEach(sec => sec.hidden = sec.dataset.k !== tb.dataset.k); return; }
    const p = e.target.closest('pre'); if (!p) return;
    navigator.clipboard?.writeText(p.textContent.replace(/\s+#.*$/gm, '')); p.classList.add('copied'); setTimeout(() => p.classList.remove('copied'), 800); };
})();
