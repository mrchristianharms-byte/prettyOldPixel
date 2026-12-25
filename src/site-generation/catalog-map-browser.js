import ForceGraph3D from "3d-force-graph";
import * as THREE from "three";
import { gameFacets } from "./catalog-map-facets.mjs";
import { mapHash, parseMapHash } from "./catalog-map-history.mjs";
import { layoutNodes, nodeRadius, nodeScale, targetCount } from "./catalog-map-layout.mjs";

const byId = (id) => document.getElementById(id);
const svgNs = "http://www.w3.org/2000/svg";
const lineOpacity = (count) => Math.max(0.015, Math.min(0.35, 30 / Math.max(count, 1)));
const videoCount = (count) => `${count} ${count === 1 ? "Video" : "Videos"}`;
const gameFacetValues = (data, index, fieldIndex) => {
  const field = data.facetFields[fieldIndex];
  const game = data.games[index];
  return field === "year" ? (game.year === null ? [] : [String(game.year)]) : game[field];
};

export async function openCatalogMap(data) {
  for (const hub of data.hubs) {
    if (!hub.groups) continue;
    if (hub.groupMembership.length !== hub.contents.length) throw new Error(`Ungültige Gruppenzuordnung für ${hub.label}.`);
    for (const group of hub.groups) group.members = [];
    for (const [index, digit] of [...hub.groupMembership].entries()) {
      const group = hub.groups[Number(digit)];
      if (!group || !/^\d$/u.test(digit)) throw new Error(`Ungültige Kartengruppe für ${hub.label}.`);
      group.members.push(index);
    }
  }
  const container = byId("map-canvas");
  const stage = byId("map-stage");
  const area3d = byId("map-3d");
  const area2d = byId("map-2d");
  const status = byId("map-status");
  const tooltip = byId("map-tooltip");
  const calendar = byId("map-calendar");
  const calendarTemplates = new Map([...document.querySelectorAll("template[data-map-calendar]")]
    .map((template) => [template.dataset.mapCalendar, template]));
  const contents = byId("map-contents");
  const breadcrumb = byId("map-breadcrumb");
  const backHub = byId("map-back-hub");
  const resetButton = byId("map-reset");
  const labelLayer = byId("map-labels");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(max-width: 767px)");
  let graph = null;
  let mesh = null;
  let lines = null;
  let hub = null;
  let activeFacet = null;
  let visible = [];
  let trail = [];
  let lastDraw = null;
  let labelFrame = null;
  let onScreen = true;
  let viewItems = [];
  let viewKind = null;
  let selectedGame = null;
  let selectedMagazine = null;
  let viewCenter = [0, 0];
  let viewBounds = null;
  let zoom2d = 1;
  let svgCircles = [];
  let worldRadii = [];
  let route = null;
  const transform = new THREE.Object3D();

  function pushRoute() {
    status.classList.add("visually-hidden");
    const hash = mapHash(route);
    if (location.hash === hash) return;
    const url = new URL(location.href);
    url.hash = hash;
    history.pushState(null, "", url);
  }

  function updateLabels() {
    labelFrame = null;
    if (!onScreen || document.hidden) return;
    const rect = stage.getBoundingClientRect();
    const viewport = container.getBoundingClientRect();
    const svg = area2d.querySelector("svg");
    const matrix = svg?.getScreenCTM();
    const camera = graph && !mobile.matches ? graph.camera() : null;
    const cameraRight = camera ? new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0) : null;
    const points = [...labelLayer.children].map((button, index) => {
      const entry = visible[index];
      let x;
      let y;
      let pixelsPerUnit;
      if (camera) {
        const point = new THREE.Vector3(...entry.position).project(camera);
        const unit = new THREE.Vector3(...entry.position).add(cameraRight).project(camera);
        pixelsPerUnit = Math.hypot((unit.x - point.x) * rect.width / 2, (unit.y - point.y) * rect.height / 2);
        x = (point.x + 1) * rect.width / 2;
        y = (1 - point.y) * rect.height / 2;
        button.hidden = point.z < -1 || point.z > 1 || x < 0 || x > rect.width || y < 0 || y > rect.height;
      } else if (matrix) {
        const point = new DOMPoint(entry.position[0], entry.position[1]).matrixTransform(matrix);
        pixelsPerUnit = Math.hypot(matrix.a, matrix.b);
        x = point.x - rect.left;
        y = point.y - rect.top;
        button.hidden = false;
      } else {
        button.hidden = true;
        return null;
      }
      const onCanvas = !button.hidden && x + rect.left >= viewport.left && x + rect.left <= viewport.right
        && y + rect.top >= viewport.top && y + rect.top <= viewport.bottom;
      return { button, entry, x, y, pixelsPerUnit, onCanvas };
    });
    const onCanvas = points.filter((point) => point?.onCanvas);
    const largestRadius = Math.max(1, ...onCanvas.map(({ entry }) => entry.radius));
    const sizeFactor = nodeScale(viewport, onCanvas.length, largestRadius);
    let meshChanged = false;
    points.forEach((point, index) => {
      if (!point) return;
      const { button, entry, x, y, pixelsPerUnit } = point;
      const pixelRadius = entry.radius * sizeFactor;
      if (pixelsPerUnit > 0 && Number.isFinite(pixelsPerUnit) && !button.hidden) {
        // Gleiche Bildschirmgröße trotz Kamerazoom für 3D-Kugeln und 2D-Kreise.
        const radius = pixelRadius / pixelsPerUnit;
        if (worldRadii[index] === undefined || Math.abs(radius - worldRadii[index]) > radius * .001) {
          if (camera && mesh) {
            transform.position.set(...entry.position);
            transform.scale.setScalar(radius);
            transform.updateMatrix();
            mesh.setMatrixAt(index, transform.matrix);
            meshChanged = true;
          } else if (svgCircles[index]) {
            svgCircles[index].setAttribute("r", String(radius));
          }
          worldRadii[index] = radius;
        }
      }
      const offset = pixelRadius + 4;
      button.style.transform = entry.selected ? "translate(-50%, -50%)" : `translate(-50%, ${offset}px)`;
      const halfWidth = button.offsetWidth / 2;
      button.style.left = `${Math.max(halfWidth, Math.min(rect.width - halfWidth, x))}px`;
      button.style.top = entry.selected
        ? `${Math.max(button.offsetHeight / 2, Math.min(rect.height - button.offsetHeight / 2, y))}px`
        : `${Math.max(-offset, Math.min(rect.height - button.offsetHeight - offset, y))}px`;
    });
    if (meshChanged) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    labelFrame = requestAnimationFrame(updateLabels);
  }

  function scheduleLabels() {
    if (onScreen && !document.hidden && labelFrame === null) labelFrame = requestAnimationFrame(updateLabels);
  }

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    scheduleLabels();
  }).observe(container);
  document.addEventListener("visibilitychange", scheduleLabels);

  function initialize3d() {
    try {
      area3d.hidden = false;
      graph = new ForceGraph3D(area3d).width(stage.clientWidth).height(stage.clientHeight)
        .backgroundColor("#111827").showNavInfo(false).enablePointerInteraction(false)
        .cooldownTicks(0).graphData({ nodes: [], links: [] });
      graph.renderer().setPixelRatio(1);
    } catch (error) {
      console.warn("3D-Darstellung nicht verfügbar; 2D-Darstellung wird verwendet:", error);
      area3d.replaceChildren();
      area3d.hidden = true;
      graph = null;
      return;
    }
    area2d.hidden = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !document.hidden && !mobile.matches) graph.resumeAnimation();
      else graph.pauseAnimation();
    });
    observer.observe(container);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) graph.pauseAnimation();
      else if (!mobile.matches && container.getBoundingClientRect().bottom > 0 && container.getBoundingClientRect().top < innerHeight) graph.resumeAnimation();
    });
    new ResizeObserver(() => graph.width(stage.clientWidth).height(stage.clientHeight)).observe(stage);
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    function hit(event) {
      if (!mesh) return null;
      const rect = area3d.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
      raycaster.setFromCamera(pointer, graph.camera());
      const intersection = raycaster.intersectObject(mesh)[0];
      return intersection ? visible[intersection.instanceId] : null;
    }
    let start;
    area3d.addEventListener("pointerdown", (event) => { start = [event.clientX, event.clientY]; });
    area3d.addEventListener("pointermove", (event) => {
      const item = hit(event);
      if (!item) return;
      tooltip.replaceChildren();
      if (item?.game || item?.content) {
        const link = document.createElement("a");
        const entry = item.game ?? item.content;
        link.href = item.game ? entry.videoUrl : entry.url;
        link.textContent = entry.title;
        tooltip.append(link);
        if (item.game) tooltip.append(` · ${entry.year ?? "Jahr unbekannt"} · ${entry.genre.join(", ") || "Genre unbekannt"} · ${entry.platform.join(", ") || "Plattform unbekannt"}${item.sizeByVideos ? ` · ${videoCount(entry.videoCount)}` : ""}`);
      } else if (item?.hub) tooltip.textContent = `${item.hub.label} · ${item.hub.count} ${item.hub.countLabel}`;
      else if (item?.magazine) tooltip.textContent = item.magazine.title;
      else if (item?.group) tooltip.textContent = `${item.group.label} · ${videoCount(item.group.members.length)}`;
      else if (item?.facet) tooltip.textContent = item.facet.label;
    });
    area3d.addEventListener("click", (event) => {
      if (!start || Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 5) return;
      const item = hit(event);
      if (item?.hub) enterHub(item.hub);
      else if (item?.group) enterGroup(item.group);
      else if (item?.magazine) {
        if (item.selected) location.href = item.magazine.url;
        else selectMagazine(item.magazine);
      }
      else if (item?.game) selectGame(item.index);
      else if (item?.content) location.href = item.content.url;
      else if (item?.facet) activateFacet(item.facet);
    });
  }
  if (!mobile.matches) initialize3d();

  function show2d(items, connections) {
    const svg = document.createElementNS(svgNs, "svg");
    const x = items.map((item) => item.position[0]);
    const y = items.map((item) => item.position[1]);
    if (hub) {
      svg.setAttribute("viewBox", `${viewCenter[0] - viewBounds.width / 2} ${viewCenter[1] - viewBounds.height / 2} ${viewBounds.width} ${viewBounds.height}`);
    } else {
      const minX = (x.length ? Math.min(...x) : -10) - 30;
      const minY = (y.length ? Math.min(...y) : -10) - 30;
      svg.setAttribute("viewBox", `${minX} ${minY} ${(x.length ? Math.max(...x) : 10) - minX + 30} ${(y.length ? Math.max(...y) : 10) - minY + 30}`);
    }
    svg.setAttribute("aria-label", "Zweidimensionale Katalogkarte");
    const paths = document.createElementNS(svgNs, "path");
    paths.setAttribute("d", connections.map(([a, b]) => `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`).join(""));
    paths.setAttribute("fill", "none");
    paths.setAttribute("stroke", "#506079");
    paths.setAttribute("stroke-width", ".4");
    paths.setAttribute("stroke-opacity", lineOpacity(connections.length));
    svg.append(paths);
    svgCircles = [];
    for (const item of items) {
      const element = document.createElementNS(svgNs, item.content || (item.magazine && item.selected) ? "a" : "g");
      if (item.content) element.setAttribute("href", item.content.url);
      else if (item.magazine?.url && item.selected) element.setAttribute("href", item.magazine.url);
      else if (item.hub) element.addEventListener("click", () => enterHub(item.hub));
      else if (item.group) element.addEventListener("click", () => enterGroup(item.group));
      else if (item.magazine) element.addEventListener("click", () => selectMagazine(item.magazine));
      else if (item.game) element.addEventListener("click", () => selectGame(item.index));
      else if (item.facet) element.addEventListener("click", () => activateFacet(item.facet));
      const circle = document.createElementNS(svgNs, "circle");
      circle.setAttribute("cx", item.position[0]);
      circle.setAttribute("cy", item.position[1]);
      circle.setAttribute("r", String(item.radius));
      circle.setAttribute("fill", item.color);
      const title = document.createElementNS(svgNs, "title");
      title.textContent = item.game
        ? `${item.game.title} · ${item.game.year ?? "Jahr unbekannt"} · ${item.game.genre.join(", ") || "Genre unbekannt"} · ${item.game.platform.join(", ") || "Plattform unbekannt"}${item.sizeByVideos ? ` · ${videoCount(item.game.videoCount)}` : ""}`
        : item.content?.title ?? item.hub?.label ?? item.group?.label ?? item.magazine?.title ?? item.facet.label;
      element.append(circle, title);
      svg.append(element);
      svgCircles.push(circle);
    }
    area2d.replaceChildren(svg);
  }

  function draw(items, connections, center, distance) {
    lastDraw = { items, connections, center, distance };
    visible = items;
    worldRadii = [];
    for (const item of items) {
      const radius = nodeRadius(item, data);
      item.radius = item.selected ? Math.max(16, radius) : radius;
    }
    labelLayer.replaceChildren(...items.map((item) => {
      const selectedGameLink = item.game && item.selected;
      const selectedMagazineLink = item.magazine && item.selected;
      const button = document.createElement(item.content || selectedGameLink || selectedMagazineLink ? "a" : "button");
      if (item.selected) button.classList.add("catalog-map-selected");
      if (item.content) button.href = item.content.url;
      else if (selectedGameLink) button.href = item.game.videoUrl;
      else if (selectedMagazineLink) button.href = item.magazine.url;
      else button.type = "button";
      button.style.borderColor = item.color;
      const count = targetCount(item, data);
      function activate(event, action) {
        action();
        if (event.detail === 0) (backHub.hidden ? resetButton : backHub).focus({ preventScroll: true });
      }
      if (item.hub) {
        button.dataset.mapHub = item.hub.id;
        button.append(item.hub.label, document.createElement("br"), `${item.hub.count} ${item.hub.countLabel}`);
        button.addEventListener("click", (event) => activate(event, () => enterHub(item.hub)));
      } else if (item.group) {
        button.dataset.mapGroup = item.group.id;
        button.append(item.group.label, document.createElement("br"), videoCount(item.group.members.length));
        button.addEventListener("click", (event) => activate(event, () => enterGroup(item.group)));
      } else if (item.magazine) {
        button.textContent = item.magazine.title;
        if (!selectedMagazineLink) button.addEventListener("click", (event) => activate(event, () => selectMagazine(item.magazine)));
      } else if (item.game) {
        button.textContent = item.game.title;
        if (!selectedGameLink) button.addEventListener("click", (event) => activate(event, () => selectGame(item.index)));
      } else if (item.facet) {
        button.textContent = item.facet.label;
        button.disabled = item.selected || item.facet.matches.length === 0;
        button.addEventListener("click", (event) => activate(event, () => activateFacet(item.facet)));
      } else {
        button.textContent = item.content.title;
      }
      const name = item.hub ? `${item.hub.label} ${item.hub.count} ${item.hub.countLabel}`
        : item.group ? `${item.group.label} ${videoCount(item.group.members.length)}` : button.textContent;
      if (selectedGameLink) button.setAttribute("aria-label", `${name} – Spielseite öffnen`);
      else if (selectedMagazineLink) button.setAttribute("aria-label", `${name} – Zeitschriftenseite öffnen`);
      else if (item.magazine?.calendar) button.setAttribute("aria-label", `${name} – Jahrestabelle öffnen`);
      else if (count) button.setAttribute("aria-label", `${name} – ${item.sizeByVideos ? `${videoCount(item.game.videoCount)} · ` : ""}${count} Knoten nach Auswahl`);
      return button;
    }));
    show2d(items, connections);
    scheduleLabels();
    if (!graph || mobile.matches) return;
    graph.width(stage.clientWidth).height(stage.clientHeight);
    if (mesh) {
      graph.scene().remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    if (lines) {
      graph.scene().remove(lines);
      lines.geometry.dispose();
      lines.material.dispose();
    }
    mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial(), items.length);
    items.forEach((item, index) => {
      transform.position.set(...item.position);
      transform.scale.setScalar(item.radius);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
      mesh.setColorAt(index, new THREE.Color(item.color));
    });
    mesh.computeBoundingSphere();
    graph.scene().add(mesh);
    const points = connections.flatMap(([a, b]) => [...a, ...b]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: "#506079", transparent: true, opacity: lineOpacity(connections.length) }));
    graph.scene().add(lines);
    graph.cameraPosition({ x: center[0], y: center[1], z: distance }, { x: center[0], y: center[1], z: 0 }, reduced.matches ? 0 : 1000);
  }

  function renderNodes() {
    const items = viewKind === "facets"
      ? [{ game: data.games[selectedGame], index: selectedGame, color: hub.color, selected: true }, ...viewItems]
      : viewKind === "related" ? [{ facet: activeFacet, color: hub.color, selected: true }, ...viewItems]
        : viewKind === "magazine" ? [{ magazine: selectedMagazine, color: hub.color, selected: true }, ...viewItems] : viewItems;
    viewBounds = layoutNodes(items, viewCenter, viewKind, { width: container.clientWidth, height: container.clientHeight });
    if (!graph || mobile.matches) {
      for (const item of items) item.position[1] = 2 * viewCenter[1] - item.position[1];
    }
    zoom2d = 1;
    stage.style.width = "100%";
    stage.style.height = "100%";
    container.scrollTo(0, 0);
    const positions = new Map(items.filter((item) => item.game).map((item) => [item.index, item.position]));
    const connections = viewKind === "facets" || viewKind === "related" || viewKind === "magazine"
      ? items.slice(1).map((item) => [items[0].position, item.position])
      : [...positions.keys()].flatMap((s, sOffset, indexes) => indexes.slice(sOffset + 1)
        .filter((t) => {
          const shared = data.facetFields.some((_, fieldIndex) => {
            const sourceValues = gameFacetValues(data, s, fieldIndex);
            const targetValues = gameFacetValues(data, t, fieldIndex);
            return sourceValues.some((value) => targetValues.includes(value));
          });
          return shared && (!activeFacet
            || gameFacetValues(data, s, activeFacet.field).includes(activeFacet.text)
              && gameFacetValues(data, t, activeFacet.field).includes(activeFacet.text));
        })
        .map((t) => [positions.get(s), positions.get(t)]));
    const fov = graph ? graph.camera().fov : 50;
    const aspect = container.clientWidth / container.clientHeight;
    const distance = Math.max(viewBounds.height, viewBounds.width / aspect) / (2 * Math.tan(fov * Math.PI / 360));
    draw(items, connections, viewCenter, distance);
  }

  function showGames(indexes, related = false) {
    tooltip.textContent = "";
    contents.replaceChildren();
    backHub.hidden = !related;
    selectedGame = null;
    viewKind = related ? "related" : "games";
    viewItems = indexes.map((index) => {
      const game = data.games[index];
      const home = activeFacet && activeFacet.origin !== index
        ? game.hubs.find((id) => id !== hub.id) ?? hub.id
        : game.hubs.includes(hub.id) ? hub.id : game.hubs[0];
      return {
        game, index, color: data.hubs.find((entry) => entry.id === home).color,
        sizeByVideos: related && data.facetFields[activeFacet.field] === "genre",
      };
    });
    renderNodes();
    breadcrumb.textContent = trail.join(" › ");
    status.textContent = indexes.length ? `${indexes.length} Spiele${related ? ` direkt zu ${activeFacet.text}` : ""}. Wähle ein Spiel in der Karte, um seine Merkmale und Verbindungen zu sehen.` : `Keine Inhalte in der Karte. Die Themenseite führt zu ${hub.label}.`;
  }

  function enterHub(selectedHub, record = true) {
    calendar.hidden = true;
    calendar.replaceChildren();
    hub = selectedHub;
    route = { hub: hub.id, steps: [] };
    viewCenter = hub.position.slice(0, 2);
    backHub.hidden = true;
    activeFacet = null;
    trail = [hub.label];
    if (hub.id === "zeitschriften") {
      tooltip.textContent = "";
      contents.replaceChildren();
      breadcrumb.textContent = hub.label;
      selectedGame = null;
      viewKind = "magazines";
      viewItems = data.magazines.map((magazine) => ({ magazine, color: hub.color }));
      renderNodes();
      status.textContent = `${data.magazines.length} Zeitschriften. Wähle eine Zeitschrift in der Karte.`;
      if (record) pushRoute();
      return;
    }
    if (hub.groups?.length) {
      tooltip.textContent = "";
      contents.replaceChildren();
      breadcrumb.textContent = hub.label;
      selectedGame = null;
      viewKind = "groups";
      viewItems = hub.groups.map((group) => ({ group, color: hub.color }));
      renderNodes();
      status.textContent = `${hub.groups.length} Kategorien. Wähle eine Kategorie in der Karte.`;
      if (record) pushRoute();
      return;
    }
    if (hub.contents?.length) {
      breadcrumb.textContent = hub.label;
      showContents(hub.contents);
    } else {
      const indexes = data.games.flatMap((game, index) => game.hubs.includes(hub.id) ? [index] : []);
      showGames(indexes);
    }
    if (record) pushRoute();
  }

  function showContents(entries) {
    tooltip.textContent = "";
    selectedGame = null;
    viewKind = "contents";
    viewItems = entries.map(([title, url]) => ({ content: { title, url }, color: hub.color }));
    renderNodes();
    status.textContent = `${entries.length} ${hub.countLabel}. Wähle einen beschrifteten Knoten in der Karte.`;
    contents.replaceChildren(...(hub.id === "zeitschriften" ? [] : entries).map(([title, url]) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = url;
      link.textContent = title;
      item.append(link);
      return item;
    }));
  }

  function enterGroup(group, record = true) {
    const origin = visible.find((item) => item.group === group);
    if (origin) viewCenter = origin.position.slice(0, 2);
    route.steps = [{ group: group.id }];
    trail = [hub.label, group.label];
    breadcrumb.textContent = trail.join(" › ");
    backHub.hidden = false;
    showContents(group.members.map((index) => hub.contents[index]));
    if (record) pushRoute();
  }

  function selectMagazine(magazine, record = true) {
    const origin = visible.find((item) => item.magazine === magazine);
    if (origin) viewCenter = origin.position.slice(0, 2);
    route.steps = [{ magazine: magazine.id }];
    selectedMagazine = magazine;
    contents.replaceChildren();
    tooltip.textContent = "";
    breadcrumb.textContent = `${hub.label} › ${magazine.title}`;
    backHub.hidden = false;
    calendar.hidden = true;
    calendar.replaceChildren();
    if (magazine.calendar) {
      const template = calendarTemplates.get(magazine.id);
      if (!template) throw new Error(`Jahrestabelle für ${magazine.title} fehlt.`);
      viewKind = "calendar";
      viewItems = [];
      renderNodes();
      calendar.replaceChildren(template.content.cloneNode(true));
      calendar.hidden = false;
      status.textContent = `${magazine.title}: Jahrestabelle der Ausgaben.`;
    } else {
      viewKind = "magazine";
      viewItems = magazine.items.map(([title, url, relative]) => ({
        content: { title, url: relative ? `${magazine.url}${url}` : url }, color: hub.color,
      }));
      renderNodes();
      status.textContent = `${magazine.title}: ${magazine.items.length} Ausgaben und Beiträge.`;
    }
    if (record) pushRoute();
  }

  function reset(record = true) {
    calendar.hidden = true;
    calendar.replaceChildren();
    hub = null;
    route = null;
    backHub.hidden = true;
    viewKind = null;
    viewBounds = null;
    zoom2d = 1;
    stage.style.width = "100%";
    stage.style.height = "100%";
    container.scrollTo(0, 0);
    activeFacet = null;
    trail = [];
    breadcrumb.textContent = "Übersicht";
    tooltip.textContent = "";
    contents.replaceChildren();
    status.textContent = graph && !mobile.matches ? "Wähle ein beschriftetes Thema. Ziehen dreht die Karte, das Mausrad zoomt." : "2D-Ansicht: Wähle ein beschriftetes Thema.";
    draw(data.hubs.map((entry) => ({ hub: entry, position: entry.position, color: entry.color })), [], [0, 0], 900);
    if (record) pushRoute();
  }

  function selectGame(index, record = true) {
    const game = data.games[index];
    if (viewKind === "facets") route.steps.pop();
    route.steps.push({ game: game.id });
    const origin = visible.find((item) => item.game && item.index === index);
    if (origin) viewCenter = origin.position.slice(0, 2);
    selectedGame = index;
    contents.replaceChildren();
    backHub.hidden = false;
    tooltip.textContent = "";
    breadcrumb.textContent = [...trail, game.title].join(" › ");
    viewKind = "facets";
    viewItems = gameFacets(data, index).map((facet) => ({ facet, color: hub.color }));
    renderNodes();
    status.textContent = viewItems.length
      ? `${game.title}: Wähle ein Merkmal, um verwandte Spiele zu sehen. Die Zahl zählt alle passenden Spiele einschließlich dieses Spiels.`
      : `Für ${game.title} sind keine Merkmale bekannt.`;
    if (record) pushRoute();
  }

  function activateFacet(facet, record = true) {
    if (!facet.matches.length) return;
    route.steps.push({ field: data.facetFields[facet.field], value: facet.text });
    const origin = visible.find((item) => item.facet === facet);
    if (origin) viewCenter = origin.position.slice(0, 2);
    activeFacet = facet;
    trail = [...trail, data.games[facet.origin].title, facet.text];
    showGames([...new Set([facet.origin, ...facet.matches])].sort((a, b) => a - b), true);
    if (record) pushRoute();
  }

  function restoreRoute() {
    if (!location.hash) {
      status.classList.add("visually-hidden");
      reset(false);
      return;
    }
    const parsed = parseMapHash(location.hash, data);
    if (!parsed) return;
    if (parsed.error) {
      reset(false);
      status.textContent = parsed.error;
      status.classList.remove("visually-hidden");
      return;
    }
    status.classList.add("visually-hidden");
    enterHub(parsed.hub, false);
    for (const step of parsed.steps) {
      if (step.group) enterGroup(step.group, false);
      else if (step.magazine) selectMagazine(step.magazine, false);
      else if (step.game) selectGame(step.index, false);
      else {
        const facet = viewItems.find((item) => item.facet.field === step.facet.field && item.facet.value === step.facet.value).facet;
        activateFacet(facet, false);
      }
    }
  }

  function zoom(factor) {
    if (graph && !mobile.matches) {
      const target = graph.controls().target;
      const position = graph.camera().position.clone().sub(target).multiplyScalar(1 / factor).add(target);
      graph.cameraPosition(position, target, reduced.matches ? 0 : 250);
      return;
    }
    const centerX = (container.scrollLeft + container.clientWidth / 2) / stage.clientWidth;
    const centerY = (container.scrollTop + container.clientHeight / 2) / stage.clientHeight;
    zoom2d = Math.max(1, Math.min(12, zoom2d * factor));
    stage.style.width = `${container.clientWidth * zoom2d}px`;
    stage.style.height = `${container.clientHeight * zoom2d}px`;
    container.scrollTo(centerX * stage.clientWidth - container.clientWidth / 2, centerY * stage.clientHeight - container.clientHeight / 2);
  }

  byId("map-zoom-in").addEventListener("click", () => zoom(1.5));
  byId("map-zoom-out").addEventListener("click", () => zoom(1 / 1.5));
  backHub.addEventListener("click", () => enterHub(hub));
  resetButton.addEventListener("click", reset);
  mobile.addEventListener("change", () => {
    if (mobile.matches) {
      if (graph) graph.pauseAnimation();
      area3d.hidden = true;
      area2d.hidden = false;
    } else {
      if (!graph) initialize3d();
      if (graph) {
        area3d.hidden = false;
        area2d.hidden = true;
        graph.width(stage.clientWidth).height(stage.clientHeight).resumeAnimation();
      }
    }
    if (hub && viewKind) renderNodes();
    else if (!mobile.matches && graph) draw(lastDraw.items, lastDraw.connections, lastDraw.center, lastDraw.distance);
  });
  reset(false);
  restoreRoute();
  window.addEventListener("hashchange", restoreRoute);
  window.addEventListener("popstate", () => {
    if (location.hash && !parseMapHash(location.hash, data)) {
      status.classList.add("visually-hidden");
      reset(false);
    }
  });
  let viewportWidth = container.offsetWidth;
  let viewportHeight = container.offsetHeight;
  new ResizeObserver(() => {
    if (container.offsetWidth === viewportWidth && container.offsetHeight === viewportHeight) return;
    viewportWidth = container.offsetWidth;
    viewportHeight = container.offsetHeight;
    if (hub && viewKind) renderNodes();
  }).observe(container);
}
