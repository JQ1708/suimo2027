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
// The gold cord, as on the real envelope: one closed elastic loop, never slipOffd.
// It slides down the envelope, slips off the bottom edge, draws in to a small loop and fades.
const string = open.querySelector('.string');
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
function cord(t) {
  const y = 210 + 400 * ease((t - .1) / 2.4);
  const on = Math.min(1, (y - 210) / 290), off = Math.max(0, (y - 500) / 110);
  const half = 153 - 48 * ease(off), open = 24 * ease(off);
  // On the paper the middle drags a little behind, and one side leads, then the other.
  const drag = 17 * Math.sin(Math.PI * on), tilt = -.065 * (1 - on) - .06 * Math.sin(Math.PI * 2 * on) - .12 * off;
  const strand = side => Array.from({length:41}, (_, i) => {
    const x = -Math.cos(Math.PI * i / 40), arch = Math.sqrt(1 - x * x);
    return (150 + half * x).toFixed(1) + ',' + (y + half * x * tilt - drag * (1 - x * x) + side * open * arch).toFixed(1);
  });
  // The back strand is hidden by the envelope until the loop is past the edge.
  const d = 'M' + (off > 0 ? strand(1).concat(strand(-1).reverse()).join('L') + 'Z' : strand(1).join('L'));
  string.innerHTML = `<path class="rope" d="${d}"/><path class="twist" d="${d}"/>`;
}
cord(0);
function slipOff() {
  const clock = env.getAnimations()[0];
  if (!clock || !open.classList.contains('opened')) return cord(0);
  const t = clock.currentTime / 1000;
  cord(t);
  if (t < 2.8) requestAnimationFrame(slipOff);
}
function unfold() {
  if (open.classList.contains('opened')) return;
  open.classList.add('opened');
  slipOff();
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
