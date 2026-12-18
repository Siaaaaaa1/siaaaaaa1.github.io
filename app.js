const root = document.documentElement;
document.getElementById('lang').onclick = () => {
  root.lang = root.lang === 'en' ? 'zh-CN' : 'en';
  try { localStorage.setItem('lang',root.lang) } catch {}
};
for (const button of document.querySelectorAll('.refs button')) {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  const highlight = button.closest("article").querySelector(".highlight");
  button.onclick = () => {
    panel.hidden = !panel.hidden;
    highlight.hidden = !panel.hidden;
    button.setAttribute('aria-expanded',!panel.hidden);
  };
}

const viewer = document.querySelector('#viewer');
const full = viewer.querySelector('img');
const caption = document.querySelector('#figure-caption');
const canvas = viewer.querySelector('.canvas');
for (const link of document.querySelectorAll('.figure')) {
  link.addEventListener('click', event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    full.src = document.querySelector('#original').href = link.href;
    caption.replaceChildren(...Array.from(link.querySelector('.figure-title').children, item => item.cloneNode(true)));
    canvas.classList.remove('zoom');
    viewer.showModal();
    canvas.scrollTo(0,0);
  });
}
full.addEventListener('click',event => {
  const box = full.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  if (canvas.classList.toggle('zoom')) {
    canvas.scrollTo(x * full.width - canvas.clientWidth/2, y * full.height - canvas.clientHeight/2);
  }
});

const gallery = document.querySelector('#happywan');
const demoLink = document.querySelector('#vibrics-demo');
const movie = gallery.querySelector('video');
const choices = [...gallery.querySelectorAll('[data-clip]')];
const note = gallery.querySelector('#case-note');
const portrait = matchMedia('(max-width: 650px) and (orientation: portrait)');

function playClip(button, resumeAt = 0, autoplay = true) {
  const layout = portrait.matches ? 'tall' : 'wide';
  gallery.dataset.layout = layout;
  const path = 'assets/happywan/' + button.dataset.clip + '-' + layout;
  choices.forEach(other => other.setAttribute('aria-pressed', other === button));
  note.replaceChildren(button.querySelector('template').content.cloneNode(true));
  if (movie.getAttribute('src') !== path + '.mp4' || movie.error) {
    movie.poster = path + '.jpg';
    movie.src = path + '.mp4';
  }
  movie.currentTime = resumeAt;
  if (autoplay) movie.play().catch(() => { /* Keep native controls if playback requires another gesture. */ });
}

for (const button of choices) button.addEventListener('click', () => playClip(button));
demoLink.addEventListener('click', event => {
  if (!gallery.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  gallery.showModal();
  for (const img of gallery.querySelectorAll('img[data-src]')) {
    img.src = img.dataset.src;
    delete img.dataset.src;
  }
  playClip(choices[0]);
});
gallery.addEventListener('close', () => movie.pause());
portrait.addEventListener('change', () => {
  if (!gallery.open) return;
  const selected = gallery.querySelector('[aria-pressed=true]');
  playClip(selected, movie.currentTime, !movie.paused);
});

for (const dialog of [viewer, gallery]) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}
