(() => {
  const {modules, page} = course;
  const nav = document.querySelector('nav');
  if (nav && !page.endsWith('-q.html')) {
    const label = document.createElement('small');
    label.textContent = course.isLab(page) ? ' · Hands-on lab' : ' · Walkthrough';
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
      a.textContent = title;
      if (page === a.getAttribute('href')) {
        a.className = 'on';
        a.setAttribute('aria-current','page');
      }
      group.append(a);
    }
    module.lessons.forEach((lesson,i) => add(i+1,id+'.'+(i+1)+' '+(lesson.title || lesson)));
    if (id !== '0') add('q','✓ Quick check');
    list.append(group);
  }
  if (nav) {
    nav.querySelector('.credit').before(list);
    const current = nav.querySelector('.on');
    if (current && current.offsetTop > innerHeight - 80) nav.scrollTop = current.offsetTop - innerHeight / 2;
  } else {
    document.querySelector('#syllabus').append(list);
  }
  function restore() {
    if (nav) {
      localStorage.setItem('last-page',page);
      return;
    }
    document.querySelector('.resume')?.remove();
    const recent = localStorage.getItem('last-page');
    if (course.pages.includes(recent)) {
      const link = document.querySelector('#syllabus a[href="'+recent+'"]');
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
