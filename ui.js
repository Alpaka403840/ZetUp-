// Мелкие UI-хелперы: тосты, модалки, форматирование.
const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);

function fmt(n, d = 2) {
  return (parseFloat(n) || 0).toFixed(d);
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

let _toastT = null;
function toast(text) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(_toastT);
  _toastT = setTimeout(() => el.classList.remove('show'), 2500);
}

function openModal(id) { $(id).classList.add('open'); }
function closeModal(id) { $(id).classList.remove('open'); }

// Закрытие модалок по клику на фон
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal')) {
    e.target.classList.remove('open');
  }
});

function pillHtml(crash) {
  const color = crash >= 5 ? 'var(--pink)' : crash >= 2 ? 'var(--mint)' : 'var(--blue)';
  const bg = crash >= 5 ? 'rgba(255,93,145,.15)' : crash >= 2 ? 'rgba(114,240,192,.15)' : 'rgba(76,125,255,.15)';
  return `<span class="pill" style="color:${color};background:${bg}">×${parseFloat(crash).toFixed(2)}</span>`;
}