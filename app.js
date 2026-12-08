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
const paymentDialog = byId('payment-dialog');
const imageDialog = byId('image-dialog');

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

function eventPoster(item, allowZoom = false) {
  const style = posters.has(item.poster) ? item.poster : 'curtain';
  const canZoom = allowZoom && Boolean(item.posterImage);
  const poster = element(canZoom ? 'button' : 'div', 'poster ' + style);
  if (item.posterImage) {
    poster.className = 'poster poster-photo';
    const image = element('img');
    const alt = 'Cartel de ' + item.title;
    image.src = item.posterImage;
    image.alt = canZoom ? '' : alt;
    if (canZoom) {
      poster.type = 'button';
      poster.classList.add('poster-zoom');
      poster.setAttribute('aria-label', 'Ampliar cartel de ' + item.title);
      poster.setAttribute('aria-haspopup', 'dialog');
      poster.addEventListener('click', () => showFullImage(item.title, item.posterImage, alt));
    }
    poster.append(image);
  } else {
    poster.setAttribute('aria-hidden', 'true');
    poster.append(element('b', '', posters.get(style)));
  }
  return poster;
}

function eventMeta(item, formatter) {
  const start = item.date ? new Date(item.date + 'T00:00:00Z') : null;
  const end = item.endDate ? new Date(item.endDate + 'T00:00:00Z') : start;
  const date = start ? formatter.formatRange(start, end) : 'Fecha por anunciar';
  return [date, item.time, item.venue].filter(Boolean).join(' · ');
}

function eventCategory(item) {
  return item.demo ? item.category + ' · Ejemplo' : item.category;
}

function eventDetails(item, meta) {
  return detailButton('Ver detalles ↗', item, item.category, meta,
    item.linkLabel ?? 'Ver boletos',
    item.pending ?? 'La información sobre boletos se anunciará aquí.');
}

byId('agenda-note').hidden = !upcoming.some((item) => item.demo);

if (upcoming.length) {
  const cards = upcoming.map((item) => {
    const card = element('article', 'event-card');
    const body = element('div', 'event-body');
    body.append(
      element('p', 'eyebrow', eventCategory(item)),
      element('h3', '', item.title),
      element('p', 'event-meta', eventMeta(item, shortDate)),
      eventDetails(item, eventMeta(item, longDate))
    );
    card.append(eventPoster(item, true), body);
    return card;
  });
  byId('event-list').replaceChildren(...cards);
}

const activeRaffle = raffles.find((item) => !item.date || (item.endDate ?? item.date) >= todayKey);
const featured = upcoming.map((item) => item.product ? {
  ...item,
  title: item.product.title,
  description: item.product.description,
  posterImage: item.product.image,
  meta: item.product.meta,
  url: item.url ?? item.product.url
} : item);
if (activeRaffle) {
  featured.push({
    ...activeRaffle,
    category: 'Rifa',
    poster: activeRaffle.poster ?? 'stories',
    linkLabel: activeRaffle.linkLabel ?? 'Consultar participación',
    pending: activeRaffle.pending ?? 'La información para participar se anunciará aquí.'
  });
}
const carouselItems = featured
  .filter((item) => !item.hideFromCarousel)
  .sort((first, second) => (first.carouselOrder ?? Number.MAX_SAFE_INTEGER) -
    (second.carouselOrder ?? Number.MAX_SAFE_INTEGER));

function showFullImage(title, src, alt) {
  byId('image-dialog-title').textContent = title;
  const image = byId('full-image');
  image.src = src;
  image.alt = alt;
  imageDialog.showModal();
  imageDialog.scrollTop = 0;
}

function rafflePosterButton(item, className, preview) {
  const button = element('button', className, preview ? '' : 'Ver cartel completo ↗');
  button.type = 'button';
  button.setAttribute('aria-haspopup', 'dialog');
  if (preview) {
    button.setAttribute('aria-label', 'Ver cartel completo de ' + item.title);
    const image = element('img');
    image.src = item.posterImage;
    image.alt = '';
    button.append(image, element('span', 'raffle-poster-label', 'Ver cartel completo ↗'));
  }
  button.addEventListener('click', () => {
    showFullImage(item.title, item.posterImage, 'Cartel de la rifa ' + item.title);
  });
  return button;
}

