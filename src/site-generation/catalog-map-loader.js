const retry = document.querySelector("#map-retry");
const status = document.querySelector("#map-status");
const interactive = document.querySelector("#map-interactive");

async function loadMap() {
  retry.hidden = true;
  status.classList.add("visually-hidden");
  status.textContent = "Karte wird geladen …";
  try {
    const data = JSON.parse(document.querySelector("#map-data").textContent);
    const { openCatalogMap } = await import(new URL(interactive.dataset.module, document.baseURI).href);
    interactive.hidden = false;
    await openCatalogMap(data);
  } catch (error) {
    console.error("Katalogkarte konnte nicht geladen werden:", error);
    interactive.hidden = true;
    status.textContent = "Die Karte konnte nicht geladen werden. Die Themenbereiche sind über die Navigation erreichbar.";
    status.classList.remove("visually-hidden");
    retry.hidden = false;
  }
}

retry.addEventListener("click", loadMap);
loadMap();
