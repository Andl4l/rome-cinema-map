import { CATEGORIES, EXPORT_META, FILMS, HONORARY_NOTES, LOCATIONS } from './data/locations.js';
import { LOCATION_PHOTOS } from './data/photos.js';

const ROME_CENTER = [41.896, 12.482];
const ROME_ZOOM = 13;

const TILE_URLS = {
  light: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
};

const state = {
  watchFilter: 'all', // 'all' | 'watched' | 'unwatched'
  selectedFilmId: 'all',
  selectedCategory: 'all',
  searchQuery: '',
  selectedLocationId: null,
  carouselIndex: 0,
  sortKey: 'film',
  sortDir: 'asc',
  viewMode: 'both',
  mapTheme: 'light',
};

const dom = {
  statsFilmsCount: document.getElementById('visible-films-count'),
  statsCount: document.getElementById('visible-count'),
  watchFilter: document.getElementById('watch-filter'),
  workspace: document.getElementById('workspace'),
  mapSection: document.getElementById('map-section'),
  mapHint: document.getElementById('map-hint'),
  mapEmpty: document.getElementById('map-empty'),
  searchInput: document.getElementById('search-input'),
  categoryChips: document.getElementById('category-chips'),
  filmChips: document.getElementById('film-chips'),
  resetView: document.getElementById('reset-view'),
  emptyReset: document.getElementById('empty-reset'),
  themeToggle: document.getElementById('theme-toggle'),
  detailDrawer: document.getElementById('detail-drawer'),
  drawerBadges: document.getElementById('drawer-badges'),
  drawerBody: document.getElementById('drawer-body'),
  drawerClose: document.getElementById('drawer-close'),
  tableBody: document.getElementById('table-body'),
  tableCaption: document.getElementById('table-caption'),
  openHonorary: document.getElementById('open-honorary'),
  honoraryDialog: document.getElementById('honorary-dialog'),
  dialogClose: document.getElementById('dialog-close'),
  honoraryList: document.getElementById('honorary-list'),
  lightboxDialog: document.getElementById('lightbox-dialog'),
  lightboxImg: document.getElementById('lightbox-img'),
  lightboxCaption: document.getElementById('lightbox-caption'),
  lightboxClose: document.getElementById('lightbox-close'),
  lightboxPrev: document.getElementById('lightbox-prev'),
  lightboxNext: document.getElementById('lightbox-next'),
};

const map = L.map('map', {
  center: ROME_CENTER,
  zoom: ROME_ZOOM,
  zoomControl: true,
  scrollWheelZoom: true,
});

const tileLayer = L.tileLayer(TILE_URLS.light, {
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
  maxZoom: 19,
});

tileLayer.addTo(map);

// Keep Leaflet canvas flush when drawer opens/closes or viewport resizes
if (typeof ResizeObserver === 'function') {
  const ro = new ResizeObserver(() => map.invalidateSize({ animate: false }));
  ro.observe(document.querySelector('.map-wrapper'));
}

const clusterGroup = L.markerClusterGroup({
  spiderfyOnMaxZoom: true,
  showCoverageOnHover: false,
  maxClusterRadius: 34,
  iconCreateFunction: (cluster) =>
    L.divIcon({
      html: `<div class="cluster-badge">${cluster.getChildCount()}</div>`,
      className: 'marker-cluster-custom',
      iconSize: [40, 40],
    }),
});

map.addLayer(clusterGroup);

const markersById = new Map();

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getCategoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label || id;
}

function getPhotos(locId) {
  return LOCATION_PHOTOS[locId] || [];
}

function matchesWatchFilter(film) {
  if (state.watchFilter === 'watched') return film.watched === true;
  if (state.watchFilter === 'unwatched') return film.watched === false;
  return true;
}

function getAvailableFilms() {
  return FILMS.filter(matchesWatchFilter);
}

