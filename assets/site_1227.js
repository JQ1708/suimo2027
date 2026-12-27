const open = document.querySelector('#open');
const env = open.querySelector('.env');
function fit() {
  // Unfolded, the envelope is three panels wide.
  const width = env.offsetWidth * 3 + env.offsetHeight * .035;
  env.style.setProperty('--fit', Math.min(1, (innerWidth - 20) / width));
  env.style.setProperty('--mid', Math.min(1, (innerWidth - 20) / (env.offsetWidth * 2 + env.offsetHeight * .07)));
}
fit();
addEventListener('resize', fit);
for (let i = 0; i < 16; i++) {
  const dot = document.createElement('i');
  dot.className = 'spark';
  dot.style.cssText = `--x:${8 + i * 53 % 86}%;--y:${35 + i * 37 % 50}%;--d:${3.5 + i % 8 * .45}s;--dx:${(i * 29 % 90) - 45}px`;
  env.append(dot);
}
// The gold cord, as on the real envelope: one plain strand across the front, no bow.
// It loosens, its two ends slip out from behind on both sides, and the whole cord slides down and off.
const string = open.querySelector('.string');
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function cord(t) {
  const slack = ease((t - .1) / 1.3), fall = Math.pow(Math.max(0, Math.min(1, (t - .85) / 1.75)), 2);
  const halves = [-1, 1].map(side => {
    const length = 153 + 95 * slack, step = length / 40, points = [];
    let x = 150, y = 210 + 330 * fall;
    for (let i = 0; i <= 40; i++) {
      points.push(x.toFixed(1) + ',' + y.toFixed(1));
      const s = i / 40;
      const droop = slack * (1.15 * s * s * (1 - 1.7 * fall) + .42 * Math.sin(s * 5.5 - t * 2.6 + side * .7) * (.25 + s));
      const angle = -side * .065 * (1 - slack) + droop;
      x += side * Math.cos(angle) * step;
      y += Math.sin(angle) * step;
    }
    return points;
  });
  const d = 'M' + halves[0].reverse().concat(halves[1].slice(1)).join('L');
  string.innerHTML = `<path class="rope" d="${d}"/><path class="twist" d="${d}"/>`;
}
cord(0);
function untie() {
  const clock = env.getAnimations()[0];
  if (!clock || !open.classList.contains('opened')) return cord(0);
  const t = clock.currentTime / 1000;
  cord(t);
  if (t < 2.8) requestAnimationFrame(untie);
}
function unfold() {
  if (open.classList.contains('opened')) return;
  open.classList.add('opened');
  untie();
}
open.querySelector('.stage').addEventListener('click', unfold);
open.querySelector('.cta').addEventListener('click', unfold);
document.querySelector('#again').addEventListener('click', () => {
  open.classList.remove('opened');
  cord(0);
  scrollTo(0, 0);
});
const turn = document.querySelector('.turn');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) turn.classList.add('seen');
  }, {threshold:1}).observe(turn);
} else turn.classList.add('seen');
// The covers become players after a tap. YouTube refuses to play inside a page opened from disk, so there the link opens instead.
const covers = [...document.querySelectorAll('.cover')];
covers.forEach(cover => cover.addEventListener('click', event => {
  if (location.protocol === 'file:') return;
  event.preventDefault();
  document.querySelectorAll('.film iframe').forEach(film => film.replaceWith(film.cover));
  const film = document.createElement('iframe');
  film.cover = cover;
  film.title = cover.dataset.title;
  film.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  film.allowFullscreen = true;
  film.referrerPolicy = 'strict-origin-when-cross-origin';
  film.src = cover.dataset.src;
  cover.replaceWith(film);
  film.focus();
}));
