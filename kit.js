// My kit: every command and YAML file from the lessons so far, on the right. Shared by all pages.
(() => {
  // Combine custom lessons with the guides derived from each module.
  const KIT = [...course.earlyKit];
  const ORDER = course.pages;
  for (const [id, module] of Object.entries(course.modules)) {
    module.lessons.forEach((lesson,i) => {
      if (!lesson.steps) return;
      const page = id+'-'+(i+1)+'.html';
      const name = id+'.'+(i+1)+' '+lesson.title;
      const commands = lesson.steps.filter(step => step.parts.length).map(step =>
        [step.code,step.note,step.title,step.parts]);
      KIT.push([page,name,commands,lesson.files[0],lesson.hook.replaceAll("`","")]);
      for (const file of lesson.files.slice(1)) KIT.push([page,name,[],file]);
    });
  }
  KIT.sort((a,b)=>ORDER.indexOf(a[0])-ORDER.indexOf(b[0]));
  const page = location.pathname.split('/').pop() || '1-1.html';
  const at = ORDER.indexOf(page), upto = at < 0 ? ORDER.length : at;
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const got = KIT.filter(([p]) => ORDER.indexOf(p) <= upto).reverse();
  // Most recent lessons come first. Each file carries its lesson number.
  const tag = t => `<i class="ltag">${t.split(' ')[0]}</i>`;
  const cmds = [], files = [];
  let commandCount = 0;
  for (const [file, t, cs, y, goal] of got) {
    const steps = [];
    for (const [c, w, title, parts] of cs) {
      commandCount++;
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
    if (steps.length) cmds.push(`<div class="guide"><h3>${esc(t)} · ${course.isLab(file) ? 'Hands-on lab' : 'Walkthrough'}</h3>
      <div>${esc(goal || 'Run 5 copies of ChaiGPT v2.')}</div>${steps.join('')}</div>`);
    // YAML is folded: only the file name shows until you click it.
    if (y) {
      const [filename,yaml] = y;
      const download = course.isLab(file)
        ? `<a class="download" download="${filename}" href="data:text/plain;charset=utf-8,${encodeURIComponent(yaml+'\n')}">Download ${esc(filename)}</a>`
        : '';
      files.push(`<details class="yf"><summary>${esc(filename)} ${tag(t)}</summary>${download}<pre class="yml">${esc(yaml)}</pre></details>`);
    }
  }
  const body = got.length ? `<input id="kq" type="search" placeholder="Search: logs, init, delete…" aria-label="Search my kit"><p id="knone" hidden>No match.</p>
    <div class="ktabs" role="group" aria-label="Kit content"><button aria-pressed="true" data-k="c" class="on">Commands <i>${commandCount}</i></button><button aria-pressed="false" data-k="y">YAML <i>${files.length}</i></button></div>
    <section data-k="c">${cmds.join('')}</section><section data-k="y" hidden>${files.join('')}</section>`
    : '<p>Nothing yet. Your first command comes in 1.2.</p>';

  const css = `
  /* Drawer tabs on the right edge. They ride along with the open panel. */
  body.kopen #theme, body.jopen #theme { display:none }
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
  #kit .guide { overflow-wrap:anywhere; margin: 16px 0; font-size: 13px; line-height: 1.45 }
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
  #kit .download {display:block;padding:8px;color:var(--accent);font-weight:700;font-size:14px}
  #kit pre.copied { outline: 2px solid var(--ok) }
  body.kopen #kit { box-shadow: -8px 0 24px rgba(0,0,0,.12) }
  /* A right panel slides the lesson left. max-width grows too, so the lesson keeps its width when the screen has room. */
  @media (min-width: 1000px) {
    body.kopen main { padding-right: calc(var(--kw) + 72px); max-width: calc(1320px + var(--kw)) } body.kopen .bar { padding-right: var(--kw) }
    body.jopen main { padding-right: 392px; max-width: 1640px } body.jopen .bar { padding-right: min(320px, 100vw - 48px) } }
  @media (prefers-reduced-motion: reduce) { #kit, #rtabs { transition: none } }`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<button id="ktoggle" aria-label="Show or hide my kit">🧰 My kit</button>
    <aside id="kit" aria-label="Commands and YAML so far"><h2>My kit</h2><p>Examples through this lesson. Select a command or file to copy it. Check your cluster before running anything.</p>${body}</aside>`);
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
    centerJourney();
  }
  function centerJourney() {
    if (active?.id==='journey') {
      const panel = document.getElementById('journey');
      const here = panel.querySelector('.cur');
      if (here) panel.scrollTop = Math.max(0,here.offsetTop-panel.clientHeight/2);
    }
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
  addEventListener('pageshow', () => { mobileMenu = false; fit(); centerJourney(); });
  fit();
  centerJourney();
  const kit = document.getElementById('kit');
  kit.querySelectorAll('pre').forEach(pre => {
    pre.tabIndex = 0;
    pre.setAttribute('role','button');
    pre.setAttribute('aria-label','Copy '+(pre.closest('.yf')?.querySelector('summary').textContent || pre.textContent));
  });
  kit.addEventListener('keydown', e => {
    if (e.target.matches('pre') && ['Enter',' '].includes(e.key)) {
      e.preventDefault();
      e.target.click();
    }
  });
  // Search: hide what does not match. A match inside a YAML file opens that file.
  const q = document.getElementById('kq');
  if (q) q.oninput = () => { const v = q.value.trim().toLowerCase(); let any = false;
    document.querySelectorAll('#kit section').forEach(sec => { let n = 0;
      sec.querySelectorAll('.cmd, .yf').forEach(el => { const hit = !v || el.textContent.toLowerCase().includes(v); el.hidden = !hit; n += hit;
        if (el.matches('.yf')) el.open = !!v && hit; });
      sec.querySelectorAll('.guide').forEach(group => group.hidden = !group.querySelector('.cmd:not([hidden])'));
      document.querySelector(`#kit .ktabs [data-k="${sec.dataset.k}"] i`).textContent = n; any ||= n > 0; });
    const selected = document.querySelector('#kit section:not([hidden])');
    if (any && !selected.querySelector('.cmd:not([hidden]),.yf:not([hidden])')) {
      document.querySelector('#kit .ktabs button:not(.on)').click();
    }
    document.getElementById('knone').hidden = any;
  };
  document.getElementById('kit').onclick = e => { const tb = e.target.closest('.ktabs button');
    if (tb) { document.querySelectorAll('#kit .ktabs button').forEach(x => { x.classList.toggle('on', x === tb); x.setAttribute('aria-pressed', String(x===tb)); });
      document.querySelectorAll('#kit section').forEach(sec => sec.hidden = sec.dataset.k !== tb.dataset.k); return; }
    const p = e.target.closest('pre'); if (!p) return;
    Promise.resolve().then(() => navigator.clipboard.writeText(p.textContent)).then(() => {
      p.classList.add('copied');
      setTimeout(() => p.classList.remove('copied'), 900);
    }).catch(() => {
      const range = document.createRange();
      range.selectNodeContents(p);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }); };
})();
