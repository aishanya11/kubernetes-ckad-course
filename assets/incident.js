(() => {
  const { page, incidents, escape } = course;
  const number = page[0];
  const incident = incidents[number];
  if (!incident || !page.endsWith('-1.html')) return;
  const key = number+'.1';
  const $ = id => document.getElementById(id);
  const answer = document.querySelector('.view') || $('pA');
  const tabs = document.querySelector('.tabs');
  const story = tabs.querySelector('p');
  story.className = 'story';
  tabs.before(story);
  tabs.classList.remove('hook');
  tabs.insertAdjacentHTML('afterbegin','<button id="tabQ">Question</button><button id="tabA">Answer</button>');
  const question = document.createElement('section');
  question.id = 'incident';
  function tiles(title,items) {
    return '<div class="goals"><h2>'+title+'</h2>'+items.map((text,i)=>
      '<div class="goal"><b>'+(i+1)+'</b><span>'+escape(text)+'</span></div>').join('')+'</div>';
  }
  question.innerHTML = '<div class="stage timeline">'+incident.timeline.map(t=>'<strong>'+escape(t)+'</strong>').join('<span aria-hidden="true">→</span>')+'</div>'+
    tiles('What you have',incident.have)+tiles('Your goal',incident.goals)+
    '<div class="card turn"><div><h2>Your turn</h2><ol class="qs">'+
    incident.questions.map(t=>'<li>'+escape(t)+'</li>').join('')+'</ol></div>'+
    '<div><label for="answer">How would you handle it?</label><textarea id="answer" aria-describedby="minimum" placeholder="Write your idea in plain English."></textarea><small id="minimum"></small> <button class="go" id="see">See answer →</button></div></div>';
  answer.before(question);
  const back = $('prev').onclick, next = $('next').onclick;
  const nextTitle = $('next').textContent;
  const input = $('answer');
  input.value = localStorage.getItem('ans-'+key) || '';
  const ready = () => input.value.trim().length >= 10;
  function sync() {
    $('see').disabled = $('tabA').disabled = !ready();
    $('next').disabled = !question.hidden && !ready();
    $('minimum').textContent = ready() ? 'Saved in this browser.' : 'Write at least 10 characters.';
  }
  function show(open, move=true) {
    open = open && ready();
    question.hidden = open;
    answer.hidden = !open;
    $('bulb').hidden = !open;
    $('tip').hidden = true;
    $('tabA').classList.toggle('on',open);
    $('tabQ').classList.toggle('on',!open);
    $('tabA').setAttribute('aria-pressed',String(open));
    $('tabQ').setAttribute('aria-pressed',String(!open));
    $('prev').textContent = open ? '← Question' : '← Back';
    $('next').textContent = open ? nextTitle : 'See answer →';
    localStorage.setItem('tab-'+key,open?'answer':'question');
    sync();
    if (move) {
      tabs.scrollIntoView({block:'nearest'});
      $(open?'tabA':'tabQ').focus({preventScroll:true});
    }
  }
  input.oninput = () => {localStorage.setItem('ans-'+key,input.value);sync();};
  $('see').onclick = $('tabA').onclick = () => show(true);
  $('tabQ').onclick = () => show(false);
  $('prev').onclick = () => question.hidden ? show(false) : back();
  $('next').onclick = () => question.hidden ? next() : show(true);
  show(localStorage.getItem('tab-'+key)==='answer',false);
})();
