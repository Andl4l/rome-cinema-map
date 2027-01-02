import { CATEGORIES, EXPORT_META, FILMS, HONORARY_NOTES, LOCATIONS } from './data/locations.js';
import { LOCATION_PHOTOS } from './data/photos.js';
import { UI_STRINGS } from './data/i18n.js';
import { FILMS_EN, HONORARY_EN, LOCATIONS_EN } from './data/translations_en.js';
import { ROUTES, buildGoogleMapsRouteUrl } from './data/routes.js';
import { initAnalytics, trackEvent } from './data/analytics.js';

const ROME_CENTER = [41.896, 12.482];
const ROME_ZOOM = 13;
const OSM_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTR =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

function detectInitialLang() {
  try {
    const saved = localStorage.getItem('rome_cinema_lang');
    if (saved === 'ru' || saved === 'en') return saved;
  } catch {}
  return navigator.language?.toLowerCase().startsWith('ru') ? 'ru' : 'ru';
}

function detectInitialTheme() {
  try {
    const saved = localStorage.getItem('rome_cinema_theme');
    if (saved === 'auto' || saved === 'light' || saved === 'dark') return saved;
  } catch {}
  return 'auto';
}

const state = {
  lang: detectInitialLang(),
  themePref: detectInitialTheme(), // 'auto' | 'light' | 'dark'
  activeSection: 'cinema', // 'cinema' | 'routes'
  // Cinema state
  watchFilter: 'all', // 'all' | 'watched' | 'unwatched'
  selectedFilmId: 'all',
  selectedCategory: 'all',
  searchQuery: '',
  selectedLocationId: null,
  carouselIndex: 0,
  sortKey: 'film',
  sortDir: 'asc',
  viewMode: 'both',
  // Routes state
  selectedRouteId: ROUTES[0].id,
  selectedCheckpointIdx: 0,
  routeCarouselIndex: 0,
  // Lightbox context
  lightboxPhotos: [],
  lightboxIdx: 0,
  lightboxTarget: null, // 'cinema' | 'route'
};

const systemDarkMq = window.matchMedia('(prefers-color-scheme: dark)');

function t() {
  return UI_STRINGS[state.lang] || UI_STRINGS.ru;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getFilmDisplay(film) {
  if (state.lang === 'en' && FILMS_EN[film.id]) {
    const tr = FILMS_EN[film.id];
    return {
      ...film,
      displayTitle: tr.title,
      displayShort: tr.shortTitle,
      displayDirector: tr.director,
      displayCast: tr.cast,
      displaySummary: tr.summary,
    };
  }
  return {
    ...film,
    displayTitle: film.title,
    displayShort: film.shortTitle,
    displayDirector: film.director,
    displayCast: film.cast,
    displaySummary: film.summary,
  };
}

function getLocDisplay(loc) {
  const filmD = getFilmDisplay(loc.film);
  if (state.lang === 'en' && LOCATIONS_EN[loc.id]) {
    const tr = LOCATIONS_EN[loc.id];
    return {
      ...loc,
      filmD,
      displayName: tr.name,
      displaySceneTitle: tr.sceneTitle,
      displayScene: tr.scene,
      displayFacts: tr.facts,
    };
  }
  return {
    ...loc,
    filmD,
    displayName: loc.nameRu,
    displaySceneTitle: loc.sceneTitle,
    displayScene: loc.scene,
    displayFacts: loc.facts,
  };
}

function getCategoryLabel(id) {
  return t().categories[id] || id;
}

function getPhotos(key) {
  return LOCATION_PHOTOS[key] || [];
}

function applyTheme() {
  const resolved =
    state.themePref === 'auto' ? (systemDarkMq.matches ? 'dark' : 'light') : state.themePref;
  document.documentElement.dataset.theme = resolved;
  const strings = t();
  const label =
    state.themePref === 'auto'
      ? strings.themeAuto
      : state.themePref === 'light'
      ? strings.themeLight
      : strings.themeDark;
  dom.themeToggle.textContent = label;
  dom.themeToggle.title = strings.themeTitle;
}

const dom = {
  // Header
  eyebrow: document.getElementById('hdr-eyebrow'),
  title: document.getElementById('hdr-title'),
  subtitle: document.getElementById('hdr-subtitle'),
  tabCinema: document.getElementById('tab-cinema'),
  tabRoutes: document.getElementById('tab-routes'),
  langSwitch: document.getElementById('lang-switch'),
  themeToggle: document.getElementById('theme-toggle'),
  openHonorary: document.getElementById('open-honorary'),
  cinemaHeaderControls: document.getElementById('cinema-header-controls'),
  statsFilmsCount: document.getElementById('visible-films-count'),
  statsCount: document.getElementById('visible-count'),
  lblStatsFilms: document.getElementById('lbl-stats-films'),
  lblStatsLocs: document.getElementById('lbl-stats-locs'),
  lblStatsSub: document.getElementById('lbl-stats-sub'),
  btnViewBoth: document.getElementById('btn-view-both'),
  btnViewMap: document.getElementById('btn-view-map'),
  btnViewTable: document.getElementById('btn-view-table'),
  // Cinema section
  cinemaSection: document.getElementById('cinema-section'),
  watchFilter: document.getElementById('watch-filter'),
  lblWatchAll: document.getElementById('lbl-watch-all'),
  lblWatchWatched: document.getElementById('lbl-watch-watched'),
  lblWatchUnwatched: document.getElementById('lbl-watch-unwatched'),
  searchInput: document.getElementById('search-input'),
  categoryChips: document.getElementById('category-chips'),
  filmChips: document.getElementById('film-chips'),
  resetView: document.getElementById('reset-view'),
  workspace: document.getElementById('workspace'),
  mapSection: document.getElementById('map-section'),
  mapHint: document.getElementById('map-hint'),
  mapEmpty: document.getElementById('map-empty'),
  lblEmptyMsg: document.getElementById('lbl-empty-msg'),
  emptyReset: document.getElementById('empty-reset'),
  detailDrawer: document.getElementById('detail-drawer'),
  drawerBadges: document.getElementById('drawer-badges'),
  drawerBody: document.getElementById('drawer-body'),
  drawerClose: document.getElementById('drawer-close'),
  tableHeading: document.getElementById('table-heading'),
  tableCaption: document.getElementById('table-caption'),
  tableBody: document.getElementById('table-body'),
  thFilm: document.getElementById('th-film'),
  thKp: document.getElementById('th-kp'),
  thCast: document.getElementById('th-cast'),
  thLocation: document.getElementById('th-location'),
  thScene: document.getElementById('th-scene'),
  thActions: document.getElementById('th-actions'),
  // Routes section
  routesWorkspace: document.getElementById('routes-workspace'),
  routesEyebrow: document.getElementById('routes-eyebrow'),
  routesTitle: document.getElementById('routes-title'),
  routesSubtitle: document.getElementById('routes-subtitle'),
  routeCards: document.getElementById('route-cards'),
  routeSummaryBar: document.getElementById('route-summary-bar'),
  routeMapHint: document.getElementById('route-map-hint'),
  routeStepsStrip: document.getElementById('route-steps-strip'),
  routeDrawerBody: document.getElementById('route-drawer-body'),
  // Footer
  footerMain: document.getElementById('footer-main'),
  footerTip: document.getElementById('footer-tip'),
  // Honorary modal
  honoraryDialog: document.getElementById('honorary-dialog'),
  honoraryEyebrow: document.getElementById('honorary-eyebrow'),
  honoraryTitle: document.getElementById('honorary-title'),
  honoraryLead: document.getElementById('honorary-lead'),
  dialogClose: document.getElementById('dialog-close'),
  honoraryList: document.getElementById('honorary-list'),
  // Lightbox
  lightboxDialog: document.getElementById('lightbox-dialog'),
  lightboxImg: document.getElementById('lightbox-img'),
  lightboxCaption: document.getElementById('lightbox-caption'),
  lightboxClose: document.getElementById('lightbox-close'),
  lightboxPrev: document.getElementById('lightbox-prev'),
  lightboxNext: document.getElementById('lightbox-next'),
};

// ===== CINEMA MAP =====
const map = L.map('map', {
  center: ROME_CENTER,
  zoom: ROME_ZOOM,
  zoomControl: true,
  scrollWheelZoom: true,
});

L.tileLayer(OSM_TILE_URL, { attribution: OSM_ATTR, maxZoom: 19 }).addTo(map);

if (typeof ResizeObserver === 'function') {
  new ResizeObserver(() => map.invalidateSize({ animate: false })).observe(
    document.querySelector('#cinema-section .map-wrapper')
  );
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

// ===== ROUTES MAP (lazy init on first open) =====
let routeMap = null;
let routeLayerGroup = null;

function ensureRouteMap() {
  if (routeMap) return routeMap;
  routeMap = L.map('route-map', {
    center: ROME_CENTER,
    zoom: 13,
    zoomControl: true,
    scrollWheelZoom: true,
  });
  L.tileLayer(OSM_TILE_URL, { attribution: OSM_ATTR, maxZoom: 19 }).addTo(routeMap);
  routeLayerGroup = L.layerGroup().addTo(routeMap);
  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => routeMap.invalidateSize({ animate: false })).observe(
      document.querySelector('.route-map-wrapper')
    );
  }
  return routeMap;
}

