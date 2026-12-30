// Classic scripts also work when the reader opens the course without a server.
window.course = {
  modules: {
    1: {title:'Foundations', lessons:['The problem it solves', "What's inside a cluster", 'Objects and desired state']},
    2: {title:'Pods', lessons:['Why Pods?', 'Your first Pod', 'Download the model first', 'Share and inspect logs']}
  },
  isLab: file => /^(0-[12]|7-[23]|9-[123])\.html$/.test(file),
  page: location.pathname.split('/').pop() || 'index.html',
  escape: text => String(text ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),
  quizKey: n => ({1:'quiz-1-lunch',2:'quiz-2-v3',3:'quiz-3-launch'}[n] || 'quiz-' + n),
  get pages() {
    return Object.entries(this.modules).flatMap(([id, module]) =>
      [...module.lessons.map((_,i) => id+"-"+(i+1)+".html"), ...(id==="0"?[]:[id+"-q.html"])]);
  }
};
