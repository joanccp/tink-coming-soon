const hero = document.querySelector('.hero');
const photos = [...hero.querySelectorAll('.shot')].sort((a, b) =>
  a.querySelector('img').getAttribute('src').localeCompare(b.querySelector('img').getAttribute('src'))
);
const gallery = hero.querySelector('.gallery-controls');
const count = gallery.querySelector('.gallery-count');
const markers = gallery.querySelector('.gallery-markers');
const playback = gallery.querySelector('.gallery-play');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const interval = 5000;
let selected = photos.findIndex(photo => photo.classList.contains('is-active'));
let playing = !reducedMotion.matches;
let changing = false;
let timer;

function schedule() {
  clearTimeout(timer);
  if (playing && !changing && !document.hidden) timer = setTimeout(() => selectPhoto((selected + 1) % photos.length), interval);
}

function updatePlayback() {
  hero.dataset.playing = String(playing && !document.hidden);
  playback.setAttribute('aria-label', playing ? 'Pause slideshow' : 'Play slideshow');
  playback.textContent = playing ? 'Ⅱ' : '▶';
  count.setAttribute('aria-live', playing ? 'off' : 'polite');
  schedule();
}

function updateSelection() {
  for (const [index, marker] of markerButtons.entries()) {
    if (index === selected) marker.setAttribute('aria-current', 'true');
    else marker.removeAttribute('aria-current');
  }
  count.textContent = 'Photo ' + (selected + 1) + ' of ' + photos.length;
}

async function selectPhoto(index) {
  if (changing || index === selected) return;
  changing = true;
  clearTimeout(timer);

  const previous = photos[selected];
  const next = photos[index];
  try {
    await next.querySelector('img').decode();
    for (const photo of photos) photo.classList.remove('is-outgoing', 'is-incoming');
    previous.classList.replace('is-active', 'is-outgoing');
    next.classList.add('is-active', 'is-incoming');
    selected = index;
    updateSelection();
  } catch (error) {
    console.warn('Could not load the next slideshow photo.', error);
  } finally {
    changing = false;
    schedule();
  }
}

const markerButtons = photos.map((_, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Show photo ' + (index + 1) + ' of ' + photos.length);
  button.addEventListener('click', () => {
    playing = false;
    updatePlayback();
    selectPhoto(index);
  });
  markers.append(button);
  return button;
});

playback.addEventListener('click', () => {
  playing = !playing;
  updatePlayback();
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) playing = false;
  updatePlayback();
});
document.addEventListener('visibilitychange', updatePlayback);
updateSelection();
gallery.hidden = false;
updatePlayback();