// ===== HELPERS =====
function matchesWatchFilter(film) {
  if (state.watchFilter === 'watched') return film.watched === true;
  if (state.watchFilter === 'unwatched') return film.watched === false;
  return true;
}

function getAvailableFilms() {
  return FILMS.filter(matchesWatchFilter);
}

function makePinIcon(color, isSelected) {
  const stroke = isSelected ? 'var(--gold)' : 'var(--pin-stroke)';
  const strokeWidth = isSelected ? '2.8' : '1.8';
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

function getPhotoCaption(photo, fallback = '') {
  if (!photo) return fallback;
  if (photo.caption && typeof photo.caption === 'object') {
    return photo.caption[state.lang] || photo.caption.ru || photo.caption.en || fallback;
  }
  return photo.caption || fallback;
}

function getPhotoKindLabel(photo) {
  const s = t();
  return photo?.kind === 'scene' ? s.photoKindScene : s.photoKindPlace;
}

function buildCarouselHtml(photos, currentIdx, altFallback) {
  if (!photos.length) return '';
  const safeIdx = ((currentIdx % photos.length) + photos.length) % photos.length;
  const current = photos[safeIdx];
  const hasMulti = photos.length > 1;
  const strings = t();
  const capText = getPhotoCaption(current, altFallback);
  const kindClass = current.kind === 'scene' ? 'carousel-kind-scene' : 'carousel-kind-place';

  return `
    <div class="photo-carousel">
      <div class="carousel-stage">
        <img
          class="carousel-main-img"
          src="${escapeHtml(current.url)}"
          alt="${escapeHtml(capText)}"
          loading="lazy"
          onerror="this.closest('.photo-carousel').style.display='none'"
        />
        <span class="carousel-kind ${kindClass}">${escapeHtml(getPhotoKindLabel(current))}</span>
        ${
          hasMulti
            ? `
          <button type="button" class="carousel-btn carousel-prev" aria-label="Previous photo">‹</button>
          <button type="button" class="carousel-btn carousel-next" aria-label="Next photo">›</button>
          <span class="carousel-counter">${safeIdx + 1} / ${photos.length}</span>
        `
            : ''
        }
        <button type="button" class="carousel-zoom">${escapeHtml(strings.btnZoomPhoto)}</button>
      </div>
      ${capText ? `<p class="carousel-caption">${escapeHtml(capText)}</p>` : ''}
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
              aria-current="${i === safeIdx ? 'true' : 'false'}"
            >
              <img src="${escapeHtml(ph.url)}" alt="${escapeHtml(getPhotoCaption(ph, altFallback))}" loading="lazy" />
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

function wireCarousel(container, photos, getIndex, setIndex, targetName) {
  if (!photos.length) return;
  const update = (newIdx) => {
    const safe = ((newIdx % photos.length) + photos.length) % photos.length;
    setIndex(safe);
    const cur = photos[safe];
    const capText = getPhotoCaption(cur, '');
    const img = container.querySelector('.carousel-main-img');
    const counter = container.querySelector('.carousel-counter');
    const cap = container.querySelector('.carousel-caption');
    const kind = container.querySelector('.carousel-kind');
    if (img) {
      img.src = cur.url;
      img.alt = capText;
    }
    if (counter) counter.textContent = `${safe + 1} / ${photos.length}`;
    if (cap) cap.textContent = capText;
    if (kind) {
      kind.textContent = getPhotoKindLabel(cur);
      kind.className = `carousel-kind ${cur.kind === 'scene' ? 'carousel-kind-scene' : 'carousel-kind-place'}`;
    }
    container.querySelectorAll('.carousel-thumb').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === safe);
      btn.setAttribute('aria-current', i === safe ? 'true' : 'false');
    });
  };

  container.querySelector('.carousel-prev')?.addEventListener('click', () => update(getIndex() - 1));
  container.querySelector('.carousel-next')?.addEventListener('click', () => update(getIndex() + 1));
  container.querySelector('.carousel-zoom')?.addEventListener('click', () =>
    openLightbox(photos, getIndex(), targetName)
  );
  container.querySelector('.carousel-main-img')?.addEventListener('click', () =>
    openLightbox(photos, getIndex(), targetName)
  );
  container.querySelectorAll('.carousel-thumb').forEach((btn) => {
    btn.addEventListener('click', () => update(Number(btn.dataset.thumbIdx)));
  });
}

function openLightbox(photos, idx, targetName) {
  if (!photos.length) return;
  state.lightboxPhotos = photos;
  state.lightboxIdx = ((idx % photos.length) + photos.length) % photos.length;
  state.lightboxTarget = targetName;
  const cur = photos[state.lightboxIdx];
  const capText = getPhotoCaption(cur, '');
  dom.lightboxImg.src = cur.url;
  dom.lightboxImg.alt = capText;
  dom.lightboxCaption.textContent = `${state.lightboxIdx + 1} / ${photos.length} · ${getPhotoKindLabel(cur)} · ${capText}`;
  const showNav = photos.length > 1;
  dom.lightboxPrev.hidden = !showNav;
  dom.lightboxNext.hidden = !showNav;
  if (!dom.lightboxDialog.open) {
    dom.lightboxDialog.showModal?.();
  }
}

function stepLightbox(delta) {
  if (!state.lightboxPhotos.length) return;
  openLightbox(state.lightboxPhotos, state.lightboxIdx + delta, state.lightboxTarget);
  if (state.lightboxTarget === 'cinema') {
    state.carouselIndex = state.lightboxIdx;
    renderCinemaDrawer(getFilteredLocations());
  } else if (state.lightboxTarget === 'route') {
    state.routeCarouselIndex = state.lightboxIdx;
    renderRoutePanel();
  }
}

// ===== STATIC UI STRINGS =====
function applyStaticStrings() {
  const s = t();
  document.documentElement.lang = state.lang;
  document.title = s.pageTitle;
  dom.eyebrow.textContent = s.eyebrow;
  dom.title.textContent = s.title;
  dom.subtitle.textContent = s.subtitle;
  dom.tabCinema.textContent = s.tabCinema;
  dom.tabRoutes.textContent = s.tabRoutes;
  dom.openHonorary.textContent = s.honoraryBtn;
  dom.lblStatsFilms.textContent = s.statsFilms;
  dom.lblStatsLocs.textContent = s.statsLocations;
  dom.lblStatsSub.textContent = s.statsSub(
    EXPORT_META.watchedFilmsCount,
    EXPORT_META.unwatchedFilmsCount
  );
  dom.btnViewBoth.textContent = s.viewBoth;
  dom.btnViewMap.textContent = s.viewMap;
  dom.btnViewTable.textContent = s.viewTable;
  dom.lblWatchAll.textContent = s.watchAll;
  dom.lblWatchWatched.textContent = s.watchWatched;
  dom.lblWatchUnwatched.textContent = s.watchUnwatched;
  dom.searchInput.placeholder = s.searchPlaceholder;
  dom.resetView.textContent = s.resetRome;
  dom.mapHint.textContent = s.mapHint;
  dom.lblEmptyMsg.textContent = s.emptyMsg;
  dom.emptyReset.textContent = s.emptyReset;
  dom.tableHeading.textContent = s.tableTitle;
  dom.thFilm.textContent = s.thFilm;
  dom.thKp.textContent = s.thKp;
  dom.thCast.textContent = s.thCast;
  dom.thLocation.textContent = s.thLocation;
  dom.thScene.textContent = s.thScene;
  dom.thActions.textContent = s.thActions;
  dom.routesEyebrow.textContent = s.routesEyebrow;
  dom.routesTitle.textContent = s.routesTitle;
  dom.routesSubtitle.textContent = s.routesSubtitle;
  dom.routeMapHint.textContent = s.routeMapHint;
  dom.footerMain.textContent = s.footerMain;
  dom.footerTip.textContent = s.footerTip;
  dom.honoraryEyebrow.textContent = s.honoraryEyebrow;
  dom.honoraryTitle.textContent = s.honoraryTitle;
  dom.honoraryLead.textContent = s.honoraryLead;

  dom.langSwitch.querySelectorAll('button[data-lang]').forEach((btn) => {
    const active = btn.dataset.lang === state.lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  applyTheme();
}

// ===== CINEMA RENDERING =====
function getFilteredLocations() {
  const q = state.searchQuery.trim().toLowerCase();
  const list = LOCATIONS.filter((loc) => {
    if (!matchesWatchFilter(loc.film)) return false;
    if (state.selectedFilmId !== 'all' && loc.filmId !== state.selectedFilmId) return false;
    if (state.selectedCategory !== 'all' && loc.category !== state.selectedCategory) return false;
    if (!q) return true;
    const d = getLocDisplay(loc);
    const haystack = [
      loc.nameRu,
      d.displayName,
      loc.nameIt,
      loc.address,
      loc.sceneTitle,
      d.displaySceneTitle,
      loc.scene,
      d.displayScene,
      loc.facts.join(' '),
      d.displayFacts.join(' '),
      loc.film.title,
      loc.film.originalTitle,
      d.filmD.displayTitle,
      loc.film.year,
      loc.film.director,
      loc.film.cast.join(' '),
      d.filmD.displayCast.join(' '),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });

  const dir = state.sortDir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    const da = getLocDisplay(a);
    const db = getLocDisplay(b);
    if (state.sortKey === 'rating') {
      const ra = a.film.userRating ?? (a.film.watched ? 0 : -1);
      const rb = b.film.userRating ?? (b.film.watched ? 0 : -1);
      if (ra !== rb) return (ra - rb) * dir;
      return da.filmD.displayTitle.localeCompare(db.filmD.displayTitle, state.lang);
    }
    if (state.sortKey === 'location') {
      return da.displayName.localeCompare(db.displayName, state.lang) * dir;
    }
    const cmp = da.filmD.displayTitle.localeCompare(db.filmD.displayTitle, state.lang);
    if (cmp !== 0) return cmp * dir;
    return da.displayName.localeCompare(db.displayName, state.lang);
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
        ${escapeHtml(getCategoryLabel(cat.id))}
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
      style="--chip-color: #b83a2d"
      aria-pressed="${state.selectedFilmId === 'all'}"
    >
      <span>${escapeHtml(t().allFilmsChip)}</span>
      <span class="count">${totalForFilter}</span>
    </button>
  `;

  const filmButtons = availableFilms
    .map((film) => {
      const fd = getFilmDisplay(film);
      const active = state.selectedFilmId === film.id;
      return `
        <button
          type="button"
          class="film-chip${active ? ' is-active' : ''}"
          data-film="${film.id}"
          style="--chip-color: ${film.color}"
          aria-pressed="${active}"
          title="${escapeHtml(fd.displayTitle)} (${film.year})"
        >
          <span class="dot" aria-hidden="true"></span>
          <span>${escapeHtml(fd.displayShort)}</span>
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
    const d = getLocDisplay(loc);
    const isSelected = loc.id === state.selectedLocationId;
    const marker = L.marker([loc.lat, loc.lng], {
      icon: makePinIcon(loc.film.color, isSelected),
      title: `${d.displayName} — ${d.filmD.displayTitle}`,
    });

    const photos = getPhotos(loc.id);
    const thumbHtml = photos.length
      ? `<img class="tt-thumb" src="${escapeHtml(photos[0].url)}" alt="${escapeHtml(d.displayName)}" loading="lazy" />`
      : '';

    marker.bindTooltip(
      `
      ${thumbHtml}
      <div class="tt-film">
        <span class="tt-dot" style="background:${loc.film.color}"></span>
        <span>${escapeHtml(d.filmD.displayTitle)} (${loc.film.year})</span>
      </div>
      <div class="tt-place">${escapeHtml(d.displayName)}</div>
      <div class="tt-scene">${escapeHtml(d.displaySceneTitle)}</div>
      `,
      { className: 'cinema-tooltip', direction: 'top', offset: [0, -2] }
    );

    marker.on('click', () => selectLocation(loc.id, { fly: true, scrollToMap: false }));
    clusterGroup.addLayer(marker);
    markersById.set(loc.id, marker);
  }

  dom.mapEmpty.hidden = filtered.length > 0;
}

function renderCinemaDrawer(filtered) {
  const s = t();
  const loc = filtered.find((l) => l.id === state.selectedLocationId);
  if (!loc) {
    dom.detailDrawer.hidden = true;
    dom.mapSection.classList.remove('has-drawer');
    setTimeout(() => map.invalidateSize(), 60);
    return;
  }

  const d = getLocDisplay(loc);
  dom.detailDrawer.hidden = false;
  dom.mapSection.classList.add('has-drawer');
  setTimeout(() => map.invalidateSize(), 60);

  const watchBadge = loc.film.watched
    ? `<span class="badge badge-watched">${escapeHtml(s.watchedBadge(loc.film.userRating, loc.film.watchedDate))}</span>`
    : `<span class="badge badge-unwatched">${escapeHtml(s.unwatchedBadge)}</span>`;

  dom.drawerBadges.innerHTML = `
    <span class="badge badge-film" style="background:${loc.film.color}">
      ${escapeHtml(d.filmD.displayShort)} (${loc.film.year})
    </span>
    <span class="badge">${escapeHtml(getCategoryLabel(loc.category))}</span>
    ${watchBadge}
  `;

  const idx = filtered.findIndex((l) => l.id === loc.id);
  const prevLoc = filtered[(idx - 1 + filtered.length) % filtered.length];
  const nextLoc = filtered[(idx + 1) % filtered.length];
  const photos = getPhotos(loc.id);

  dom.drawerBody.innerHTML = `
    ${buildCarouselHtml(photos, state.carouselIndex, d.displayName)}

    <div>
      <h2 class="drawer-title">${escapeHtml(d.displayName)}</h2>
      <p class="drawer-orig">${escapeHtml(loc.nameIt)} · ${escapeHtml(loc.address)}</p>
    </div>

    <div class="drawer-block">
      <h3>${escapeHtml(s.drawerScene)}: ${escapeHtml(d.displaySceneTitle)}</h3>
      <p>${escapeHtml(d.displayScene)}</p>
    </div>

    <div class="drawer-meta-grid">
      <div class="drawer-meta-row">
        <strong>${escapeHtml(s.drawerFilm)}</strong>
        <span>${escapeHtml(d.filmD.displayTitle)} (${escapeHtml(loc.film.originalTitle)}, ${loc.film.year})</span>
      </div>
      <div class="drawer-meta-row">
        <strong>${escapeHtml(s.drawerDirector)}</strong>
        <span>${escapeHtml(d.filmD.displayDirector)}</span>
      </div>
      <div class="drawer-meta-row">
        <strong>${escapeHtml(s.drawerCast)}</strong>
        <span>${escapeHtml(d.filmD.displayCast.join(', '))}</span>
      </div>
    </div>

    <div class="drawer-block">
      <h3>${escapeHtml(s.drawerFacts)}</h3>
      <ul class="facts-list">${d.displayFacts.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
    </div>

    <div class="drawer-actions">
      <a class="btn-yt" href="${loc.youtubeSceneUrl}" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(s.btnYtScene)}
      </a>
      <a class="btn-link-tile" href="${loc.youtubeBtsUrl}" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(s.btnYtBts)}
      </a>
      <a class="btn-link-tile" href="${loc.googleMapsUrl}" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(s.btnGmaps)}
      </a>
      <a class="btn-link-tile" href="${loc.film.kinopoiskUrl}" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(s.btnKp)}
      </a>
    </div>

    ${
      filtered.length > 1
        ? `
      <div class="drawer-nav">
        <button type="button" class="btn-ghost btn-sm" data-nav-id="${prevLoc.id}">
          ${escapeHtml(s.prevSpot)}
        </button>
        <button type="button" class="btn-ghost btn-sm" data-nav-id="${nextLoc.id}">
          ${escapeHtml(s.nextSpot)}
        </button>
      </div>
    `
        : ''
    }
  `;

  wireCarousel(
    dom.drawerBody,
    photos,
    () => state.carouselIndex,
    (v) => {
      state.carouselIndex = v;
    },
    'cinema'
  );

  dom.drawerBody.querySelectorAll('[data-nav-id]').forEach((btn) => {
    btn.addEventListener('click', () =>
      selectLocation(btn.dataset.navId, { fly: true, scrollToMap: false })
    );
  });
}

function renderTable(filtered) {
  const s = t();
  dom.tableCaption.textContent =
    filtered.length === LOCATIONS.length
      ? s.tableCaptionAll(LOCATIONS.length)
      : s.tableCaptionFiltered(filtered.length, LOCATIONS.length);

  if (filtered.length === 0) {
    dom.tableBody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding: 28px; color: var(--text-muted);">
          ${escapeHtml(s.tableEmpty)}
        </td>
      </tr>
    `;
    return;
  }

  dom.tableBody.innerHTML = filtered
    .map((loc) => {
      const d = getLocDisplay(loc);
      const selected = loc.id === state.selectedLocationId;
      let statusHtml;
      if (!loc.film.watched) {
        statusHtml = `<span class="status-chip status-unwatched">${escapeHtml(s.statusUnwatched)}</span>`;
      } else if (loc.film.userRating !== null) {
        statusHtml = `<span class="rating-chip">${loc.film.userRating}</span>`;
      } else {
        statusHtml = `<span class="status-chip status-watched">✓</span>`;
      }

      return `
        <tr data-loc-id="${loc.id}" class="${selected ? 'is-selected' : ''}">
          <td>
            <div class="cell-film">
              <div class="film-title-row">
                <span class="tt-dot" style="background:${loc.film.color}"></span>
                <a href="${loc.film.kinopoiskUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">
                  ${escapeHtml(d.filmD.displayTitle)}
                </a>
              </div>
              <div class="film-sub">${escapeHtml(loc.film.originalTitle)} · ${loc.film.year}</div>
            </div>
          </td>
          <td class="col-rating">${statusHtml}</td>
          <td class="cell-cast">
            <strong>${escapeHtml(d.filmD.displayDirector)}</strong>
            ${escapeHtml(d.filmD.displayCast.slice(0, 3).join(', '))}
          </td>
          <td class="cell-location">
            <strong>${escapeHtml(d.displayName)}</strong>
            <span>${escapeHtml(loc.nameIt)}</span>
          </td>
          <td class="cell-scene">
            <strong>${escapeHtml(d.displaySceneTitle)}</strong>
            ${escapeHtml(d.displayScene)}
          </td>
          <td class="col-actions">
            <div class="row-actions">
              <button type="button" class="row-btn" data-focus-id="${loc.id}" onclick="event.stopPropagation()">
                ${escapeHtml(s.rowOnMap)}
              </button>
              <a class="row-btn row-btn-yt" href="${loc.youtubeSceneUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">
                ▶ YT
              </a>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  dom.tableBody.querySelectorAll('tr[data-loc-id]').forEach((row) => {
    row.addEventListener('click', () =>
      selectLocation(row.dataset.locId, { fly: true, scrollToMap: true })
    );
  });
  dom.tableBody.querySelectorAll('button[data-focus-id]').forEach((btn) => {
    btn.addEventListener('click', () =>
      selectLocation(btn.dataset.focusId, { fly: true, scrollToMap: true })
    );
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

function renderHonoraryDialog() {
  const s = t();
  dom.honoraryList.innerHTML = HONORARY_NOTES.map((item, i) => {
    const en = state.lang === 'en' ? HONORARY_EN[i] : null;
    const title = state.lang === 'en' ? item.originalTitle : item.title;
    const where = en ? en.whereActually : item.whereActually;
    const reason = en ? en.reason : item.reason;
    return `
      <article class="honorary-card">
        <div class="honorary-card-head">
          <strong>
            <a href="${item.kinopoiskUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(title)}</a>
            <span style="color: var(--text-muted); font-weight: 400; font-size: 0.84rem;">
              (${escapeHtml(item.year)})
            </span>
          </strong>
          <span class="honorary-where">${escapeHtml(s.honoraryActually)} ${escapeHtml(where)}</span>
        </div>
        <p>${escapeHtml(reason)}</p>
      </article>
    `;
  }).join('');
}

function renderCinemaAll({ fitMap = false } = {}) {
  const filtered = getFilteredLocations();
  dom.statsFilmsCount.textContent = String(new Set(filtered.map((l) => l.filmId)).size);
  dom.statsCount.textContent = String(filtered.length);
  renderWatchFilter();
  renderCategoryChips();
  renderFilmChips();
  renderMarkers(filtered);
  renderCinemaDrawer(filtered);
  renderTable(filtered);
  updateSortIndicators();

  if (fitMap && filtered.length > 0) {
    map.fitBounds(L.latLngBounds(filtered.map((l) => [l.lat, l.lng])), {
      padding: [44, 44],
      maxZoom: 15,
    });
  }
}

function selectLocation(locId, { fly = true, scrollToMap = false } = {}) {
  const loc = LOCATIONS.find((l) => l.id === locId);
  if (!loc) return;
  trackEvent('open_location', { id: locId, film: loc.filmId });
  if (state.viewMode === 'table') setViewMode('both');
  state.selectedLocationId = locId;
  state.carouselIndex = 0;
  renderCinemaAll({ fitMap: false });

  if (scrollToMap) {
    dom.mapSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const marker = markersById.get(locId);
  if (marker && fly) {
    setTimeout(() => {
      clusterGroup.zoomToShowLayer(marker, () => {
        map.flyTo([loc.lat, loc.lng], Math.max(map.getZoom(), 16), { duration: 0.65 });
      });
    }, scrollToMap ? 260 : 80);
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
  if (mode !== 'table') setTimeout(() => map.invalidateSize(), 80);
}

// ===== ROUTES RENDERING =====
function getActiveRoute() {
  return ROUTES.find((r) => r.id === state.selectedRouteId) || ROUTES[0];
}

function renderRouteCards() {
  const s = t();
  dom.routeCards.innerHTML = ROUTES.map((route) => {
    const active = route.id === state.selectedRouteId;
    return `
      <button
        type="button"
        class="route-card${active ? ' is-active' : ''}"
        data-route-id="${route.id}"
        style="--route-color: ${route.color}"
        aria-pressed="${active}"
      >
        <div class="route-card-top">
          <span class="route-emoji">${route.icon}</span>
          <span class="route-meta-pill">${route.distanceKm} ${s.routeKm} · ~${route.durationMin} ${s.routeMin}</span>
        </div>
        <h3>${escapeHtml(route.title[state.lang])}</h3>
        <p>${escapeHtml(route.subtitle[state.lang])}</p>
      </button>
    `;
  }).join('');

  dom.routeCards.querySelectorAll('button[data-route-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedRouteId = btn.dataset.routeId;
      state.selectedCheckpointIdx = 0;
      state.routeCarouselIndex = 0;
      trackEvent('select_route', { route: state.selectedRouteId });
      renderRoutesAll({ fit: true });
    });
  });
}

function renderRouteSummary() {
  const s = t();
  const route = getActiveRoute();
  const gmapsUrl = buildGoogleMapsRouteUrl(route.checkpoints);
  dom.routeSummaryBar.innerHTML = `
    <div class="route-summary-text">
      <p>${escapeHtml(route.summary[state.lang])}</p>
      <div class="best-time">
        <strong>${escapeHtml(s.routeBestTime)}</strong> ${escapeHtml(route.bestTime[state.lang])} ·
        ${route.checkpoints.length} ${escapeHtml(s.routeCheckpoints)}
      </div>
    </div>
    <a class="btn-primary" href="${gmapsUrl}" target="_blank" rel="noopener noreferrer">
      ${escapeHtml(s.routeOpenGmaps)}
    </a>
  `;
}

function renderRouteMap({ fit = false } = {}) {
  const rm = ensureRouteMap();
  routeLayerGroup.clearLayers();
  const route = getActiveRoute();
  const latlngs = route.checkpoints.map((cp) => [cp.lat, cp.lng]);

  // Dashed walking polyline
  L.polyline(latlngs, {
    color: route.color,
    weight: 4,
    opacity: 0.85,
    dashArray: '8 8',
  }).addTo(routeLayerGroup);

  route.checkpoints.forEach((cp, idx) => {
    const isSelected = idx === state.selectedCheckpointIdx;
    const icon = L.divIcon({
      html: `<div class="route-pin-badge${isSelected ? ' is-selected' : ''}" style="--pin-color:${route.color}">${idx + 1}</div>`,
      className: 'route-pin-icon',
      iconSize: [34, 34],
      iconAnchor: [17, 17],
      tooltipAnchor: [0, -18],
    });

    const photos = getPhotos(cp.photoKey);
    const thumbHtml = photos.length
      ? `<img class="tt-thumb" src="${escapeHtml(photos[0].url)}" alt="${escapeHtml(cp.name[state.lang])}" loading="lazy" />`
      : '';

    const marker = L.marker([cp.lat, cp.lng], { icon });
    marker.bindTooltip(
      `
      ${thumbHtml}
      <div class="tt-film">
        <span class="tt-dot" style="background:${route.color}"></span>
        <span>#${idx + 1} · ${escapeHtml(route.title[state.lang])}</span>
      </div>
      <div class="tt-place">${escapeHtml(cp.name[state.lang])}</div>
      <div class="tt-scene">${escapeHtml(cp.tagline[state.lang])}</div>
      `,
      { className: 'cinema-tooltip', direction: 'top', offset: [0, -4] }
    );

    marker.on('click', () => {
      state.selectedCheckpointIdx = idx;
      state.routeCarouselIndex = 0;
      renderRouteMap({ fit: false });
      renderRoutePanel();
      rm.flyTo([cp.lat, cp.lng], Math.max(rm.getZoom(), 15), { duration: 0.55 });
    });

    marker.addTo(routeLayerGroup);
  });

  if (fit && latlngs.length > 0) {
    rm.fitBounds(L.latLngBounds(latlngs), { padding: [46, 46], maxZoom: 15 });
  }
}

function renderRoutePanel() {
  const s = t();
  const route = getActiveRoute();
  const cp = route.checkpoints[state.selectedCheckpointIdx] || route.checkpoints[0];
  const total = route.checkpoints.length;
  const photos = getPhotos(cp.photoKey);
  const gmapsSpot = `https://www.google.com/maps/search/?api=1&query=${cp.lat},${cp.lng}`;

  dom.routeStepsStrip.innerHTML = route.checkpoints
    .map(
      (item, idx) => `
      <button
        type="button"
        class="step-pill${idx === state.selectedCheckpointIdx ? ' is-active' : ''}"
        style="--route-color: ${route.color}"
        data-cp-idx="${idx}"
        aria-pressed="${idx === state.selectedCheckpointIdx}"
      >
        <span>${idx + 1}</span>
      </button>
    `
    )
    .join('');

  dom.routeStepsStrip.querySelectorAll('button[data-cp-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.cpIdx);
      state.selectedCheckpointIdx = idx;
      state.routeCarouselIndex = 0;
      renderRouteMap({ fit: false });
      renderRoutePanel();
      const target = route.checkpoints[idx];
      routeMap?.flyTo([target.lat, target.lng], Math.max(routeMap.getZoom(), 15), { duration: 0.55 });
    });
  });

  dom.routeDrawerBody.innerHTML = `
    <div class="drawer-badges">
      <span class="badge badge-film" style="background:${route.color}">
        ${route.icon} ${escapeHtml(s.cpOf(state.selectedCheckpointIdx + 1, total))}
      </span>
    </div>

    ${buildCarouselHtml(photos, state.routeCarouselIndex, cp.name[state.lang])}

    <div>
      <h2 class="drawer-title">${escapeHtml(cp.name[state.lang])}</h2>
      <p class="drawer-orig">${escapeHtml(cp.nameIt)} · ${escapeHtml(cp.address)}</p>
    </div>

    <div class="drawer-block">
      <h3>${escapeHtml(s.cpStoryTitle)}</h3>
      <p>${escapeHtml(cp.story[state.lang])}</p>
    </div>

    <div class="drawer-block drawer-block-tip">
      <h3>💡 ${escapeHtml(s.cpTipTitle)}</h3>
      <p>${escapeHtml(cp.tip[state.lang])}</p>
    </div>

    <div class="drawer-actions drawer-actions-single">
      <a class="btn-link-tile" href="${gmapsSpot}" target="_blank" rel="noopener noreferrer">
        ${escapeHtml(s.cpOpenGmaps)}
      </a>
    </div>

    <div class="drawer-nav">
      <button type="button" class="btn-ghost btn-sm" id="cp-prev-btn">${escapeHtml(s.cpPrev)}</button>
      <button type="button" class="btn-ghost btn-sm" id="cp-next-btn">${escapeHtml(s.cpNext)}</button>
    </div>
  `;

  wireCarousel(
    dom.routeDrawerBody,
    photos,
    () => state.routeCarouselIndex,
    (v) => {
      state.routeCarouselIndex = v;
    },
    'route'
  );

  dom.routeDrawerBody.querySelector('#cp-prev-btn')?.addEventListener('click', () => {
    state.selectedCheckpointIdx = (state.selectedCheckpointIdx - 1 + total) % total;
    state.routeCarouselIndex = 0;
    renderRouteMap({ fit: false });
    renderRoutePanel();
    const target = route.checkpoints[state.selectedCheckpointIdx];
    routeMap?.flyTo([target.lat, target.lng], Math.max(routeMap.getZoom(), 15), { duration: 0.55 });
  });

  dom.routeDrawerBody.querySelector('#cp-next-btn')?.addEventListener('click', () => {
    state.selectedCheckpointIdx = (state.selectedCheckpointIdx + 1) % total;
    state.routeCarouselIndex = 0;
    renderRouteMap({ fit: false });
    renderRoutePanel();
    const target = route.checkpoints[state.selectedCheckpointIdx];
    routeMap?.flyTo([target.lat, target.lng], Math.max(routeMap.getZoom(), 15), { duration: 0.55 });
  });
}