function makePinIcon(color, isSelected) {
  const stroke = isSelected ? '#221b16' : '#fffcf7';
  const strokeWidth = isSelected ? '2.5' : '1.8';
  const svg = `
    <svg width="32" height="40" viewBox="0 0 32 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 38C16 38 29 24.4 29 14.5C29 7.59644 23.1797 2 16 2C8.8203 2 3 7.59644 3 14.5C3 24.4 16 38 16 38Z" fill="${color}" stroke="${stroke}" stroke-width="${strokeWidth}"/>
      <circle cx="16" cy="14.5" r="5.5" fill="#fffcf7"/>
      <circle cx="16" cy="14.5" r="2.5" fill="${color}"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: `cinema-pin${isSelected ? ' is-selected' : ''}`,
    iconSize: [32, 40],
    iconAnchor: [16, 38],
    tooltipAnchor: [0, -34],
  });
}

function getFilteredLocations() {
  const q = state.searchQuery.trim().toLowerCase();
  const list = LOCATIONS.filter((loc) => {
    if (!matchesWatchFilter(loc.film)) return false;
    if (state.selectedFilmId !== 'all' && loc.filmId !== state.selectedFilmId) return false;
    if (state.selectedCategory !== 'all' && loc.category !== state.selectedCategory) return false;
    if (!q) return true;
    const haystack = [
      loc.nameRu,
      loc.nameIt,
      loc.address,
      loc.sceneTitle,
      loc.scene,
      loc.facts.join(' '),
      loc.film.title,
      loc.film.originalTitle,
      loc.film.year,
      loc.film.director,
      loc.film.cast.join(' '),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const dir = state.sortDir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    if (state.sortKey === 'rating') {
      const ra = a.film.userRating ?? (a.film.watched ? 0 : -1);
      const rb = b.film.userRating ?? (b.film.watched ? 0 : -1);
      if (ra !== rb) return (ra - rb) * dir;
      return a.film.title.localeCompare(b.film.title, 'ru');
    }
    if (state.sortKey === 'location') {
      return a.nameRu.localeCompare(b.nameRu, 'ru') * dir;
    }
    const cmp = a.film.title.localeCompare(b.film.title, 'ru');
    if (cmp !== 0) return cmp * dir;
    return a.nameRu.localeCompare(b.nameRu, 'ru');
  });
}

function renderWatchFilter() {
  dom.watchFilter.querySelectorAll('button[data-watch]').forEach((btn) => {
    const active = btn.dataset.watch === state.watchFilter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function renderCategoryChips() {
  dom.categoryChips.innerHTML = CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        class="cat-chip${state.selectedCategory === cat.id ? ' is-active' : ''}"
        data-category="${cat.id}"
        aria-pressed="${state.selectedCategory === cat.id}"
      >
        ${escapeHtml(cat.label)}
      </button>
    `
  ).join('');
}

function renderFilmChips() {
  const availableFilms = getAvailableFilms();
  const availableIds = new Set(availableFilms.map((f) => f.id));

  const counts = new Map();
  let totalForFilter = 0;
  for (const loc of LOCATIONS) {
    if (!availableIds.has(loc.filmId)) continue;
    counts.set(loc.filmId, (counts.get(loc.filmId) || 0) + 1);
    totalForFilter += 1;
  }

  const allChip = `
    <button
      type="button"
      class="film-chip${state.selectedFilmId === 'all' ? ' is-active' : ''}"
      data-film="all"
      style="--chip-color: #221b16"
      aria-pressed="${state.selectedFilmId === 'all'}"
    >
      <span>Все фильмы</span>
      <span class="count">${totalForFilter}</span>
    </button>
  `;

  const filmButtons = availableFilms
    .map((film) => {
      const active = state.selectedFilmId === film.id;
      return `
        <button
          type="button"
          class="film-chip${active ? ' is-active' : ''}"
          data-film="${film.id}"
          style="--chip-color: ${film.color}"
          aria-pressed="${active}"
          title="${escapeHtml(film.title)} (${film.year})${film.watched ? ' · смотрел' : ' · не смотрел'}"
        >
          <span class="dot" aria-hidden="true"></span>
          <span>${escapeHtml(film.shortTitle)}</span>
          <span class="count">${counts.get(film.id) || 0}</span>
        </button>
      `;
    })
    .join('');

  dom.filmChips.innerHTML = allChip + filmButtons;
}