if (carouselItems.length) {
  const carousel = byId('featured');
  const viewport = byId('carousel-slide');
  const dots = byId('carousel-dots');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const canRotate = carouselItems.length > 1;
  let position = 0;
  let timer;
  let swipeStart;
  const buttons = canRotate ? carouselItems.map((item, index) => {
    const button = element('button');
    button.type = 'button';
    button.setAttribute('aria-label', item.title);
    button.setAttribute('aria-controls', viewport.id);
    button.addEventListener('click', () => {
      stopRotation();
      if (index !== position) showSlide(index);
    });
    return button;
  }) : [];

  function adjacentPolaroid(offset, side) {
    const item = carouselItems[(position + offset + carouselItems.length) % carouselItems.length];
    const preview = element('div', 'featured-preview featured-preview--' + side);
    preview.setAttribute('aria-hidden', 'true');
    preview.append(eventPoster(item), element('p', '', item.title));
    return preview;
  }

  function showSlide(index, direction = Math.sign(index - position)) {
    position = index;
    const item = carouselItems[position];
    const count = (position + 1) + ' / ' + carouselItems.length;
    const slide = element('div', 'featured-slide');
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'diapositiva');
    slide.setAttribute('aria-label', count);
    if (direction) slide.dataset.direction = direction < 0 ? 'previous' : 'next';

    const copy = element('div', 'featured-copy');
    const details = item.category === 'Rifa' && item.posterImage
      ? rafflePosterButton(item)
      : eventDetails(item, item.meta ?? eventMeta(item, longDate));
    details.className = 'text-button';
    const category = eventCategory(item);
    if (category) copy.append(element('p', 'eyebrow', category));
    copy.append(
      element('h2', '', item.title),
      element('p', 'featured-meta', item.meta ?? eventMeta(item, longDate))
    );
    if (item.description) copy.append(element('p', 'featured-description', item.description));
    copy.append(details);
    const poster = eventPoster(item);
    if (item.product) poster.classList.add('featured-product-photo');
    slide.append(poster, copy);
    buttons.forEach((button, i) => {
      if (i === position) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    viewport.replaceChildren(slide);
    if (carouselItems.length > 2) viewport.prepend(adjacentPolaroid(-1, 'left'));
    if (canRotate) viewport.append(adjacentPolaroid(1, 'right'));
  }

  function stopRotation() {
    clearInterval(timer);
    viewport.setAttribute('aria-live', 'polite');
  }

  showSlide(0);
  if (canRotate) {
    dots.replaceChildren(...buttons);
    dots.hidden = false;
    viewport.addEventListener('pointerdown', (event) => {
      if (event.isPrimary && event.pointerType === 'touch') {
        swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }
    });
    viewport.addEventListener('pointercancel', (event) => {
      if (swipeStart?.id === event.pointerId) swipeStart = undefined;
    });
    viewport.addEventListener('pointerup', (event) => {
      if (swipeStart?.id !== event.pointerId) return;
      const dx = event.clientX - swipeStart.x;
      const dy = event.clientY - swipeStart.y;
      swipeStart = undefined;
      if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return;
      const direction = dx < 0 ? 1 : -1;
      stopRotation();
      showSlide((position + direction + carouselItems.length) % carouselItems.length, direction);
    });
    if (!reducedMotion.matches) {
      timer = setInterval(() => {
        if (!swipeStart && !document.hidden && !document.querySelector('dialog[open]') &&
            !carousel.matches(':hover, :focus-within')) {
          showSlide((position + 1) % carouselItems.length, 1);
        }
      }, 7000);
    } else {
      stopRotation();
    }
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) stopRotation();
    });
  }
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

if (merchandise.length) {
  byId('merch-list').replaceChildren(...merchandise.map((item) => {
    const photos = [...(item.gallery ?? [])];
    if (item.image) photos.push({ src: item.image, title: item.title });
    if (!photos.length) return element('p', 'merch-product', item.title);

    const product = element('div', 'merch-product');
    const button = element('button', 'merch-image-button');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    product.append(button);

    const images = photos.map((photo) => {
      const image = element('img', 'merch-image');
      image.src = photo.src;
      image.alt = '';
      button.append(image);
      return image;
    });
    let position = 0;
    let timer;
    const dots = photos.length > 1 ? photos.map((photo, index) => {
      const dot = element('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', photo.title);
      dot.addEventListener('click', () => {
        clearInterval(timer);
        showPhoto(index);
      });
      return dot;
    }) : [];

    function showPhoto(index) {
      position = index;
      button.setAttribute('aria-label', 'Ampliar foto: ' + photos[index].title);
      images.forEach((image, i) => { image.hidden = i !== index; });
      dots.forEach((dot, i) => {
        if (i === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }

    button.addEventListener('click', () => {
      const photo = photos[position];
      showFullImage(photo.title, photo.src, photo.title);
    });
    showPhoto(0);
    if (dots.length) {
      product.classList.add('merch-gallery');
      const navigation = element('div', 'carousel-dots');
      navigation.setAttribute('role', 'group');
      navigation.setAttribute('aria-label', 'Fotos de mercancía');
      navigation.append(...dots);
      product.append(navigation);
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      if (!reducedMotion.matches) {
        timer = setInterval(() => {
          if (!document.hidden && !document.querySelector('dialog[open]') &&
              !product.matches(':hover, :focus-within')) {
            showPhoto((position + 1) % photos.length);
          }
        }, 5000);
        reducedMotion.addEventListener('change', () => {
          if (reducedMotion.matches) clearInterval(timer);
        });
      }
    }
    return product;
  }));
}

if (activeRaffle) {
  const card = byId('current-raffle');
  card.replaceChildren(element('h4', 'support-item-name', activeRaffle.title));
  if (activeRaffle.description) card.append(element('p', '', activeRaffle.description));
  if (activeRaffle.posterImage) {
    card.append(rafflePosterButton(activeRaffle, 'raffle-poster-preview', true));
  } else {
    card.append(detailButton('Ver detalles ↗', activeRaffle, 'Rifa', activeRaffle.meta,
      'Consultar participación', 'La información para participar se anunciará aquí.'));
  }
}

byId('payment-button').addEventListener('click', () => paymentDialog.showModal());
const paymentInstagram = httpsUrl(socials.Instagram);
if (paymentInstagram) {
  const link = byId('payment-instagram');
  externalLink(link, paymentInstagram);
  link.hidden = false;
}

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