function renderRoutesAll({ fit = false } = {}) {
  renderRouteCards();
  renderRouteSummary();
  renderRouteMap({ fit });
  renderRoutePanel();
}

function switchSection(section) {
  state.activeSection = section;
  trackEvent('switch_section', { section });
  const isCinema = section === 'cinema';
  dom.cinemaSection.hidden = !isCinema;
  dom.cinemaHeaderControls.hidden = !isCinema;
  dom.routesWorkspace.hidden = isCinema;

  dom.tabCinema.classList.toggle('is-active', isCinema);
  dom.tabCinema.setAttribute('aria-pressed', String(isCinema));
  dom.tabRoutes.classList.toggle('is-active', !isCinema);
  dom.tabRoutes.setAttribute('aria-pressed', String(!isCinema));

  if (isCinema) {
    setTimeout(() => map.invalidateSize(), 60);
  } else {
    renderRoutesAll({ fit: true });
    setTimeout(() => routeMap?.invalidateSize(), 80);
  }
}

// ===== EVENTS =====
dom.tabCinema.addEventListener('click', () => switchSection('cinema'));
dom.tabRoutes.addEventListener('click', () => switchSection('routes'));

dom.langSwitch.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-lang]');
  if (!btn || btn.dataset.lang === state.lang) return;
  state.lang = btn.dataset.lang;
  try {
    localStorage.setItem('rome_cinema_lang', state.lang);
  } catch {}
  applyStaticStrings();
  renderHonoraryDialog();
  renderCinemaAll({ fitMap: false });
  if (state.activeSection === 'routes') {
    renderRoutesAll({ fit: false });
  }
  trackEvent('switch_lang', { lang: state.lang });
});

