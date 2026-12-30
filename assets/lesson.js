(() => {
  const {page, modules, pages, escape, quizKey} = course;
  const [number, part] = page.split('.')[0].split('-');
  const module = modules[number];
  const quiz = part === 'q';
  const lesson = quiz ? module.quiz : module.lessons[part - 1];
  const steps = quiz ? lesson.questions : lesson.steps;
  const last = steps.length + 1;
  const id = number+'.'+part;
  const storage = 'step-'+id;
  const $ = key => document.getElementById(key);
  const inline = value => escape(value).replace(/`([^`]+)`/g,'<code>$1</code>').replaceAll('\n','<br>');
  const title = quiz ? 'Quick check' : lesson.title;
  document.title = (quiz ? 'Module '+number : id) + ' · ' + title;
  $('title').textContent = title;
  $('crumb').prepend(number+' · '+module.title);
  $('hook').innerHTML = inline(lesson.hook);
  $('tip').innerHTML = '<b>CKAD buddy says…</b><br>'+inline(lesson.tip || 'Read the evidence in the diagram. Choose one answer per incident, then select ★ for your score.');
  function tip(open) {
    $('tip').hidden = !open;
    $('bulb').setAttribute('aria-expanded', String(open));
  }
  $('bulb').onclick = () => tip($('tip').hidden);
  document.addEventListener('click', e => { if (!e.target.closest('#tip,#bulb')) tip(false); });
  const index = pages.indexOf(page);
  if (number === '0' && part === '1') $('prev').textContent = '← Home';
  const next = pages[index+1] || 'index.html';
  $('prev').onclick = () => location.href = pages[index-1] || 'index.html';
  $('next').textContent = next === 'index.html' ? 'Course home →' : 'Next: '+ (quiz ? 'Module '+next[0] : next.includes('-q') ? 'Quick check' : next.slice(0,3).replace('-','.')) +' →';
  $('next').onclick = () => location.href = page === '0-2.html' ? next+'?setup' : next;
  let picks = [];
  if (quiz) {
    try {
      const data = JSON.parse(localStorage.getItem(quizKey(number)));
      if (Array.isArray(data)) picks = steps.map((q,i) => Number.isInteger(data[i]) && q.o[data[i]] ? data[i] : null);
    } catch {}
  }
  const complete = () => steps.every((_,i) => picks[i] != null);
  const revisit = q => '<a href="'+number+'-'+q.review+'.html">'+number+'.'+q.review+' · '+escape(module.lessons[q.review-1].title)+'</a>';
  function save() {
    localStorage.setItem(quizKey(number),JSON.stringify(picks));
    dispatchEvent(new Event('quizchange'));
  }
  function draw(step) {
    $('source').textContent = step.source;
    $('command').textContent = step.code;
    $('result').textContent = step.output || '';
    $('result').hidden = !step.output;
    $('resource').innerHTML = step.flow.map((node,i) =>
      '<div class="node">'+inline(node)+'</div>').join('<span class="wire" aria-hidden="true">↓</span>') +
      '<small>'+inline(step.note)+'</small>';
  }
  function recap() {
    const links = lesson.docs.map(url => {
      const name = url.split('/').filter(Boolean).pop().replace(/[-_]/g,' ');
      return '<a href="'+encodeURI(url)+'" target="_blank" rel="noopener noreferrer">'+escape(name)+'</a>';
    });
    $('body').innerHTML = '<b>'+escape(lesson.title)+'</b><div class="bigp"><p>'+inline(lesson.next)+'</p><details><summary>Official Kubernetes references</summary>'+links.join(' · ')+'</details></div>';
    if (page === '0-2.html') {
      const project = document.createElement('a');
      project.href = 'labs.html#m0';
      project.textContent = 'Before Module 1, build the ChaiGPT images for your local project →';
      $('body').append(project);
    }
  }
  function explain(step) {
    $('body').innerHTML = '<b>'+escape(step.title)+'</b><p>'+inline(step.body)+'</p>';
    if (number === '0' && part === '1' && step === steps[0]) {
      $('body').innerHTML += '<p><a href="https://docs.docker.com/get-started/get-docker/" target="_blank" rel="noopener">Install Docker</a> · <a href="https://minikube.sigs.k8s.io/docs/start/" target="_blank" rel="noopener">Install Minikube</a> · <a href="https://kubernetes.io/docs/tasks/tools/" target="_blank" rel="noopener">Install kubectl</a></p>';
    }
    if (step.parts.length) {
      $('body').innerHTML += '<details class="parts"><summary>Understand this command</summary><dl>'+
        step.parts.map(([flag,meaning])=>'<dt><code>'+escape(flag)+'</code></dt><dd>'+inline(meaning)+'</dd>').join('')+'</dl></details>';
    }
  }
  function question(q,i) {
    const pick = picks[i];
    const options = q.o.map((option,j) => {
      const status = pick == null ? '' : j === q.a ? 'right' : j === pick ? 'wrong' : '';
      return '<button class="'+status+'" '+(pick == null ? '' : 'disabled')+'><span class="letter">'+
        'ABCD'[j]+'</span><span>'+inline(option)+(status === 'wrong' ? ' ×' : status ? ' ✓' : '')+'</span></button>';
    });
    $('body').innerHTML = '<b>'+inline(q.q)+'</b><div class="opts">'+options.join('')+'</div>';
    if (pick != null) {
      $('body').innerHTML += '<p class="why" role="status"><b>'+(pick === q.a ? 'Correct.' : 'Answer '+'ABCD'[q.a]+' is correct.')+
        '</b> '+inline(q.why)+'<br>Review '+revisit(q)+'</p>';
    } else {
      $('body').querySelectorAll('button').forEach((button,j) => button.onclick = () => {
        picks[i] = j;
        save();
        show(i+1);
        const feedback = $('body').querySelector('.why');
        feedback.tabIndex = -1;
        feedback.focus({preventScroll:true});
        if (feedback.getBoundingClientRect().bottom > innerHeight-72) feedback.scrollIntoView({block:'center'});
      });
    }
  }
  function score() {
    const missed = steps.filter((q,i)=>q.a !== picks[i]);
    $('body').innerHTML = '<b>You got '+(steps.length-missed.length)+' of '+steps.length+'.</b>'+
      (missed.length ? '<p>Review '+[...new Set(missed.map(revisit))].join(' · ')+'</p>' : '')+
      '<p>'+inline(lesson.next)+'</p><button class="step" id="again">Reset and try again</button>';
    $('again').onclick = () => { picks = []; save(); show(1,true); };
  }
  let current;
  function show(n, move=false) {
    if (quiz && n === last && !complete()) n = steps.findIndex((_,i)=>picks[i]==null)+1;
    if (page === '9-q.html') {
      $('next').textContent = complete() ? 'Finish course →' : 'Course home →';
      $('next').onclick = () => {
        if (complete()) show(last,true);
        else location.href = 'index.html';
      };
    }
    current = n;
    localStorage.setItem(storage,n);
    const end = n === last;
    $('cnt').textContent = end ? (quiz ? 'Score' : 'Wrap-up') : (quiz ? 'Question ' : 'Step ')+n+' of '+steps.length;
    $('hint').textContent = end ? '· select a number to review' : quiz ? (complete() ? '· ★ for score' : picks[n-1] == null ? '· pick one answer' : '· select the next number') : '· click a number, or use ← →';
    Array.from($('dots').children).forEach((button,i)=>{
      const answered = quiz && i < steps.length && picks[i]!=null;
      button.className = (i===n-1?'on ':'')+(answered ? (picks[i]===steps[i].a?'ok':'no') : !quiz && i<n-1 ? 'done' : '');
      button.disabled = quiz && i===steps.length && !complete();
      button.setAttribute('aria-current',i===n-1?'step':'false');
    });
    $('stage').hidden = end && quiz;
    $('stage').classList.toggle('reviewing',end && !quiz);
    $('summaryGraphic')?.remove();
    if (end && !quiz) {
      const diagram = document.createElement('div');
      diagram.id = 'summaryGraphic';
      diagram.innerHTML = lesson.recap.map(([plain,term],i) =>
        '<div class="concept"><mark data-for="idea-'+i+'">'+escape(term)+'</mark>'+
        '<span id="idea-'+i+'">'+inline(plain)+'</span></div>').join('');
      $('stage').append(diagram);
    }
    if (end) quiz ? score() : recap();
    else {
      draw(steps[n-1]);
      if (!quiz) course.diagram(id+"."+n, $("resource"));
      quiz ? question(steps[n-1],n-1) : explain(steps[n-1]);
    }
    if (move && end && page === '9-q.html') course.celebrate(steps.filter((q,i)=>q.a===picks[i]).length, steps.length);
    if (move) {
      const target = end ? $('slide') : $('stage');
      if (target.getBoundingClientRect().top < 0) target.scrollIntoView({block:'start'});
    }
  }
  for (let n=1;n<=last;n++) {
    const b = document.createElement('button');
    b.textContent = n===last?'★':n;
    b.setAttribute('aria-label',n===last?(quiz?'Score':'Wrap-up'):(quiz?'Question ':'Step ')+n);
    b.onclick = () => show(n,true);
    $('dots').append(b);
  }
  document.addEventListener('keydown',e=>{
    if ($('finish')?.open) return;
    if (e.key==='Escape') tip(false);
    if (document.querySelector("#incident:not([hidden])") || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input, textarea, select, [contenteditable], aside, nav') || document.querySelector('main').inert) return;
    if (e.key==='ArrowLeft' && current>1) show(current-1,true);
    if (e.key==='ArrowRight' && current<last && !$('dots').children[current].disabled) show(current+1,true);
  });
  const saved = Number(localStorage.getItem(storage));
  show(quiz && complete() ? last : Number.isInteger(saved) && saved>0 && saved<=last ? saved : 1);
})();
