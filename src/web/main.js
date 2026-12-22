import './styles.css';
import positionsCsv from '../../datos/posiciones.csv?raw';
import routeCsv from '../../ruta.csv?raw';
import defaultMapUrl from '../../mapa_2048.png?url';

const SOURCE_DEFAULT = { width: 2048, height: 2048 };

const state = {
  points: [],
  savedRoute: [],
  route: [],
  start: { x: 864, y: 1150 },
  source: { ...SOURCE_DEFAULT },
  mode: 'saved',
  imageLoaded: false,
  imageSize: { ...SOURCE_DEFAULT },
  openedCount: 0,
  openedIds: new Set(),
  zoom: 1,
  pan: { x: 0, y: 0 },
};

const ui = {
  app: document.querySelector('#app'),
};

ui.app.innerHTML = `
  <div class="shell">
    <header class="topbar">
      <div class="brand-lockup">
        <div class="brand-mark"><span></span><span></span><span></span></div>
        <div>
          <p class="eyebrow">NAVEGACIÓN DE COFRES</p>
          <h1>Ruta de cofres</h1>
        </div>
      </div>
      <div class="algorithm-chip"><span class="chip-dot"></span>Prim + DFS</div>
    </header>

    <main class="workspace">
      <aside class="control-panel">
        <section class="intro-block">
          <p class="eyebrow">PLANIFICADOR DE RUTA</p>
          <h2>Encuentra el camino más limpio.</h2>
          <p class="intro-copy">Selecciona un punto de partida y deja que el árbol de Prim conecte todos los cofres. DFS convierte esa red en un orden de visita.</p>
        </section>

        <section class="panel-section start-section">
          <div class="section-heading">
            <div>
              <p class="eyebrow">01 · PUNTO DE INICIO</p>
              <h3>¿Dónde empieza la expedición?</h3>
            </div>
            <span class="click-hint">Haz clic en el mapa</span>
          </div>
          <div class="coordinate-grid">
            <label>X <input id="start-x" type="number" min="0" step="1" /></label>
            <label>Y <input id="start-y" type="number" min="0" step="1" /></label>
          </div>
          <button class="primary-button" id="run-algorithm" type="button"><span class="button-icon">↗</span> Ejecutar algoritmo</button>
          <button class="secondary-button" id="show-saved" type="button">Mostrar ruta.csv</button>
          <button class="download-button" id="download-adapted" type="button">Generar salida de ruta</button>
        </section>

        <section class="panel-section progress-section">
          <div class="section-heading compact">
            <div>
              <p class="eyebrow">02 · SIGUIENTE COFRE</p>
              <h3 id="current-chest-title">Preparando la ruta</h3>
            </div>
            <span class="progress-count" id="progress-count">0 / 0</span>
          </div>
          <div class="current-chest-card" id="current-chest-card"><span class="loading-state">Cargando información…</span></div>
          <button class="opened-button" id="mark-opened" type="button" disabled>ABIERTO</button>
        </section>

        <section class="legend-section">
          <div class="legend-row"><span class="legend-dot normal"></span><span>Normal</span><span class="legend-dot buried"></span><span>Enterrado</span></div>
          <div class="legend-row"><span class="legend-dot rare"></span><span>Raro</span><span class="legend-dot sprite"></span><span>Sprite</span></div>
        </section>
      </aside>

      <section class="map-column">
        <div class="map-toolbar">
          <div>
            <p class="eyebrow">VISTA DEL TERRENO</p>
            <h2 id="route-title">Ruta guardada</h2>
          </div>
          <div class="toolbar-meta"><span class="live-dot"></span><span id="map-meta">Preparando datos…</span></div>
        </div>

        <div class="map-card">
          <div class="map-stage" id="map-stage">
            <div class="map-zoom-layer" id="map-zoom-layer">
              <div class="map-fallback" id="map-fallback">
                <div class="fallback-orbit orbit-one"></div><div class="fallback-orbit orbit-two"></div>
                <div class="fallback-land land-one"></div><div class="fallback-land land-two"></div><div class="fallback-land land-three"></div>
                <span class="fallback-label label-one">MAPA NO DISPONIBLE</span>
                <span class="fallback-label label-two">MAPA 2048 × 2048</span>
              </div>
              <img id="map-image" alt="Mapa utilizado para visualizar la ruta" />
              <canvas id="route-canvas"></canvas>
              <div class="start-marker" id="start-marker"><span></span><b>INICIO</b></div>
              <div class="map-crosshair" id="map-crosshair"></div>
            </div>
            <div class="zoom-controls" id="zoom-controls" aria-label="Controles de zoom">
              <button id="zoom-out" type="button" aria-label="Alejar mapa">−</button>
              <span id="zoom-level">100%</span>
              <button id="zoom-in" type="button" aria-label="Acercar mapa">+</button>
              <button id="zoom-reset" type="button" aria-label="Restablecer zoom">1:1</button>
            </div>
          </div>
          <div class="map-footer">
            <div class="map-instruction"><span class="crosshair-icon">⌖</span> Haz clic en cualquier punto del mapa para mover el inicio</div>
            <div class="route-tag" id="route-tag">RUTA CSV</div>
          </div>
        </div>

        <div class="stats-grid">
          <article class="stat-card accent-card"><span class="stat-label">COFRES VISITADOS</span><strong id="visited-stat">—</strong><span class="stat-foot">sin contar el inicio</span></article>
          <article class="stat-card"><span class="stat-label">LONGITUD DE RUTA</span><strong id="route-stat">—</strong><span class="stat-foot">píxeles</span></article>
          <article class="stat-card"><span class="stat-label">CABLE DE PRIM</span><strong id="tree-stat">—</strong><span class="stat-foot">árbol mínimo</span></article>
          <article class="stat-card"><span class="stat-label">PUNTOS CARGADOS</span><strong id="points-stat">—</strong><span class="stat-foot">desde posiciones.csv</span></article>
        </div>
      </section>

      <aside class="route-panel">
        <div class="route-panel-head">
          <div><p class="eyebrow">ORDEN DE VISITA</p><h2>Próximos cofres</h2></div>
          <span class="route-count" id="route-count">—</span>
        </div>
        <div class="route-list" id="route-list"><div class="loading-state">Cargando la ruta…</div></div>
        <div class="route-panel-foot"><span class="mini-line"></span><span id="route-source-label">Ruta generada desde ruta.csv</span></div>
      </aside>
    </main>
  </div>
`;