dom.themeToggle.addEventListener('click', () => {
  const order = ['auto', 'light', 'dark'];
  state.themePref = order[(order.indexOf(state.themePref) + 1) % order.length];
  try {
    localStorage.setItem('rome_cinema_theme', state.themePref);
  } catch {}
  applyTheme();
  trackEvent('switch_theme', { theme: state.themePref });
});

systemDarkMq.addEventListener('change', () => {
  if (state.themePref === 'auto') applyTheme();
});

dom.watchFilter.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-watch]');
  if (!btn) return;
  state.watchFilter = btn.dataset.watch;
  trackEvent('watch_filter', { filter: state.watchFilter });
  if (state.selectedFilmId !== 'all') {
    const film = FILMS.find((f) => f.id === state.selectedFilmId);
    if (film && !matchesWatchFilter(film)) state.selectedFilmId = 'all';
  }
  if (state.selectedLocationId) {
    const loc = LOCATIONS.find((l) => l.id === state.selectedLocationId);
    if (loc && !matchesWatchFilter(loc.film)) state.selectedLocationId = null;
  }
  renderCinemaAll({ fitMap: true });
});

dom.categoryChips.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-category]');
  if (!btn) return;
  state.selectedCategory = btn.dataset.category;
  renderCinemaAll({ fitMap: true });
});

