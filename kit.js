// My kit: every command and YAML file from the lessons so far, on the right. Shared by all pages.
(() => {
  // Lessons in course order. Add one entry per new lesson.
  const KIT = [
    ['1-2.html', '1.2 Inside a cluster', [
      ['kubectl get pods -o wide', 'look under NODE to find each Pod’s machine'],
    ]],
    ['1-3.html', '1.3 Objects and desired state', [
      ['kubectl create deployment chaigpt --image=chaigpt:v2 --replicas=5 --dry-run=client -o yaml > app.yaml',
        'Skip this if you already have app.yaml. This writes a local file and leaves the cluster unchanged.',
        'Generate app.yaml (optional)', [
          ['create deployment chaigpt', 'Name the Deployment chaigpt.'],
          ['--image=chaigpt:v2', 'Use version v2 of the ChaiGPT image from the story.'],
          ['--replicas=5', 'Request five copies of the app, one per Pod.'],
          ['--dry-run=client', 'Prepare the Deployment locally without creating it.'],
          ['-o yaml', 'Print the configuration as YAML.'],
          ['> app.yaml', 'Your shell saves the output in the current folder, replacing any file with this name.'],
        ]],
      ['kubectl apply -f app.yaml',
        'Read app.yaml and create or update the Deployment in your current cluster.',
        'Apply the file', [
          ['apply', 'Tell Kubernetes what you want it to run. It works toward that state.'],
          ['-f app.yaml', 'Use the file from step 1 or your own saved copy. Run this from its folder.'],
        ]],
      ['kubectl get deployment chaigpt',
        'Look for 5/5 under READY. It can take a moment for all five Pods to become ready.',
        'Check the Deployment', [
          ['get deployment', 'Show the current status of a Deployment.'],
          ['chaigpt', 'Select the name from metadata.name in app.yaml.'],
          ['READY', 'For example, 3/5 means three of the five requested Pods are ready.'],
        ]],
    ], ['app.yaml', `apiVersion: apps/v1
kind: Deployment
metadata:
  name: chaigpt
spec:
  replicas: 5
  selector:              # choose Pods by label
    matchLabels:         # must match the template labels
      app: chaigpt
  template:              # recipe for each Pod
    metadata:
      labels:
        app: chaigpt
    spec:
      containers:
        - name: chaigpt
          image: chaigpt:v2  # fictional image`]],
    ['2-2.html', '2.2 Your first Pod', [
      ["kubectl run chaigpt --image=chaigpt:v2 --dry-run=client -o yaml > pod.yaml", "Example only. The image is fictional.", "Write the file on your laptop", [["kubectl run chaigpt", "Ask kubectl to create a Pod named chaigpt."], ["--image=chaigpt:v2", "Use version v2 of our fictional app image."], ["--dry-run=client", "Prepare the object without creating it in the cluster."], ["-o yaml", "Print the result in YAML format."], ["> pod.yaml", "Your shell saves the output to this file, replacing any existing contents."]]],
      ["kubectl apply -f pod.yaml", "Created does not mean ready.", "Create one standalone Pod", [["apply", "Create the object if missing or apply changes to an existing object."], ["-f pod.yaml", "Read the desired configuration from this file."]]],
      ["kubectl get pods", "Check READY and STATUS.", "Can it answer a chat?", [["get", "Show a snapshot of resources."], ["pods", "List Pods in the current namespace. Run again if the Pod is still Pending."]]],
      ["kubectl logs chaigpt", "Look for model startup messages.", "Read the app’s startup messages", [["logs", "Read the container’s printed messages."], ["chaigpt", "Select the Pod by name."]]],
      ["kubectl describe pod chaigpt", "Look for image download warnings.", "What if the logs are empty?", [["describe", "Show details, including recent Events when available."], ["pod chaigpt", "Inspect the Pod named chaigpt."]]],
      ["kubectl exec -it chaigpt -- sh", "Leave the shell with exit.", "Check the model from inside", [["exec", "Run a command in a running container."], ["-it", "Keep input open (-i) and allocate a terminal (-t)."], ["chaigpt", "Choose our single-container Pod."], ["-- sh", "Run sh inside the container. Some images have no shell."], ["ls /model", "List files in the model directory inside this example container."], ["exit", "Close the shell before running the next command locally."]]],
      ["kubectl delete pod chaigpt", "No controller replaces this Pod.", "Remove the practice Pod", [["delete", "Remove the specified resource from the current cluster and namespace."], ["pod chaigpt", "Target only this standalone practice Pod. Check your cluster and Pod name first."]]],
    ], ['pod.yaml', `apiVersion: v1
kind: Pod
metadata:
  name: chaigpt
spec:
  containers:
  - name: chaigpt
    image: chaigpt:v2`], "Inspect and remove one standalone practice Pod."],
    ['2-3.html', '2.3 Download the model first', [], ['model.yaml', `apiVersion: v1
kind: Pod
metadata:
  name: chaigpt
spec:
  initContainers:
  - name: get-model
    image: get-model:v1
    volumeMounts:
    - name: model
      mountPath: /model
  containers:
  - name: app
    image: chaigpt:v3
    volumeMounts:
    - name: model
      mountPath: /model
  volumes:
  - name: model
    emptyDir: {}`]],
    ['2-4.html', '2.4 Share and inspect logs', [
      ["kubectl apply -f v3.yaml", "Use the practice cluster and the fictional images from this lesson.", "Create the v3 Pod", [["apply", "Create or update the object described in the file. The old practice Pod was deleted."], ["-f v3.yaml", "Read the local file v3.yaml."]]],
      ["kubectl get pod chaigpt", "Check setup progress and readiness.", "Inspect one Pod", [["get pod", "Show a snapshot of a single Pod."], ["chaigpt", "Use the name under metadata. Run again to see changes."]]],
      ["kubectl logs chaigpt -c get-model", "Check the download while the app waits.", "Read setup messages", [["logs chaigpt", "Read printed output from the Pod named chaigpt."], ["-c get-model", "Select the container named get-model."]]],
      ["kubectl logs chaigpt -c log-shipper", "Check what the helper printed.", "Inspect the shipper", [["logs chaigpt", "Request container output from this Pod."], ["-c log-shipper", "Choose the helper by name. Use -c app for ChaiGPT."]]],
    ], ['v3.yaml', `apiVersion: v1
kind: Pod
metadata:
  name: chaigpt
spec:
  initContainers:
  - name: get-model
    image: get-model:v1
    volumeMounts:
    - name: model
      mountPath: /model
  containers:
  - name: app
    image: chaigpt:v3
    volumeMounts:
    - name: model
      mountPath: /model
    - name: logs
      mountPath: /logs
  - name: log-shipper
    image: log-shipper:v1
    volumeMounts:
    - name: logs
      mountPath: /logs
  volumes:
  - name: model
    emptyDir: {}
  - name: logs
    emptyDir: {}`], 'Check the model download and log forwarding in one practice Pod.'],
    ['3-1.html', '3.1 Who runs what?', [
      ["kubectl create deployment chaigpt --image=chaigpt:v2 --replicas=5", "Use a fresh practice namespace. Skip this if the Deployment from app.yaml already exists there.", "Keep five copies running", [["kubectl create", "Ask the API server to create a new object now."], ["deployment chaigpt", "Choose the object type and its name."], ["--image=chaigpt:v2", "Run the working v2 image in each Pod."], ["--replicas=5", "Request five Pods across the cluster."]]],
      ["kubectl create job import-chats --image=chaigpt-tools:v1 -- python import.py", "The example tools image includes Python and the import script.", "Import the beta chats", [["create job import-chats", "Create a Job named import-chats with one successful completion as its goal."], ["--image=chaigpt-tools:v1", "Use the image with the scripts."], ["--", "End kubectl options. The rest runs inside the container."], ["python import.py", "Use Python to run the import script."]]],
      ["kubectl create cronjob nightly-cleanup --image=chaigpt-tools:v1 --schedule=\"0 2 * * *\" -- python cleanup.py", "The schedule uses the controller’s local time zone by default.", "Schedule nightly cleanup", [["create cronjob nightly-cleanup", "Create a schedule named nightly-cleanup that creates Jobs."], ["--image=chaigpt-tools:v1", "Use the same tools image for each run."], ["--schedule=\"0 2 * * *\"", "Minute 0, hour 2, every day of the month, every month, every day of the week. Quotes keep the schedule together."], ["-- python cleanup.py", "Run the cleanup script inside each scheduled Job’s Pod."]]],
      ["kubectl apply -f collector.yaml", "Use the complete example file below. All images in this lesson are fictional.", "Place a collector on each eligible node", [["apply", "Create the DaemonSet or update its configuration."], ["-f collector.yaml", "Read the local YAML file. Its metadata.name is node-collector."]]],
      ["kubectl get deploy,jobs,cronjobs,ds", "Read the current namespace. The comma-separated list requests four resource types.", "Check the four workloads", [["get", "Show a snapshot of current resources."], ["deploy", "Deployments. READY compares ready Pods with the target."], ["jobs", "Jobs. COMPLETIONS counts successful finishes against the goal."], ["cronjobs", "CronJobs. SCHEDULE shows when Jobs are due."], ["ds", "DaemonSets. Compare DESIRED and READY with eligible nodes."]]],
    ], ['collector.yaml', `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: node-collector
spec:
  selector:
    matchLabels:
      app: node-collector
  template:
    metadata:
      labels:
        app: node-collector
    spec:
      containers:
      - name: collector
        image: node-collector:v1`], 'Run the chat app, import, nightly cleanup and node monitors in a practice cluster.'],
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
      ['kubectl logs job/import-chats', 'what the Job printed'],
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
  const ORDER = ['1-1.html', '1-2.html', '1-3.html', '1-q.html', '2-1.html', '2-2.html', '2-3.html', '2-4.html', '2-q.html', '3-1.html', '3-2.html', '3-3.html', '3-q.html'];
  const page = location.pathname.split('/').pop() || '1-1.html';
  const at = ORDER.indexOf(page), upto = at < 0 ? ORDER.length : at;
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const got = KIT.filter(([p]) => ORDER.indexOf(p) <= upto);
  // One cheat sheet, exam style: all commands first, then all YAML files. Course order; the tag says where you learnt it.
  const tag = t => `<i class="ltag">${t.split(' ')[0]}</i>`;
  const seenCmd = new Set(), cmds = [], files = [];
  for (const [, t, cs, y, goal] of got) {
    const steps = [];
    for (const [c, w, title, parts] of cs) {
      if (seenCmd.has(c)) continue;
      seenCmd.add(c);
      if (!parts) {
        cmds.push(`<div class="cmd"><pre>${esc(c)}</pre><span>${tag(t)}${w}</span></div>`);
        continue;
      }
      steps.push(`<div class="cmd"><h4>${steps.length + 1}. ${esc(title)}</h4>
        <pre>${esc(c)}</pre><span>${esc(w)}</span>
        <details><summary>Understand this command</summary>
          <dl>${parts.map(([part, meaning]) => `<dt><code>${esc(part)}</code></dt><dd>${esc(meaning)}</dd>`).join('')}</dl>
        </details></div>`);
    }
    if (steps.length) cmds.push(`<div class="guide"><h3>${esc(t)}</h3>
      <div>Goal: ${esc(goal || 'Run 5 copies of ChaiGPT v2.')}</div>${steps.join('')}</div>`);
    // YAML is folded: only the file name shows until you click it.
    if (y) files.push(`<details class="yf"><summary>${y[0]} ${tag(t)}</summary><pre class="yml">${esc(y[1])}</pre></details>`);
  }
  const body = got.length ? `<input id="kq" type="search" placeholder="Search: logs, init, delete…" aria-label="Search my kit"><p id="knone" hidden>No match.</p>
    <div class="ktabs" role="tablist"><button data-k="c" class="on">Commands <i>${seenCmd.size}</i></button><button data-k="y">YAML <i>${files.length}</i></button></div>
    <section data-k="c">${cmds.join('')}</section><section data-k="y" hidden>${files.join('')}</section>`
    : '<p>Nothing yet. Your first command comes in 1.2.</p>';

  const css = `
  /* Drawer tabs on the right edge. They ride along with the open panel. */
  #journey { max-width:calc(100vw - 48px) }
  .slide .top { flex-wrap:wrap; gap:6px }
  .dots { flex-wrap:wrap }
  @media(max-width:999px) {
    .bar .in { padding-inline:10px }
    .bar .step { padding-inline:8px }
    body:not(.closed) #rtabs { visibility:hidden }
  }
  #rtabs { position: fixed; top: 110px; right: 0; z-index: 3; display: flex; flex-direction: column; gap: 8px; transition: right .2s }
  body.kopen #rtabs { right: var(--kw) } body.jopen #rtabs { right: min(320px, 100vw - 48px) }
  #rtabs button { position: static; height: auto; writing-mode: vertical-rl; padding: 14px 8px; border: 1px solid var(--line); border-right: 0; border-radius: 10px 0 0 10px; background: var(--card); color: var(--ink); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: -2px 2px 8px rgba(0,0,0,.06) }
  #rtabs button { display: flex; align-items: center; gap: 8px }
  #rtabs svg { flex: none }
  #rtabs button:hover { color: var(--accent) }
  body.kopen #ktoggle, body.jopen #jtoggle { background: var(--accent); border-color: var(--accent); color: #fff }
  #kit { position: fixed; inset: 0 0 0 auto; width: var(--kw); padding: 64px 14px 24px; background: var(--card); border-left: 1px solid var(--line); overflow-y: auto; transition: translate .2s; z-index: 2 }
  :root { --kw: min(clamp(340px, 30vw, 520px), 100vw - 48px) }
  body:not(.kopen) #kit { translate: 100% 0 }
  #kit h2 { margin: 0 4px 2px; font-size: 16px } #kit > p { margin: 0 4px 12px; font-size: 13px; color: var(--muted) }
  #kit section { margin-bottom: 18px } #kit h3 { margin: 0 4px 8px; font-size: 14px; color: var(--accent) }
  #kit pre { margin: 0; padding: 8px 10px; border-radius: 8px; background: #1E2433; color: #BFDDFB; font: 400 12.5px/1.55 ui-monospace, Menlo, monospace; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;   /* light-on-dark looks bold on Mac without this */ white-space: pre-wrap; word-break: break-word; cursor: copy }
  #kit .yml { color: #D5DAE3; white-space: pre; overflow-x: auto } #kit .cmd { margin-bottom: 8px } #kit .cmd span { display: block; margin: 3px 4px 0; font-size: 12.5px; color: var(--muted) }
  #kit .guide { margin: 16px 0; font-size: 13px; line-height: 1.45 }
  #kit .guide h3 { margin: 0 0 2px }
  #kit .guide h4 { margin: 14px 0 5px; font-size: 14px }
  #kit .guide summary { cursor: pointer; color: var(--accent); padding: 4px }
  #kit .guide dl { margin: 2px 4px; padding-left: 10px; border-left: 2px solid var(--line); overflow-wrap: anywhere }
  #kit .guide dd { margin: 0 0 7px; color: var(--muted) }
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
    body.jopen main { padding-right: 392px; max-width: 1640px } body.jopen .bar { padding-right: min(320px, 100vw - 48px) } }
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
  // Keep the reader's desktop preference separate from temporary folding.
  const nav = document.querySelector('nav');
  const menu = document.getElementById('toggle');
  const drawers = [
    {id:'kit', key:'kit', cls:'kopen', button:document.getElementById('ktoggle')},
    {id:'journey', key:'jrny', cls:'jopen', button:document.getElementById('jtoggle')}
  ];
  const mobile = matchMedia('(max-width: 999px)');
  let mobileMenu = false;
  let active = mobile.matches ? null : drawers.find(d => localStorage.getItem(d.key) === 'open');
  function fit() {
    const expanded = mobile.matches ? mobileMenu :
      localStorage.getItem('idx') !== 'closed' && !(active && innerWidth < 1500);
    b.classList.toggle('closed', !expanded);
    nav.inert = !expanded;
    menu.setAttribute('aria-expanded', expanded);
    for (const d of drawers) {
      const open = d === active;
      b.classList.toggle(d.cls, open);
      document.getElementById(d.id).inert = !open;
      d.button.setAttribute('aria-expanded', open);
      d.button.setAttribute('aria-controls', d.id);
    }
    const overlay = mobile.matches && (expanded || !!active);
    document.querySelector('main').inert = overlay;
    document.querySelector('.bar').inert = overlay;
  }
  function selectDrawer(drawer) {
    active = drawer;
    mobileMenu = false;
    for (const d of drawers) localStorage.setItem(d.key, active === d ? 'open' : 'closed');
    fit();
  }
  for (const d of drawers) d.button.onclick = () => selectDrawer(active === d ? null : d);
  menu.onclick = () => {
    if (active && innerWidth < 1500) selectDrawer(null);
    else if (mobile.matches) { mobileMenu = !mobileMenu; fit(); return; }
    else { localStorage.setItem('idx', nav.inert ? 'open' : 'closed'); fit(); return; }
    if (mobile.matches) mobileMenu = true;
    else localStorage.setItem('idx', 'open');
    fit();
  };
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (active) {
      const button = active.button;
      selectDrawer(null);
      button.focus();
    } else if (mobile.matches && mobileMenu) {
      mobileMenu = false;
      fit();
      menu.focus();
    }
  });
  mobile.addEventListener('change', () => { mobileMenu = false; fit(); });
  addEventListener('resize', fit);
  addEventListener('pageshow', () => { mobileMenu = false; fit(); });
  fit();
  // Search: hide what does not match. A match inside a YAML file opens that file.
  const q = document.getElementById('kq');
  if (q) q.oninput = () => { const v = q.value.trim().toLowerCase(); let any = false;
    document.querySelectorAll('#kit section').forEach(sec => { let n = 0;
      sec.querySelectorAll('.cmd, .yf').forEach(el => { const hit = !v || el.textContent.toLowerCase().includes(v); el.hidden = !hit; n += hit;
        if (el.matches('.yf')) el.open = !!v && hit; });
      sec.querySelectorAll('.guide').forEach(group => group.hidden = !group.querySelector('.cmd:not([hidden])'));
      document.querySelector(`#kit .ktabs [data-k="${sec.dataset.k}"] i`).textContent = n; any ||= n > 0; });
    document.getElementById('knone').hidden = any; };
  document.getElementById('kit').onclick = e => { const tb = e.target.closest('.ktabs button');
    if (tb) { document.querySelectorAll('#kit .ktabs button').forEach(x => x.classList.toggle('on', x === tb));
      document.querySelectorAll('#kit section').forEach(sec => sec.hidden = sec.dataset.k !== tb.dataset.k); return; }
    const p = e.target.closest('pre'); if (!p) return;
    navigator.clipboard?.writeText(p.textContent.replace(/\s+#.*$/gm, '')); p.classList.add('copied'); setTimeout(() => p.classList.remove('copied'), 800); };
})();