function renderMarkers(filtered) {
  clusterGroup.clearLayers();
  markersById.clear();

  for (const loc of filtered) {
    const isSelected = loc.id === state.selectedLocationId;
    const marker = L.marker([loc.lat, loc.lng], {
      icon: makePinIcon(loc.film.color, isSelected),
      title: `${loc.nameRu} — ${loc.film.title}`,
    });

    const photos = getPhotos(loc.id);
    const thumbHtml = photos.length
      ? `<img class="tt-thumb" src="${escapeHtml(photos[0].url)}" alt="${escapeHtml(loc.nameRu)}" loading="lazy" />`
      : '';

    const tooltipHtml = `
      ${thumbHtml}
      <div class="tt-film">
        <span class="tt-dot" style="background:${loc.film.color}"></span>
        <span>${escapeHtml(loc.film.title)} (${loc.film.year})</span>
      </div>
      <div class="tt-place">${escapeHtml(loc.nameRu)}</div>
      <div class="tt-scene">${escapeHtml(loc.sceneTitle)}</div>
    `;

    marker.bindTooltip(tooltipHtml, {
      className: 'cinema-tooltip',
      direction: 'top',
      offset: [0, -2],
    });

    marker.on('click', () => {
      selectLocation(loc.id, { fly: true, scrollToMap: false });
    });

    clusterGroup.addLayer(marker);
    markersById.set(loc.id, marker);
  }

  dom.mapEmpty.hidden = filtered.length > 0;
}

function openLightbox(photos, idx) {
  if (!photos.length) return;
  state.carouselIndex = (idx + photos.length) % photos.length;
  const current = photos[state.carouselIndex];
  dom.lightboxImg.src = current.url;
  dom.lightboxImg.alt = current.caption || '';
  dom.lightboxCaption.textContent = `${state.carouselIndex + 1} / ${photos.length} · ${current.caption || ''}`;
  const showNav = photos.length > 1;
  dom.lightboxPrev.hidden = !showNav;
  dom.lightboxNext.hidden = !showNav;
  if (!dom.lightboxDialog.open) {
    if (typeof dom.lightboxDialog.showModal === 'function') {
      dom.lightboxDialog.showModal();
    } else {
      dom.lightboxDialog.setAttribute('open', '');
    }
  }
}

function updateCarouselSlide(loc) {
  const photos = getPhotos(loc.id);
  if (!photos.length) return;
  const safeIdx = ((state.carouselIndex % photos.length) + photos.length) % photos.length;
  state.carouselIndex = safeIdx;
  const current = photos[safeIdx];

  const mainImg = dom.drawerBody.querySelector('.carousel-main-img');
  const counter = dom.drawerBody.querySelector('.carousel-counter');
  const caption = dom.drawerBody.querySelector('.carousel-caption');
  if (mainImg) {
    mainImg.src = current.url;
    mainImg.alt = current.caption || loc.nameRu;
  }
  if (counter) counter.textContent = `${safeIdx + 1} / ${photos.length}`;
  if (caption) caption.textContent = current.caption || '';

  dom.drawerBody.querySelectorAll('.carousel-thumb').forEach((btn, i) => {
    btn.classList.toggle('is-active', i === safeIdx);
    btn.setAttribute('aria-current', i === safeIdx ? 'true' : 'false');
  });
}

function buildCarouselHtml(loc) {
  const photos = getPhotos(loc.id);
  if (!photos.length) return '';
  const safeIdx = ((state.carouselIndex % photos.length) + photos.length) % photos.length;
  const current = photos[safeIdx];
  const hasMulti = photos.length > 1;

  return `
    <div class="photo-carousel" aria-label="Фотографии локации">
      <div class="carousel-stage">
        <img
          class="carousel-main-img"
          src="${escapeHtml(current.url)}"
          alt="${escapeHtml(current.caption || loc.nameRu)}"
          loading="lazy"
          onerror="this.closest('.photo-carousel').style.display='none'"
        />
        ${
          hasMulti
            ? `
          <button type="button" class="carousel-btn carousel-prev" aria-label="Предыдущее фото">‹</button>
          <button type="button" class="carousel-btn carousel-next" aria-label="Следующее фото">›</button>
          <span class="carousel-counter">${safeIdx + 1} / ${photos.length}</span>
        `
            : ''
        }
        <button type="button" class="carousel-zoom" aria-label="Открыть фото на весь экран">⤢ Фото</button>
      </div>
      ${current.caption ? `<p class="carousel-caption">${escapeHtml(current.caption)}</p>` : ''}
      ${
        hasMulti
          ? `
        <div class="carousel-thumbs">
          ${photos
            .map(
              (ph, i) => `
            <button
              type="button"
              class="carousel-thumb${i === safeIdx ? ' is-active' : ''}"
              data-thumb-idx="${i}"
              aria-label="Фото ${i + 1}"
              aria-current="${i === safeIdx ? 'true' : 'false'}"
            >
              <img src="${escapeHtml(ph.url)}" alt="${escapeHtml(ph.caption || loc.nameRu)}" loading="lazy" />
            </button>
          `
            )
            .join('')}
        </div>
      `
          : ''
      }
    </div>
  `;
}