dom.filmChips.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-film]');
  if (!btn) return;
  const filmId = btn.dataset.film;
  state.selectedFilmId = filmId;
  trackEvent('select_film', { film: filmId });
  if (state.selectedLocationId) {
    const current = LOCATIONS.find((l) => l.id === state.selectedLocationId);
    if (filmId !== 'all' && current && current.filmId !== filmId) state.selectedLocationId = null;
  }
  renderCinemaAll({ fitMap: true });
});

dom.searchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderCinemaAll({ fitMap: false });
});

dom.resetView.addEventListener('click', () => {
  state.watchFilter = 'all';
  state.selectedLocationId = null;
  state.selectedFilmId = 'all';
  state.selectedCategory = 'all';
  state.searchQuery = '';
  dom.searchInput.value = '';
  renderCinemaAll({ fitMap: false });
  map.flyTo(ROME_CENTER, ROME_ZOOM, { duration: 0.65 });
});

dom.emptyReset.addEventListener('click', () => {
  state.watchFilter = 'all';
  state.selectedFilmId = 'all';
  state.selectedCategory = 'all';
  state.searchQuery = '';
  dom.searchInput.value = '';
  renderCinemaAll({ fitMap: true });
});

dom.drawerClose.addEventListener('click', () => {
  state.selectedLocationId = null;
  renderCinemaAll({ fitMap: false });
});

