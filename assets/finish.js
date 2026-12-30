(() => {
  const screen = document.getElementById('finish');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function clear() {
    screen.querySelector('.confetti')?.remove();
  }
  function celebrate() {
    clear();
    if (reduced.matches || !Element.prototype.animate) return;
    const layer = document.createElement('div');
    layer.className = 'confetti';
    layer.setAttribute('aria-hidden', 'true');
    screen.append(layer);
    const colors = ['#ffbc35', '#60c8ae', '#ff725e', '#748dff', '#c586f5'];
    for (let i = 0; i < 100; i++) {
      const piece = document.createElement('i');
      piece.style.left = Math.random() * 100 + '%';
      piece.style.background = colors[i % colors.length];
      layer.append(piece);
      const drift = Math.random() * 240 - 120;
      const spin = Math.random() * 1200 - 600;
      piece.animate([
        { transform: 'translate(0,0)' },
        { transform: `translate(${drift}px,110vh) rotate(${spin}deg) rotateX(720deg)` }
      ], { duration: 2100 + Math.random() * 1300, delay: Math.random() * 700, easing: 'ease-in' });
    }
    setTimeout(() => layer.remove(), 4200);
  }
  document.getElementById('review-score').onclick = () => screen.close();
  document.getElementById('replay').onclick = celebrate;
  screen.addEventListener('close', clear);
  reduced.addEventListener('change', clear);
  course.celebrate = (correct, total) => {
    document.getElementById('finish-score').textContent = `Final quiz · ${correct} of ${total} correct`;
    screen.showModal();
    screen.scrollTop = 0;
    celebrate();
  };
})();