function renderDrawer(filtered) {
  const loc = filtered.find((l) => l.id === state.selectedLocationId);
  if (!loc) {
    dom.detailDrawer.hidden = true;
    dom.mapSection.classList.remove('has-drawer');
    setTimeout(() => map.invalidateSize(), 60);
    return;
  }

  dom.detailDrawer.hidden = false;
  dom.mapSection.classList.add('has-drawer');
  setTimeout(() => map.invalidateSize(), 60);

  const watchBadge = loc.film.watched
    ? loc.film.userRating !== null
      ? `<span class="badge badge-watched">✓ Смотрел · КП ${loc.film.userRating}/10</span>`
      : `<span class="badge badge-watched">✓ Смотрел${loc.film.watchedDate ? ` (${escapeHtml(loc.film.watchedDate)})` : ''}</span>`
    : `<span class="badge badge-unwatched">Не смотрел</span>`;

  dom.drawerBadges.innerHTML = `
    <span class="badge badge-film" style="background:${loc.film.color}">
      ${escapeHtml(loc.film.shortTitle)} (${loc.film.year})
    </span>
    <span class="badge">${escapeHtml(getCategoryLabel(loc.category))}</span>
    ${watchBadge}
  `;

  const idx = filtered.findIndex((l) => l.id === loc.id);
  const prevLoc = filtered[(idx - 1 + filtered.length) % filtered.length];
  const nextLoc = filtered[(idx + 1) % filtered.length];

  const factsHtml = loc.facts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join('');
  const photos = getPhotos(loc.id);

  dom.drawerBody.innerHTML = `
    ${buildCarouselHtml(loc)}

    <div>
      <h2 class="drawer-title">${escapeHtml(loc.nameRu)}</h2>
      <p class="drawer-orig">${escapeHtml(loc.nameIt)} · ${escapeHtml(loc.address)}</p>
    </div>

    <div class="drawer-block">
      <h3>Сцена: ${escapeHtml(loc.sceneTitle)}</h3>
      <p>${escapeHtml(loc.scene)}</p>
    </div>

    <div class="drawer-meta-grid">
      <div class="drawer-meta-row">
        <strong>Фильм:</strong>
        <span>${escapeHtml(loc.film.title)} (${escapeHtml(loc.film.originalTitle)}, ${loc.film.year})</span>
      </div>
      <div class="drawer-meta-row">
        <strong>Режиссёр:</strong>
        <span>${escapeHtml(loc.film.director)}</span>
      </div>
      <div class="drawer-meta-row">
        <strong>Актёры:</strong>
        <span>${escapeHtml(loc.film.cast.join(', '))}</span>
      </div>
    </div>

    <div class="drawer-block">
      <h3>Интересные факты и закулисье</h3>
      <ul class="facts-list">${factsHtml}</ul>
    </div>

    <div class="drawer-actions">
      <a class="btn-yt" href="${loc.youtubeSceneUrl}" target="_blank" rel="noopener noreferrer">
        ▶ Сцена на YouTube
      </a>
      <a class="btn-link-tile" href="${loc.youtubeBtsUrl}" target="_blank" rel="noopener noreferrer">
        За кадром (YouTube)
      </a>
      <a class="btn-link-tile" href="${loc.googleMapsUrl}" target="_blank" rel="noopener noreferrer">
        Открыть в Google Maps
      </a>
      <a class="btn-link-tile" href="${loc.film.kinopoiskUrl}" target="_blank" rel="noopener noreferrer">
        Кинопоиск ↗
      </a>
    </div>

    ${
      filtered.length > 1
        ? `
      <div class="drawer-nav">
        <button type="button" class="btn-ghost btn-sm" data-nav-id="${prevLoc.id}">
          ← Пред. точка
        </button>
        <button type="button" class="btn-ghost btn-sm" data-nav-id="${nextLoc.id}">
          След. точка →
        </button>
      </div>
    `
        : ''
    }
  `;

  // Wire carousel controls
  const prevBtn = dom.drawerBody.querySelector('.carousel-prev');
  const nextBtn = dom.drawerBody.querySelector('.carousel-next');
  const zoomBtn = dom.drawerBody.querySelector('.carousel-zoom');
  const mainImg = dom.drawerBody.querySelector('.carousel-main-img');

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      state.carouselIndex = (state.carouselIndex - 1 + photos.length) % photos.length;
      updateCarouselSlide(loc);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      state.carouselIndex = (state.carouselIndex + 1) % photos.length;
      updateCarouselSlide(loc);
    });
  }
  if (zoomBtn) {
    zoomBtn.addEventListener('click', () => openLightbox(photos, state.carouselIndex));
  }
  if (mainImg) {
    mainImg.addEventListener('click', () => openLightbox(photos, state.carouselIndex));
  }
  dom.drawerBody.querySelectorAll('.carousel-thumb').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.carouselIndex = Number(btn.dataset.thumbIdx);
      updateCarouselSlide(loc);
    });
  });

  dom.drawerBody.querySelectorAll('[data-nav-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectLocation(btn.dataset.navId, { fly: true, scrollToMap: false });
    });
  });
}

