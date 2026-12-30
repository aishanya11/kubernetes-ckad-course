(() => {
  const {modules, page} = course;
  const nav = document.querySelector('nav');
  const home = page === 'index.html';
  if (!home) {
    const label = document.createElement('small');
    if (!page.endsWith('-q.html')) {
      label.textContent = course.isLab(page) ? ' · Hands-on lab' : ' · Walkthrough';
    }
    const lab = document.createElement('a');
    const route = page.replace('.html', '');
    const moduleId = route.split('-')[0];
    const anchor = moduleId === '0' || route.endsWith('-q') ? 'm' + moduleId : 'l' + route;
    lab.href = 'labs.html#' + anchor;
    lab.textContent = 'ChaiGPT project';
    lab.style.color = 'inherit';
    label.append(' · ', lab);
    document.querySelector('.crumb').append(label);
  }
  const list = document.createDocumentFragment();
  for (const [id, module] of Object.entries(modules)) {
    const group = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = id + ' · ' + module.title;
    group.append(summary);
    if (page.startsWith(id+'-')) group.open = true;
    function add(key, title) {
      const a = document.createElement('a');
      a.href = id+'-'+key+'.html';
      const quiz = key === 'q';
      const prefix = quiz ? '✓' : id+'.'+key;
      a.textContent = prefix+' '+title;
      if (quiz) {
        a.className = 'quiz';
        a.setAttribute('aria-label','Quick check for module '+id);
      }
      if (page === a.getAttribute('href')) {
        a.className = 'on';
        a.setAttribute('aria-current','page');
      }
      group.append(a);
    }
    module.lessons.forEach((lesson,i) => add(i+1,lesson.title || lesson));
    if (id !== '0') add('q','Quick check');
    list.append(group);
  }
  if (home) nav.append(list);
  else nav.querySelector('.credit').before(list);
  const current = nav.querySelector('.on');
  if (current && current.offsetTop > innerHeight - 80) nav.scrollTop = current.offsetTop - innerHeight / 2;
  function restore() {
    if (!home) {
      localStorage.setItem('last-page',page);
      return;
    }
    document.querySelector('.resume')?.remove();
    nav.querySelector('.recent')?.classList.remove('recent');
    const recent = localStorage.getItem('last-page');
    if (course.pages.includes(recent)) {
      const link = document.querySelector('#syllabus a[href="'+recent+'"]');
      link.classList.add('recent');
      link.closest('details').open = true;
      const resume = document.createElement('a');
      resume.className = 'start resume';
      resume.href = recent;
      resume.textContent = 'Resume ' + (recent.includes('-q') ? 'Module '+recent[0]+' quiz' : link.textContent);
      document.querySelector('.start').before(resume);
    }
  }
  restore();
  addEventListener('pageshow', restore);
})();
