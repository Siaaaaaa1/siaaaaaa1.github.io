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