function renderTable(filtered) {
  dom.tableCaption.textContent =
    filtered.length === LOCATIONS.length
      ? `Показаны все ${LOCATIONS.length} точки в Риме · нажми «На карте», чтобы приблизить и полистать фото`
      : `Найдено ${filtered.length} из ${LOCATIONS.length} точек по текущему фильтру`;

  if (filtered.length === 0) {
    dom.tableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding: 28px; color: var(--text-muted);">
          Ничего не найдено. Попробуй другой запрос или сбрось фильтры.
        </td>
      </tr>
    `;
    return;
  }

  dom.tableBody.innerHTML = filtered
    .map((loc) => {
      const selected = loc.id === state.selectedLocationId;
      let statusHtml;
      if (!loc.film.watched) {
        statusHtml = `<span class="status-chip status-unwatched" title="Ещё не в твоём списке Кинопоиска">Не смотрел</span>`;
      } else if (loc.film.userRating !== null) {
        statusHtml = `<span class="rating-chip" title="Твоя оценка на Кинопоиске">${loc.film.userRating}</span>`;
      } else {
        statusHtml = `<span class="status-chip status-watched" title="Отмечен как просмотренный">✓</span>`;
      }

      return `
        <tr data-loc-id="${loc.id}" class="${selected ? 'is-selected' : ''}">
          <td>
            <div class="cell-film">
              <div class="film-title-row">
                <span class="tt-dot" style="background:${loc.film.color}"></span>
                <a
                  href="${loc.film.kinopoiskUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  onclick="event.stopPropagation()"
                >
                  ${escapeHtml(loc.film.title)}
                </a>
              </div>
              <div class="film-sub">${escapeHtml(loc.film.originalTitle)} · ${loc.film.year}</div>
            </div>
          </td>
          <td class="col-rating">${statusHtml}</td>
          <td class="cell-cast">
            <strong>${escapeHtml(loc.film.director)}</strong>
            ${escapeHtml(loc.film.cast.slice(0, 3).join(', '))}
          </td>
          <td class="cell-location">
            <strong>${escapeHtml(loc.nameRu)}</strong>
            <span>${escapeHtml(loc.nameIt)}</span>
          </td>
          <td class="cell-scene">
            <strong>${escapeHtml(loc.sceneTitle)}</strong>
            ${escapeHtml(loc.scene)}
          </td>
          <td class="col-actions">
            <div class="row-actions">
              <button
                type="button"
                class="row-btn"
                data-focus-id="${loc.id}"
                onclick="event.stopPropagation()"
              >
                На карте
              </button>
              <a
                class="row-btn row-btn-yt"
                href="${loc.youtubeSceneUrl}"
                target="_blank"
                rel="noopener noreferrer"
                onclick="event.stopPropagation()"
                title="Открыть поиск сцены на YouTube"
              >
                ▶ YT
              </a>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  dom.tableBody.querySelectorAll('tr[data-loc-id]').forEach((row) => {
    row.addEventListener('click', () => {
      selectLocation(row.dataset.locId, { fly: true, scrollToMap: true });
    });
  });

  dom.tableBody.querySelectorAll('button[data-focus-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectLocation(btn.dataset.focusId, { fly: true, scrollToMap: true });
    });
  });
}

function updateSortIndicators() {
  document.querySelectorAll('.sort-btn').forEach((btn) => {
    const ind = btn.querySelector('.sort-ind');
    if (btn.dataset.sort === state.sortKey) {
      ind.textContent = state.sortDir === 'asc' ? '↑' : '↓';
    } else {
      ind.textContent = '';
    }
  });
}

