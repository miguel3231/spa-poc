import { events, merchandise, raffles, socials, videos } from './content.js';

const byId = (id) => document.getElementById(id);

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function httpsUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function externalLink(link, url) {
  link.href = url.href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
}

const dialog = byId('details');

function detailButton(label, item, category, meta, linkLabel, pending) {
  const button = element('button', 'text-button', label);
  button.type = 'button';
  button.addEventListener('click', () => {
    const url = item.demo ? null : httpsUrl(item.url);
    byId('detail-category').textContent = category;
    byId('detail-title').textContent = item.title;
    byId('detail-meta').textContent = meta;
    byId('detail-meta').hidden = !meta;
    byId('detail-description').textContent = item.description ?? '';
    byId('detail-description').hidden = !item.description;
    byId('detail-status').textContent = item.demo ? 'Contenido de ejemplo.' : url ? '' : pending;
    const link = byId('detail-link');
    link.hidden = !url;
    if (url) {
      externalLink(link, url);
      link.textContent = linkLabel + ' ↗';
    } else {
      link.removeAttribute('href');
    }
    dialog.showModal();
  });
  return button;
}

const shortDate = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC'
});
const longDate = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'long',
  timeZone: 'UTC'
});
const today = new Date();
const todayKey = [today.getFullYear(), today.getMonth() + 1, today.getDate()]
  .map((part) => String(part).padStart(2, '0')).join('-');
const upcoming = events.filter((item) => !item.date || (item.endDate ?? item.date) >= todayKey)
  .sort((first, second) => Number(!first.date) - Number(!second.date) ||
    (first.date ?? '').localeCompare(second.date ?? '') ||
    (first.time ?? '').localeCompare(second.time ?? ''));

const posters = new Map([['curtain', '✦'], ['improv', '✷'], ['stories', '✺']]);
byId('agenda-note').hidden = !upcoming.some((item) => item.demo);

if (upcoming.length) {
  const cards = upcoming.map((item) => {
    const date = item.date ? new Date(item.date + 'T00:00:00Z') : null;
    const endDate = item.endDate ? new Date(item.endDate + 'T00:00:00Z') : date;
    const style = posters.has(item.poster) ? item.poster : 'curtain';
    const card = element('article', 'event-card');
    const poster = element('div', 'poster ' + style);
    if (item.posterImage) {
      poster.className = 'poster poster-photo';
      const image = element('img');
      image.src = item.posterImage;
      image.alt = 'Cartel de ' + item.title;
      poster.append(image);
    } else {
      poster.setAttribute('aria-hidden', 'true');
      poster.append(element('b', '', posters.get(style)));
    }
    const body = element('div', 'event-body');
    const meta = [date ? shortDate.formatRange(date, endDate) : 'Fecha por anunciar', item.time, item.venue].filter(Boolean).join(' · ');
    const fullMeta = [date ? longDate.formatRange(date, endDate) : 'Fecha por anunciar', item.time, item.venue].filter(Boolean).join(' · ');
    body.append(
      element('p', 'eyebrow', item.demo ? item.category + ' · Ejemplo' : item.category),
      element('h3', '', item.title),
      element('p', 'event-meta', meta),
      detailButton('Ver detalles ↗', item, item.category, fullMeta,
        item.linkLabel ?? 'Ver boletos',
        item.pending ?? 'La información sobre boletos se anunciará aquí.')
    );
    card.append(poster, body);
    return card;
  });
  byId('event-list').replaceChildren(...cards);
}

const videoFrames = videos.flatMap((item) => {
  if (!/^[\w-]{11}$/.test(item.youtubeId ?? '')) return [];
  const figure = element('figure');
  const frame = element('iframe');
  frame.title = item.title;
  frame.loading = 'lazy';
  frame.src = 'https://www.youtube-nocookie.com/embed/' + item.youtubeId;
  frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
  frame.allowFullscreen = true;
  const caption = element('figcaption');
  const link = element('a', 'text-button', item.title + ' ↗');
  externalLink(link, new URL('https://www.youtube.com/watch?v=' + item.youtubeId));
  caption.append(link);
  figure.append(frame, caption);
  return [figure];
});
if (videoFrames.length) byId('video-list').replaceChildren(...videoFrames);

function renderSupport(id, items, category, linkLabel, pending) {
  if (!items.length) return;
  byId(id).replaceChildren(...items.map((item) => {
    const row = element('div', 'support-row');
    const button = detailButton(item.title + ' ↗', item, category, item.meta, linkLabel, pending);
    row.append(button);
    if (item.demo) row.append(element('small', '', 'Ejemplo'));
    return row;
  }));
}

renderSupport('merch-list', merchandise, 'Mercancía', 'Ver pedido',
  'La información para hacer pedidos se anunciará aquí.');
renderSupport('raffle-list', raffles, 'Rifa', 'Consultar participación',
  'La información para participar se anunciará aquí.');

const socialItems = Object.entries(socials).map(([name, value]) => {
  const url = httpsUrl(value);
  const item = element('li');
  const control = element(url ? 'a' : 'div', 'social-card');
  const logo = element('img', 'social-logo');
  logo.src = './assets/' + name.toLowerCase() + '-logo.png';
  logo.alt = '';
  const status = element('span', 'social-status', url ? '↗' : 'Próximamente');
  if (url) status.setAttribute('aria-hidden', 'true');
  control.append(logo, element('span', 'social-name', name), status);
  if (url) externalLink(control, url);
  item.append(control);
  return item;
});
byId('social-list').replaceChildren(...socialItems);
