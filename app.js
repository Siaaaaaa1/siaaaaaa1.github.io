const root = document.documentElement;
document.getElementById('lang').onclick = () => {
  root.lang = root.lang === 'en' ? 'zh-CN' : 'en';
  try { localStorage.setItem('lang',root.lang) } catch {}
};
for (const button of document.querySelectorAll('.refs button')) {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  button.onclick = () => {
    panel.hidden = !panel.hidden;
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
viewer.addEventListener('click',event => {
  if (event.target !== viewer) return;
  const box = viewer.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) viewer.close();
});

const comparison = document.querySelector('.comparison');
const preview = comparison.querySelector('.play-demo');
const movie = comparison.querySelector('video');
const videoError = document.querySelector('.demo-error');

function resetPreview(failed = false) {
  const restoreFocus = document.activeElement === movie;
  movie.hidden = true;
  preview.hidden = false;
  delete comparison.dataset.layout;
  videoError.hidden = !failed;
  if (restoreFocus) preview.focus({preventScroll:true});
}

preview.addEventListener('click', async () => {
  const layout = matchMedia('(max-width: 560px)').matches ? 'tall' : 'wide';
  comparison.dataset.layout = layout;
  videoError.hidden = true;
  preview.hidden = true;
  movie.hidden = false;
  const src = 'assets/vibrics-dance-' + layout + '.mp4';
  if (movie.getAttribute('src') !== src || movie.error) movie.src = src;
  else movie.currentTime = 0;
  movie.focus({preventScroll:true});
  try { await movie.play(); }
  catch (error) {
    if (error.name !== 'AbortError') resetPreview(true);
  }
});
movie.addEventListener('ended', () => resetPreview());
movie.addEventListener('error', () => resetPreview(true));