function renderAll({ fitMap = false } = {}) {
  const filtered = getFilteredLocations();
  const visibleFilms = new Set(filtered.map((l) => l.filmId)).size;
  dom.statsFilmsCount.textContent = String(visibleFilms);
  dom.statsCount.textContent = String(filtered.length);

  renderWatchFilter();
  renderCategoryChips();
  renderFilmChips();
  renderMarkers(filtered);
  renderDrawer(filtered);
  renderTable(filtered);
  updateSortIndicators();

  if (fitMap && filtered.length > 0) {
    const bounds = L.latLngBounds(filtered.map((l) => [l.lat, l.lng]));
    map.fitBounds(bounds, { padding: [44, 44], maxZoom: 15 });
  }
}

function selectLocation(locId, { fly = true, scrollToMap = false } = {}) {
  const loc = LOCATIONS.find((l) => l.id === locId);
  if (!loc) return;

  if (state.viewMode === 'table') {
    setViewMode('both');
  }

  state.selectedLocationId = locId;
  state.carouselIndex = 0;
  renderAll({ fitMap: false });

  if (scrollToMap) {
    dom.mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const marker = markersById.get(locId);
  if (marker && fly) {
    const doFly = () => {
      clusterGroup.zoomToShowLayer(marker, () => {
        map.flyTo([loc.lat, loc.lng], Math.max(map.getZoom(), 16), { duration: 0.65 });
      });
    };
    setTimeout(doFly, scrollToMap ? 260 : 80);
  }
}

function setViewMode(mode) {
  state.viewMode = mode;
  dom.workspace.dataset.view = mode;
  document.querySelectorAll('[data-view]').forEach((btn) => {
    const active = btn.dataset.view === mode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  if (mode !== 'table') {
    setTimeout(() => map.invalidateSize(), 80);
  }
}

function resetFilters() {
  state.watchFilter = 'all';
  state.selectedFilmId = 'all';
  state.selectedCategory = 'all';
  state.searchQuery = '';
  dom.searchInput.value = '';
  renderAll({ fitMap: true });
}

function renderHonoraryDialog() {
  dom.honoraryList.innerHTML = HONORARY_NOTES.map(
    (item) => `
      <article class="honorary-card">
        <div class="honorary-card-head">
          <strong>
            <a href="${item.kinopoiskUrl}" target="_blank" rel="noopener noreferrer">
              ${escapeHtml(item.title)}
            </a>
            <span style="color: var(--text-muted); font-weight: 400; font-size: 0.84rem;">
              (${escapeHtml(item.originalTitle)}, ${escapeHtml(item.year)})
            </span>
          </strong>
          <span class="honorary-where">На деле: ${escapeHtml(item.whereActually)}</span>
        </div>
        <p>${escapeHtml(item.reason)}</p>
      </article>
    `
  ).join('');
}

// Event bindings
dom.watchFilter.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-watch]');
  if (!btn) return;
  state.watchFilter = btn.dataset.watch;
  if (state.selectedFilmId !== 'all') {
    const film = FILMS.find((f) => f.id === state.selectedFilmId);
    if (film && !matchesWatchFilter(film)) {
      state.selectedFilmId = 'all';
    }
  }
  if (state.selectedLocationId) {
    const loc = LOCATIONS.find((l) => l.id === state.selectedLocationId);
    if (loc && !matchesWatchFilter(loc.film)) {
      state.selectedLocationId = null;
    }
  }
  renderAll({ fitMap: true });
});

dom.categoryChips.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-category]');
  if (!btn) return;
  state.selectedCategory = btn.dataset.category;
  renderAll({ fitMap: true });
});

dom.filmChips.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-film]');
  if (!btn) return;
  const filmId = btn.dataset.film;
  state.selectedFilmId = filmId;
  if (state.selectedLocationId) {
    const current = LOCATIONS.find((l) => l.id === state.selectedLocationId);
    if (filmId !== 'all' && current && current.filmId !== filmId) {
      state.selectedLocationId = null;
    }
  }
  renderAll({ fitMap: true });
});

dom.searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderAll({ fitMap: false });
});

