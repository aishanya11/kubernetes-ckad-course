// Journey: ChaiGPT's road to 1 million users, as a quiz-show money ladder.
// Every lesson you finish brings ChaiGPT more users. Each module quiz is a checkpoint. Shared by all pages.
(() => {
  // Rungs, bottom to top: [page, users, title, what we did]. Add one row per new lesson.
  const RUNGS = [
    ['1-1.html', 100, 'ChaiGPT goes viral', 'Told Kubernetes: keep 5 copies running.'],
    ['1-2.html', 300, 'Meet the crew', 'Six small programs keep those copies alive.'],
    ['1-3.html', 600, 'Write the wish down', 'app.yaml. Kubernetes keeps fixing things to match it.'],
    ['1-q.html', 1000, 'Module 1 done', 'Checkpoint: Foundations.'],
    ['2-1.html', 2500, '“Works on my laptop”', 'Packed ChaiGPT in a container, inside a Pod.'],
    ['2-2.html', 5000, 'First Pod is live', 'pod.yaml + kubectl apply.'],
    ['2-3.html', 6500, 'Model ready', 'Download the model before startup.'],
    ['2-4.html', 8500, 'Follow the logs', 'Share logs with a sidecar.'],
    ['2-q.html', 10000, 'Module 2 done', 'Checkpoint: Pods.'],
    ['3-1.html', 15000, 'More than a chat app', 'Four kinds of work, four objects.'],
    ['3-2.html', 25000, 'Pods come back', 'Deployment → ReplicaSet → Pods, by label.'],
    ['3-3.html', 35000, 'The night shift', 'A CronJob cleans old chats at 2 AM.'],
    ['3-q.html', 50000, 'Module 3 done', 'Checkpoint: Workloads.'],
  ];
  const checkpoints = [0,1000,10000,50000,100000,200000,400000,600000,800000,1000000];
  for (const [id, module] of Object.entries(course.modules)) {
    if (+id < 4) continue;
    const start = checkpoints[id-1], span = checkpoints[id]-start;
    module.lessons.forEach((lesson,i) => {
      RUNGS.push([id+'-'+(i+1)+'.html',start+span*(i+1)/(module.lessons.length+1),lesson.title,lesson.steps[0].note]);
    });
    RUNGS.push([id+'-q.html',checkpoints[id],module.title+' · quiz','Complete all three scenarios.']);
  }
  const LATER = [];
  RUNGS.unshift(['0-1.html',0,'Local cluster','Optional setup.'],['0-2.html',0,'Smoke test','Optional local check.']);
  const page = course.page;
  const pos = p => RUNGS.findIndex(r => r[0] === p);
  const quizDone = p => { try { const a = JSON.parse(localStorage.getItem(course.quizKey(p[0]))) || []; return a.length >= 3 && a.every(x => x != null); } catch { return false; } };
  // Furthest lesson you have opened. A quiz rung counts only once all 3 answers are in.
  if (!localStorage.getItem('split-pods')) {
    const previous = Number(localStorage.getItem('jfar'));
    if (previous >= 7) localStorage.setItem('jfar', previous + 1);
    localStorage.setItem('split-pods','1');
  }
  const far = localStorage.getItem('jfar') == null ? 0 : Number(localStorage.getItem('jfar')) + 1;
  const seen = new Set(JSON.parse(localStorage.getItem('course-visits') || 'null') ||
    RUNGS.slice(2, far+2).map(r => r[0]));
  if (pos(page) >= 0) seen.add(page);
  localStorage.setItem('course-visits',JSON.stringify([...seen]));
  const done = r => r[0].includes('-q') ? quizDone(r[0]) : seen.has(r[0]);
  const countUsers = () => RUNGS.reduce((u, r, i) => done(r, i) ? r[1] : u, 0);
  const fmt = n => n >= 1e6 ? n / 1e6 + 'M' : n >= 1e3 ? n / 1e3 + 'K' : '' + n;
  const lock = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  // Top of the ladder first, like the TV show.
  let rows = LATER.slice().reverse().map(([m, u]) => `<div class="rung lock${m === 9 ? ' top' : ''}"><span class="n">${lock}</span><span class="t">${m === 9 ? '1 million users · CKAD ready' : 'Module ' + m}</span><span class="u">${fmt(u)}</span></div>`).join('');
  rows += RUNGS.map((r, i) => [r, i]).reverse().map(([[href, u, t, did], i]) => {
    const cp = href.includes('-q'), cls = ['rung', cp ? 'cp' : '', done(RUNGS[i], i) ? 'ok' : '', href === page ? 'cur' : ''].join(' ');
    return `<a class="${cls}" href="${href}" title="${course.escape(did).replaceAll('"','&quot;')}"><span class="n">${done(RUNGS[i], i) ? '✓' : ''}</span><span class="t">${course.escape(t)}${href === page ? `<small>${course.escape(did)}</small>` : ''}</span><span class="u">${fmt(u)}</span></a>`;
  }).join('');

  const css = `
  #journey { position: fixed; inset: 0 0 0 auto; width: 320px; padding: 60px 14px 24px; background: var(--card); border-left: 1px solid var(--line); overflow-y: auto; transition: translate .2s; z-index: 2; box-shadow: -8px 0 24px rgba(0,0,0,.12) }
  body:not(.jopen) #journey { translate: 100% 0; box-shadow: none }
  #journey .score { margin: 0 2px 14px; padding: 14px 16px; border-radius: 14px; background: #1E2433; color: #fff }
  #journey .score small { display: block; font-size: 12.5px; color: #A9B3C7 }
  #journey .score b { display: block; margin: 2px 0 8px; font-size: 30px; line-height: 1.1; color: #FFC94D }
  #journey .bar2 { height: 8px; border-radius: 99px; background: #3A4256; overflow: hidden }
  #journey .bar2 i { display: block; height: 100%; border-radius: 99px; background: #FFC94D }
  #journey .rung { display: flex; align-items: center; gap: 10px; margin: 3px 0; padding: 7px 12px; border-radius: 99px; color: var(--ink); text-decoration: none; font-size: 13.5px }
  #journey a.rung:hover { background: var(--soft) }
  #journey .n { flex: none; width: 16px; text-align: center; color: var(--ok); font-weight: 700 }
  #journey .t { flex: 1; display: flex; flex-direction: column } #journey .t small { font-size: 12px; opacity: .9; margin-top: 2px }
  #journey .u { font-weight: 700; font-variant-numeric: tabular-nums }
  #journey .cp .t, #journey .cp .u { color: #E8590C; font-weight: 700 }
  #journey .lock { color: var(--muted); opacity: .7 } #journey .lock .n { color: var(--muted) }
  #journey .top .t, #journey .top .u { color: #E8590C; opacity: 1; font-weight: 700 }
  #journey .rung.cur { background: #E8590C; color: #fff; border-radius: 14px } #journey .cur .t, #journey .cur .u, #journey .cur .n { color: #fff }
  @media (prefers-reduced-motion: reduce) { #journey { transition: none } }`;
  const users = countUsers();
  const pct = Math.log10(Math.max(users, 1)) / 6 * 100;   // log scale: 100 users is already a start
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<button id="jtoggle" aria-label="Show or hide ChaiGPT's journey">Journey</button>
    <aside id="journey" aria-label="ChaiGPT's journey"><div class="score"><small>ChaiGPT users</small><b>${users ? fmt(users) : '0'}</b>
    <div class="bar2"><i style="width:${pct}%"></i></div><small style="margin-top:8px">Open lessons and finish quizzes to grow. Goal: 1 million.</small></div>${rows}</aside>`);
  function refreshProgress() {
    for (const href of JSON.parse(localStorage.getItem('course-visits') || '[]')) seen.add(href);
    const total = countUsers();
    const panel = document.getElementById('journey');
    panel.querySelector('.score b').textContent = fmt(total);
    panel.querySelector('.bar2 i').style.width = Math.log10(Math.max(total, 1)) / 6 * 100 + '%';
    for (const link of panel.querySelectorAll('a.rung')) {
      const complete = done([link.getAttribute('href')]);
      link.classList.toggle('ok', complete);
      link.querySelector('.n').textContent = complete ? '✓' : '';
    }
  }
  addEventListener('quizchange', refreshProgress);
  addEventListener('pageshow', refreshProgress);
})();
