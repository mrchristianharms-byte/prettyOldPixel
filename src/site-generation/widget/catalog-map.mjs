import { escapeHtml } from "../site-html.mjs";

export function catalogMapMarkup(data, json, moduleHref, calendars = []) {
  return `<h1>Flug durch den Katalog</h1>
<p>Entdecke Themen und Spiele und erkunde belegte Gemeinsamkeiten zwischen ihnen.</p>
<section class="catalog-map" aria-label="Katalogkarte">
<p id="map-status" class="visually-hidden" role="status">Die Themenbereiche sind über die Navigation erreichbar.</p>
<button id="map-retry" type="button" hidden>Erneut versuchen</button>
<div id="map-interactive" data-module="${escapeHtml(moduleHref)}" hidden>
<p id="map-breadcrumb" class="visually-hidden" aria-live="polite">Übersicht</p>
<div class="catalog-map-frame">
<div class="catalog-map-actions" aria-label="Kartensteuerung">
<button id="map-back-hub" type="button" aria-label="Zurück zum Thema" title="Zurück zum Thema" hidden>↩</button>
<button id="map-reset" type="button" aria-label="Zurück zur Übersicht" title="Zurück zur Übersicht">⌂</button>
<button id="map-zoom-in" type="button" aria-label="Karte vergrößern" title="Karte vergrößern">+</button>
<button id="map-zoom-out" type="button" aria-label="Karte verkleinern" title="Karte verkleinern">−</button></div>
<div id="map-canvas" class="catalog-map-canvas" aria-label="Interaktive Katalogkarte" tabindex="0">
<div id="map-stage" class="catalog-map-stage">
<div id="map-3d" class="catalog-map-surface" hidden></div><div id="map-2d" class="catalog-map-surface"></div>
<div id="map-labels" class="catalog-map-labels">${data.hubs.map((hub) => `<button type="button" data-map-hub="${escapeHtml(hub.id)}" style="border-color:${escapeHtml(hub.color)}">${escapeHtml(hub.label)}<br>${hub.count} ${escapeHtml(hub.countLabel)}</button>`).join("")}</div>
<p id="map-tooltip" class="catalog-map-tooltip" role="status"></p></div></div>
<div id="map-calendar" class="catalog-map-calendar" hidden></div></div>
<ul id="map-contents" class="catalog-map-list" aria-label="Inhalte des Themas"></ul>
</div>
${calendars.map((calendar) => `<template data-map-calendar="${escapeHtml(calendar.id)}">${calendar.html}</template>`).join("")}
<noscript><h3>Themen</h3><ul>${data.hubs.map((hub) => `<li><a href="${escapeHtml(hub.url)}">${escapeHtml(hub.label)}</a> (${hub.count} ${escapeHtml(hub.countLabel)})</li>`).join("")}</ul></noscript>
</section>
<script type="application/json" id="map-data">${json}</script>`;
}