dom.resetView.addEventListener('click', () => {
  state.watchFilter = 'all';
  state.selectedLocationId = null;
  state.selectedFilmId = 'all';
  state.selectedCategory = 'all';
  state.searchQuery = '';
  dom.searchInput.value = '';
  renderAll({ fitMap: false });
  map.flyTo(ROME_CENTER, ROME_ZOOM, { duration: 0.65 });
});

dom.emptyReset.addEventListener('click', resetFilters);

dom.drawerClose.addEventListener('click', () => {
  state.selectedLocationId = null;
  renderAll({ fitMap: false });
});

document.querySelectorAll('[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => setViewMode(btn.dataset.view));
});

dom.themeToggle.addEventListener('click', () => {
  const mapEl = document.getElementById('map');
  if (state.mapTheme === 'light') {
    mapEl.classList.add('is-dark-map');
    state.mapTheme = 'dark';
    dom.themeToggle.textContent = 'Светлая карта';
    dom.themeToggle.classList.add('is-active');
    dom.themeToggle.setAttribute('aria-pressed', 'true');
  } else {
    mapEl.classList.remove('is-dark-map');
    state.mapTheme = 'light';
    dom.themeToggle.textContent = 'Тёмная карта';
    dom.themeToggle.classList.remove('is-active');
    dom.themeToggle.setAttribute('aria-pressed', 'false');
  }
});

document.querySelectorAll('.sort-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      state.sortKey = key;
      state.sortDir = key === 'rating' ? 'desc' : 'asc';
    }
    renderAll({ fitMap: false });
  });
});

dom.openHonorary.addEventListener('click', () => {
  if (typeof dom.honoraryDialog.showModal === 'function') {
    dom.honoraryDialog.showModal();
  } else {
    dom.honoraryDialog.setAttribute('open', '');
  }
});

dom.dialogClose.addEventListener('click', () => dom.honoraryDialog.close());

dom.honoraryDialog.addEventListener('click', (e) => {
  const rect = dom.honoraryDialog.getBoundingClientRect();
  const inDialog =
    e.clientX >= rect.left &&
    e.clientX <= rect.right &&
    e.clientY >= rect.top &&
    e.clientY <= rect.bottom;
  if (!inDialog) dom.honoraryDialog.close();
});

// Lightbox controls
dom.lightboxClose.addEventListener('click', () => dom.lightboxDialog.close());
dom.lightboxPrev.addEventListener('click', () => {
  if (!state.selectedLocationId) return;
  const photos = getPhotos(state.selectedLocationId);
  openLightbox(photos, state.carouselIndex - 1);
  const loc = LOCATIONS.find((l) => l.id === state.selectedLocationId);
  if (loc) updateCarouselSlide(loc);
});
dom.lightboxNext.addEventListener('click', () => {
  if (!state.selectedLocationId) return;
  const photos = getPhotos(state.selectedLocationId);
  openLightbox(photos, state.carouselIndex + 1);
  const loc = LOCATIONS.find((l) => l.id === state.selectedLocationId);
  if (loc) updateCarouselSlide(loc);
});
dom.lightboxDialog.addEventListener('click', (e) => {
  if (e.target === dom.lightboxDialog) dom.lightboxDialog.close();
});

document.addEventListener('keydown', (e) => {
  if (dom.lightboxDialog.open) {
    const photos = state.selectedLocationId ? getPhotos(state.selectedLocationId) : [];
    if (e.key === 'ArrowLeft' && photos.length > 1) {
      openLightbox(photos, state.carouselIndex - 1);
      const loc = LOCATIONS.find((l) => l.id === state.selectedLocationId);
      if (loc) updateCarouselSlide(loc);
    } else if (e.key === 'ArrowRight' && photos.length > 1) {
      openLightbox(photos, state.carouselIndex + 1);
      const loc = LOCATIONS.find((l) => l.id === state.selectedLocationId);
      if (loc) updateCarouselSlide(loc);
    } else if (e.key === 'Escape') {
      dom.lightboxDialog.close();
    }
    return;
  }

  if (e.key === 'Escape') {
    if (dom.honoraryDialog.open) {
      dom.honoraryDialog.close();
    } else if (state.selectedLocationId) {
      state.selectedLocationId = null;
      renderAll({ fitMap: false });
    }
  }
});

// Initial render
renderHonoraryDialog();
renderAll({ fitMap: false });

window.__ROME_CINEMA__ = {
  meta: EXPORT_META,
  filmsCount: FILMS.length,
  locationsCount: LOCATIONS.length,
};
