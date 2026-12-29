// The static entry pages supply their own title and route.
document.body.insertAdjacentHTML('afterbegin', `
<button id="theme" type="button" aria-label="Switch theme">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path class="moon" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>
    <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
  </svg>
</button>
<button id="toggle" aria-label="Show or hide lessons">☰</button>
<nav aria-label="Lessons">
  <div class="brand"><svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 13h19v5a9 9 0 0 1-9 9h-1a9 9 0 0 1-9-9Z" fill="var(--soft)"/><path d="M23 14h2a4 4 0 0 1 0 8h-3M4 28h21"/><path stroke="#E8590C" d="M10 9c3-3-3-4 0-7m7 7c3-3-3-4 0-7"/></svg>Learn Kubernetes</div>
  <a href="index.html" style="margin:0 0 6px;font-weight:700">Home</a>
  <p class="credit">Made with <span style="color:#E03131;font-style:normal">♥</span> by Aishanya</p>
</nav>

<main>
  <div class="crumb" id="crumb"></div>
  <h1 id="title"></h1>
  <div class="tabs hook">
    <p id="hook"></p>
    <button class="bulb" id="bulb" aria-label="Open CKAD buddy tip"><svg viewBox="0 0 52 48" width="48" height="44" aria-hidden="true"><path d="M20 3a14 14 0 0 0-8 25.5c1.6 1.2 2.5 3 2.5 5V35h11v-1.5c0-2 .9-3.8 2.5-5A14 14 0 0 0 20 3z" fill="#FFD43B" stroke="#C99700" stroke-width="2"/><circle cx="15" cy="16" r="1.8" fill="#5C4300"/><circle cx="25" cy="16" r="1.8" fill="#5C4300"/><path d="M14 21q6 6 12 0" fill="none" stroke="#5C4300" stroke-width="2" stroke-linecap="round"/><rect x="14" y="37" width="12" height="3.5" rx="1.5" fill="#9AA1B5"/><rect x="15.5" y="42" width="9" height="3.5" rx="1.5" fill="#9AA1B5"/><g><rect x="33" y="1" width="18" height="12" rx="6" fill="#fff" stroke="#3B5BDB" stroke-width="1.6"/><path d="M37 12.5 l-2 4 l5 -3.5" fill="#fff" stroke="#3B5BDB" stroke-width="1.6" stroke-linejoin="round"/><circle cx="38" cy="7" r="1.1" fill="#3B5BDB"/><circle cx="42" cy="7" r="1.1" fill="#3B5BDB"/><circle cx="46" cy="7" r="1.1" fill="#3B5BDB"/></g></svg></button>
    <div class="tip" id="tip" hidden></div>
  </div>
  <section id="pA" class="panel">
    <div class="stage" id="stage">
      <div class="lab">
        <article><b id="source"></b><pre id="command"></pre><pre id="result"></pre></article>
        <span class="linker" aria-hidden="true">→</span>
        <div class="resource" id="resource"></div>
      </div>
    </div>
    <div class="card say slide" id="slide">
      <div class="top"><span><span id="cnt"></span> <span class="keys" id="hint"></span></span><span class="dots" id="dots"></span></div>
      <div id="body" aria-live="polite"></div>
    </div>
  </section>
</main>
<div class="bar"><div class="in">
  <button class="step" id="prev">← Back</button>
  <button class="step" id="next">Next →</button>
</div></div>
`);