const elements = {
  startX: document.querySelector('#start-x'),
  startY: document.querySelector('#start-y'),
  mapImage: document.querySelector('#map-image'),
  mapFallback: document.querySelector('#map-fallback'),
  stage: document.querySelector('#map-stage'),
  zoomLayer: document.querySelector('#map-zoom-layer'),
  zoomControls: document.querySelector('#zoom-controls'),
  zoomOut: document.querySelector('#zoom-out'),
  zoomIn: document.querySelector('#zoom-in'),
  zoomReset: document.querySelector('#zoom-reset'),
  zoomLevel: document.querySelector('#zoom-level'),
  canvas: document.querySelector('#route-canvas'),
  marker: document.querySelector('#start-marker'),
  markerLabel: document.querySelector('#start-marker b'),
  crosshair: document.querySelector('#map-crosshair'),
  run: document.querySelector('#run-algorithm'),
  saved: document.querySelector('#show-saved'),
  download: document.querySelector('#download-adapted'),
  currentChestTitle: document.querySelector('#current-chest-title'),
  currentChestCard: document.querySelector('#current-chest-card'),
  progressCount: document.querySelector('#progress-count'),
  markOpened: document.querySelector('#mark-opened'),
  mapMeta: document.querySelector('#map-meta'),
  routeTitle: document.querySelector('#route-title'),
  routeTag: document.querySelector('#route-tag'),
  routeList: document.querySelector('#route-list'),
  routeCount: document.querySelector('#route-count'),
  routeSourceLabel: document.querySelector('#route-source-label'),
  visited: document.querySelector('#visited-stat'),
  routeLength: document.querySelector('#route-stat'),
  treeTotal: document.querySelector('#tree-stat'),
  pointTotal: document.querySelector('#points-stat'),
};

function parseCsv(text) {
  return text.trim().split(/\r?\n/).slice(1).filter(Boolean).map((line) => line.split(',').map((value) => value.trim()));
}

function formatNumber(value) {
  return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 }).format(Math.round(value));
}