document.querySelectorAll('[data-view]').forEach((btn) => {
  btn.addEventListener('click', () => setViewMode(btn.dataset.view));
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
    renderCinemaAll({ fitMap: false });
  });
});

dom.openHonorary.addEventListener('click', () => dom.honoraryDialog.showModal?.());
dom.dialogClose.addEventListener('click', () => dom.honoraryDialog.close());
dom.honoraryDialog.addEventListener('click', (e) => {
  const rect = dom.honoraryDialog.getBoundingClientRect();
  if (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  ) {
    dom.honoraryDialog.close();
  }
});

dom.lightboxClose.addEventListener('click', () => dom.lightboxDialog.close());
dom.lightboxPrev.addEventListener('click', () => stepLightbox(-1));
dom.lightboxNext.addEventListener('click', () => stepLightbox(1));
dom.lightboxDialog.addEventListener('click', (e) => {
  if (e.target === dom.lightboxDialog) dom.lightboxDialog.close();
});

document.addEventListener('keydown', (e) => {
  if (dom.lightboxDialog.open) {
    if (e.key === 'ArrowLeft') stepLightbox(-1);
    else if (e.key === 'ArrowRight') stepLightbox(1);
    else if (e.key === 'Escape') dom.lightboxDialog.close();
    return;
  }
  if (e.key === 'Escape') {
    if (dom.honoraryDialog.open) dom.honoraryDialog.close();
    else if (state.selectedLocationId) {
      state.selectedLocationId = null;
      renderCinemaAll({ fitMap: false });
    }
  }
});

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (!link) return;
  if (link.href.includes('youtube.com')) {
    trackEvent('open_youtube', { url: link.href });
  } else if (link.href.includes('google.com/maps')) {
    trackEvent('open_gmaps', { url: link.href });
  }
});

// ===== INIT =====
initAnalytics();
applyStaticStrings();
renderHonoraryDialog();
renderCinemaAll({ fitMap: false });

const urlParams = new URLSearchParams(window.location.search);
const tabParam = urlParams.get('tab');
const routeParam = urlParams.get('route');
if (routeParam && ROUTES.some((r) => r.id === routeParam)) {
  state.selectedRouteId = routeParam;
  state.selectedCheckpointIdx = 0;
  state.routeCarouselIndex = 0;
  switchSection('routes');
} else if (tabParam === 'routes') {
  switchSection('routes');
}

window.__ROME_CINEMA__ = {
  meta: EXPORT_META,
  filmsCount: FILMS.length,
  locationsCount: LOCATIONS.length,
  routesCount: ROUTES.length,
};