function formatDecimal(value) {
  return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(value);
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function imageBox(width, height) {
  const imageWidth = state.imageLoaded ? state.imageSize.width : state.source.width;
  const imageHeight = state.imageLoaded ? state.imageSize.height : state.source.height;
  const scale = Math.min(width / imageWidth, height / imageHeight);
  const renderWidth = imageWidth * scale;
  const renderHeight = imageHeight * scale;
  return {
    offsetX: (width - renderWidth) / 2,
    offsetY: (height - renderHeight) / 2,
    renderWidth,
    renderHeight,
  };
}

function projectPoint(point, width, height) {
  const box = imageBox(width, height);
  return {
    x: box.offsetX + (point.x / state.source.width) * box.renderWidth,
    y: box.offsetY + (point.y / state.source.height) * box.renderHeight,
  };
}

function coordinateStyle(point) {
  const rect = elements.stage.getBoundingClientRect();
  const projected = projectPoint(point, rect.width, rect.height);
  return {
    left: `${(projected.x / rect.width) * 100}%`,
    top: `${(projected.y / rect.height) * 100}%`,
  };
}

function outputDimensions() {
  return state.imageLoaded ? state.imageSize : SOURCE_DEFAULT;
}

function updateDownloadLabel() {
  const dimensions = outputDimensions();
  elements.download.textContent = `Generar ruta ${dimensions.width} × ${dimensions.height}`;
}

function updateRouteSourceLabel() {
  const dimensions = outputDimensions();
  elements.routeSourceLabel.textContent = state.mode === 'algorithm'
    ? 'Ruta calculada en el navegador'
    : state.imageLoaded
      ? `Salida de transponer: ${dimensions.width} × ${dimensions.height}`
      : 'Ruta generada desde ruta.csv';
}

function adaptedPoint(point) {
  const dimensions = outputDimensions();
  return {
    x: Math.round((point.x / state.source.width) * dimensions.width),
    y: Math.round((point.y / state.source.height) * dimensions.height),
  };
}

function sourceCoordinates(clientX, clientY, rect) {
  const localX = rect.width / 2 + (clientX - rect.left - rect.width / 2 - state.pan.x) / state.zoom;
  const localY = rect.height / 2 + (clientY - rect.top - rect.height / 2 - state.pan.y) / state.zoom;
  const box = imageBox(rect.width, rect.height);
  const x = ((localX - box.offsetX) / box.renderWidth) * state.source.width;
  const y = ((localY - box.offsetY) / box.renderHeight) * state.source.height;
  return {
    x: Math.max(0, Math.min(state.source.width, x)),
    y: Math.max(0, Math.min(state.source.height, y)),
  };
}

function calculateRoute() {
  const all = [{ id: 0, x: state.start.x, y: state.start.y, type: 'inicio', zone: 'Punto de inicio' }, ...state.points];
  const connected = new Array(all.length).fill(false);
  const best = new Array(all.length).fill(Number.POSITIVE_INFINITY);
  const parent = new Array(all.length).fill(-1);
  best[0] = 0;
  let treeTotal = 0;

  for (let turn = 0; turn < all.length; turn += 1) {
    let selected = -1;
    for (let i = 0; i < all.length; i += 1) {
      if (!connected[i] && (selected === -1 || best[i] < best[selected])) selected = i;
    }
    connected[selected] = true;
    treeTotal += best[selected];
    for (let i = 0; i < all.length; i += 1) {
      if (connected[i]) continue;
      const currentDistance = distance(all[selected], all[i]);
      if (currentDistance < best[i]) {
        best[i] = currentDistance;
        parent[i] = selected;
      }
    }
  }

  const children = all.map(() => []);
  parent.forEach((parentIndex, index) => {
    if (parentIndex !== -1) children[parentIndex].push(index);
  });
  const order = [];
  const visit = (index) => {
    order.push(index);
    children[index].sort((a, b) => distance(all[index], all[a]) - distance(all[index], all[b]) || a - b);
    children[index].forEach(visit);
  };
  visit(0);

  const route = order.map((index) => all[index]);
  const routeLength = route.slice(0, -1).reduce((total, point, index) => total + distance(point, route[index + 1]), 0);
  return { route, routeLength, treeTotal };
}

function savedRouteData() {
  const pointById = new Map(state.points.map((point) => [point.id, point]));
  const route = [
    { id: 0, x: state.start.x, y: state.start.y, type: 'inicio', zone: 'Punto de inicio' },
    ...state.savedRoute.map((id) => pointById.get(id)).filter(Boolean),
  ];
  const routeLength = route.slice(0, -1).reduce((total, point, index) => total + distance(point, route[index + 1]), 0);
  return { route, routeLength, treeTotal: null };
}

function setRoute(mode) {
  state.mode = mode;
  const result = mode === 'algorithm' ? calculateRoute() : savedRouteData();
  state.route = result.route;
  state.openedCount = 0;
  state.openedIds.clear();
  elements.routeTitle.textContent = mode === 'algorithm' ? 'Ruta calculada' : 'Ruta guardada';
  elements.routeTag.textContent = mode === 'algorithm' ? 'PRIM + DFS' : 'RUTA CSV';
  updateRouteSourceLabel();
  elements.treeTotal.textContent = result.treeTotal === null ? '—' : formatNumber(result.treeTotal);
  updateProgress();
  drawMap();
}

function renderRouteList() {
  const visiblePoints = state.route.slice(state.openedCount + 1, state.openedCount + 11);
  if (!visiblePoints.length) {
    elements.routeList.innerHTML = '<div class="empty-state">No hay puntos para mostrar.</div>';
    return;
  }
  elements.routeList.innerHTML = visiblePoints.map((point, index) => {
    const projected = adaptedPoint(point);
    return `
      <div class="route-item">
        <span class="route-index">${String(index + 1).padStart(2, '0')}</span>
        <span class="route-item-dot ${point.type}"></span>
        <div class="route-item-copy"><strong> cofre ${point.id}</strong><small>${point.zone || 'Zona sin nombre'} · X ${projected.x} · Y ${projected.y}</small></div>
        <span class="route-item-type">${point.type}</span>
      </div>
    `;
  }).join('');
}

function routeLength(route) {
  return route.slice(0, -1).reduce((total, point, index) => total + distance(point, route[index + 1]), 0);
}

function renderCurrentChest() {
  const total = Math.max(0, state.route.length - 1);
  const current = state.route[state.openedCount + 1];
  elements.progressCount.textContent = `${Math.min(state.openedCount, total)} / ${total}`;
  if (!current) {
    elements.currentChestTitle.textContent = 'Ruta completada';
    elements.currentChestCard.innerHTML = '<strong class="completed-message">Todos los cofres están abiertos.</strong>';
    elements.markOpened.disabled = true;
    return;
  }
  const projected = adaptedPoint(current);
  elements.currentChestTitle.textContent = `Cofre ${current.id}`;
  elements.currentChestCard.innerHTML = `
    <div class="current-chest-primary"><span class="route-item-dot ${current.type}"></span><strong>${current.zone || 'Zona sin nombre'}</strong></div>
    <div class="current-chest-details"><span>ORDEN ${state.openedCount + 1}</span><span>X ${projected.x}</span><span>Y ${projected.y}</span></div>
  `;
  elements.markOpened.disabled = false;
}

function updateProgress() {
  const visibleRoute = state.route.slice(state.openedCount);
  const total = Math.max(0, state.route.length - 1);
  elements.visited.textContent = formatNumber(state.openedCount);
  elements.routeLength.textContent = formatNumber(routeLength(visibleRoute));
  elements.routeCount.textContent = `${Math.max(0, total - state.openedCount)} cofres`;
  renderCurrentChest();
  renderRouteList();
}

function markCurrentChestOpened() {
  const current = state.route[state.openedCount + 1];
  if (!current) return;
  state.openedIds.add(current.id);
  state.openedCount += 1;
  updateProgress();
  drawMap();
}

// Limita el desplazamiento para que el mapa nunca deje huecos en el visor.
function applyTransform() {
  const rect = elements.stage.getBoundingClientRect();
  const maxX = (rect.width * (state.zoom - 1)) / 2;
  const maxY = (rect.height * (state.zoom - 1)) / 2;
  state.pan.x = Math.max(-maxX, Math.min(maxX, state.pan.x));
  state.pan.y = Math.max(-maxY, Math.min(maxY, state.pan.y));
  elements.zoomLayer.style.transform = `translate(${state.pan.x}px, ${state.pan.y}px) scale(${state.zoom})`;
  elements.zoomLayer.style.setProperty('--zoom', state.zoom);
  elements.stage.classList.toggle('zoomed', state.zoom > 1);
}

// Antes de abrir cofres es el inicio; después, el último cofre abierto.
function currentLocation() {
  return state.openedCount > 0 ? state.route[state.openedCount] : state.start;
}

function setZoom(value) {
  const previousZoom = state.zoom;
  state.zoom = Math.max(1, Math.min(3, value));
  // Mantiene en el centro del visor la misma zona del mapa al cambiar el zoom.
  state.pan.x *= state.zoom / previousZoom;
  state.pan.y *= state.zoom / previousZoom;
  applyTransform();
  elements.zoomLevel.textContent = `${Math.round(state.zoom * 100)}%`;
  drawMap();
}

function syncImageLayout(width, height) {
  const box = imageBox(width, height);
  elements.mapImage.style.left = `${box.offsetX}px`;
  elements.mapImage.style.top = `${box.offsetY}px`;
  elements.mapImage.style.width = `${box.renderWidth}px`;
  elements.mapImage.style.height = `${box.renderHeight}px`;
}

function drawMap() {
  const rect = elements.stage.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  syncImageLayout(rect.width, rect.height);
  const ratio = window.devicePixelRatio || 1;
  const renderRatio = ratio * state.zoom;
  elements.canvas.width = Math.round(rect.width * renderRatio);
  elements.canvas.height = Math.round(rect.height * renderRatio);
  elements.canvas.style.width = `${rect.width}px`;
  elements.canvas.style.height = `${rect.height}px`;
  const context = elements.canvas.getContext('2d');
  context.setTransform(renderRatio, 0, 0, renderRatio, 0, 0);
  context.clearRect(0, 0, rect.width, rect.height);

  const toCanvas = (point) => projectPoint(point, rect.width, rect.height);
  const visibleRoute = state.route.slice(state.openedCount);
  const routePoints = visibleRoute.map(toCanvas);

  if (routePoints.length > 1) {
    context.beginPath();
    context.moveTo(routePoints[0].x, routePoints[0].y);
    routePoints.slice(1).forEach((point) => context.lineTo(point.x, point.y));
    context.strokeStyle = '#ef6c54';
    context.lineWidth = 2.2 / state.zoom;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.shadowColor = 'rgba(239, 108, 84, .45)';
    context.shadowBlur = 8;
    context.stroke();
    context.shadowBlur = 0;
  }

  state.points.forEach((point) => {
    if (state.openedIds.has(point.id)) return;
    const position = toCanvas(point);
    context.beginPath();
    context.arc(position.x, position.y, point.type === 'raro' ? 2.5 : 1.75, 0, Math.PI * 2);
    context.fillStyle = point.type === 'enterrado' ? '#f28c70' : point.type === 'raro' ? '#ffd166' : point.type === 'sprite' ? '#80e0d0' : 'rgba(255, 244, 214, .7)';
    context.fill();
  });
  const location = currentLocation();
  const locationPosition = toCanvas(location);
  context.beginPath();
  context.arc(locationPosition.x, locationPosition.y, 7 / state.zoom, 0, Math.PI * 2);
  context.fillStyle = '#071821';
  context.fill();
  context.lineWidth = 2 / state.zoom;
  context.strokeStyle = '#f5c86b';
  context.stroke();

  elements.markerLabel.textContent = state.openedCount > 0 ? 'MI UBICACIÓN' : 'INICIO';
  const style = coordinateStyle(location);
  elements.marker.style.left = style.left;
  elements.marker.style.top = style.top;
  elements.crosshair.style.left = style.left;
  elements.crosshair.style.top = style.top;
}

function updateStart(nextX, nextY, recalculate = false) {
  state.start = { x: Math.max(0, Math.min(state.source.width, Number(nextX) || 0)), y: Math.max(0, Math.min(state.source.height, Number(nextY) || 0)) };
  elements.startX.value = Math.round(state.start.x);
  elements.startY.value = Math.round(state.start.y);
  if (recalculate && state.mode === 'algorithm') setRoute('algorithm');
  else if (state.mode === 'saved') setRoute('saved');
  else drawMap();
}

function showLoadedImage() {
  state.imageLoaded = true;
  state.imageSize = { width: elements.mapImage.naturalWidth, height: elements.mapImage.naturalHeight };
  elements.mapImage.classList.add('visible');
  elements.mapFallback.classList.add('hidden');
  elements.mapMeta.textContent = `${elements.mapImage.naturalWidth} × ${elements.mapImage.naturalHeight} px · salida transpuesta lista`;
  updateDownloadLabel();
  updateRouteSourceLabel();
  renderRouteList();
  drawMap();
}

function loadDefaultImage() {
  elements.mapImage.onload = showLoadedImage;
  elements.mapImage.onerror = () => {
    state.imageLoaded = false;
    state.imageSize = { ...state.source };
    elements.mapImage.classList.remove('visible');
    elements.mapFallback.classList.remove('hidden');
    elements.mapMeta.textContent = 'No se pudo cargar mapa_2048.png';
    updateDownloadLabel();
    updateRouteSourceLabel();
    renderRouteList();
  };
  elements.mapImage.src = defaultMapUrl;
}

function csvField(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

function downloadAdaptedRoute() {
  const rows = ['orden,id,x,y,tipo,zona'];
  state.route.slice(1).forEach((point, index) => {
    const projected = adaptedPoint(point);
    rows.push([index + 1, point.id, projected.x, projected.y, point.type, point.zone].map(csvField).join(','));
  });
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ruta_adaptada.csv';
  link.click();
  URL.revokeObjectURL(url);
}

function setLoadingError(message) {
  elements.mapMeta.textContent = message;
  elements.routeList.innerHTML = `<div class="empty-state">${message}</div>`;
}

async function loadData() {
  try {
    state.points = parseCsv(positionsCsv).map(([id, x, y, type, zone]) => ({ id: Number(id), x: Number(x), y: Number(y), type: type || 'normal', zone: zone || '' })).filter((point) => Number.isFinite(point.x) && Number.isFinite(point.y));
    state.savedRoute = parseCsv(routeCsv).map(([, id]) => Number(id)).filter(Number.isFinite);
    elements.mapMeta.textContent = state.imageLoaded
      ? `${state.points.length} cofres · salida transpuesta ${state.imageSize.width} × ${state.imageSize.height}`
      : `${state.points.length} cofres · ruta base 2048 × 2048`;
    elements.pointTotal.textContent = formatNumber(state.points.length);
    updateDownloadLabel();
    elements.startX.value = state.start.x;
    elements.startY.value = state.start.y;
    setRoute('saved');
  } catch (error) {
    setLoadingError(error instanceof Error ? error.message : 'No se pudieron cargar los datos');
  }
}

elements.run.addEventListener('click', () => setRoute('algorithm'));
elements.saved.addEventListener('click', () => setRoute('saved'));
elements.download.addEventListener('click', downloadAdaptedRoute);
elements.markOpened.addEventListener('click', markCurrentChestOpened);
elements.zoomOut.addEventListener('click', () => setZoom(state.zoom - 0.25));
elements.zoomIn.addEventListener('click', () => setZoom(state.zoom + 0.25));
elements.zoomReset.addEventListener('click', () => setZoom(1));
elements.startX.addEventListener('change', () => updateStart(elements.startX.value, state.start.y, true));
elements.startY.addEventListener('change', () => updateStart(state.start.x, elements.startY.value, true));
const DRAG_THRESHOLD = 5; // píxeles: por debajo se considera un clic
let drag = null;
let suppressClick = false;

elements.stage.addEventListener('pointerdown', (event) => {
  suppressClick = false;
  if (state.zoom <= 1 || !event.isPrimary || event.button !== 0) return;
  if (event.target instanceof Element && event.target.closest('.zoom-controls')) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, panX: state.pan.x, panY: state.pan.y, moved: false };
  // Captura el puntero para seguir el arrastre aunque salga del visor.
  elements.stage.setPointerCapture(event.pointerId);
});

elements.stage.addEventListener('pointermove', (event) => {
  if (!drag || event.pointerId !== drag.id) return;
  const deltaX = event.clientX - drag.x;
  const deltaY = event.clientY - drag.y;
  if (!drag.moved) {
    if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return;
    drag.moved = true;
    elements.stage.classList.add('dragging');
  }
  state.pan.x = drag.panX + deltaX;
  state.pan.y = drag.panY + deltaY;
  applyTransform();
});

function endDrag(event) {
  if (!drag || event.pointerId !== drag.id) return;
  suppressClick = drag.moved;
  drag = null;
  elements.stage.classList.remove('dragging');
}

elements.stage.addEventListener('pointerup', endDrag);
elements.stage.addEventListener('pointercancel', endDrag);
elements.stage.addEventListener('dragstart', (event) => event.preventDefault());

elements.stage.addEventListener('click', (event) => {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  if (event.target === elements.marker || (event.target instanceof Element && event.target.closest('.zoom-controls'))) return;
  const rect = elements.stage.getBoundingClientRect();
  const point = sourceCoordinates(event.clientX, event.clientY, rect);
  updateStart(point.x, point.y, true);
});

new ResizeObserver(() => {
  applyTransform();
  drawMap();
}).observe(elements.stage);
loadDefaultImage();
loadData();
