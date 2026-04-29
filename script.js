/* ─── Sound: fetch a live recording from xeno-canto ─────────── */
const birdCall  = document.getElementById("bird-call");
const gate      = document.getElementById("sound-gate");
const soundFab  = document.getElementById("sound-fab");
const fabBtn    = document.getElementById("fab-btn");

birdCall.src = "audio/blackbird.mp3";

const PLAY_ICON  = "&#9654;";
const PAUSE_ICON = "&#10074;&#10074;";

function toggleCall() {
  if (birdCall.paused) {
    birdCall.play().catch(() => {});
  } else {
    birdCall.pause();
  }
}

// Gate: first press starts playback, dismisses gate, shows FAB
document.getElementById("sound-btn").addEventListener("click", () => {
  birdCall.play().catch(() => {});
  window.scrollTo({ top: 0, behavior: "smooth" });
  gate.classList.add("dismissing");
  gate.addEventListener("animationend", () => {
    gate.remove();
    soundFab.classList.add("visible");
  }, { once: true });
});

// FAB toggles play/pause
fabBtn.addEventListener("click", toggleCall);

// Keep FAB icon in sync with audio state
birdCall.addEventListener("play", () => {
  fabBtn.classList.add("playing");
  fabBtn.innerHTML = PAUSE_ICON;
});
birdCall.addEventListener("pause", () => {
  fabBtn.classList.remove("playing");
  fabBtn.innerHTML = PLAY_ICON;
});
birdCall.addEventListener("ended", () => {
  fabBtn.classList.remove("playing");
  fabBtn.innerHTML = PLAY_ICON;
});


/* ─── ASCII bird / mouse interaction ────────────────────────── */
const bird = document.getElementById("ascii-bird");

const frames = [
`        .
       /|\\
      / | \\
  ---'  |  '---
   \\    |    /
    \\   |   /
     \\  |  /
  ~~~~\\~|~/~~~~
   ~~ _\\|/_ ~~
     (  o  )
    /|     |\\
   / |     | \\
      \\   /
       \\ /
        V`,

`       ,
      /|\\
  ---' | '---
  \\   [o]   /
   \\   |   /
    \\  |  /
  ~~~\\ | /~~~
    _(\\|/)_
   (   o   )
   /|     |\\
  / |     | \\
     \\ | /
      \\|/
       V`,

`      ,',
     / | \\
 ---(  |  )---
  \\ [RWBB] /
   \\  [o]  /
    \\ | | /
  ~~~\\|||/~~~
    _(\\|/)_
   ( o   o )
    \\     /
     \\   /
      \\ /
       V`,

`  .,  .  ,.
  \\ \\'|'/ /
----(   )----
  /  [o]  \\
 /   /|\\   \\
/   / | \\   \\
~~~~/ | \\~~~~
  _(  |  )_
  ( o | o )
   \\  |  /
    \\ | /
     \\|/
      V`,
];

let currentFrame = 0;

document.addEventListener("mousemove", (e) => {
  const nx = e.clientX / window.innerWidth;
  const ny = e.clientY / window.innerHeight;
  const tx  = (nx - 0.5) * 80;
  const ty  = (ny - 0.5) * 60;
  const rot = (nx - 0.5) * 18;
  bird.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg)`;

  const f = Math.min(Math.floor(nx * frames.length), frames.length - 1);
  if (f !== currentFrame) {
    currentFrame = f;
    bird.textContent = frames[currentFrame];
  }
});


/* ─── Scroll hint ────────────────────────────────────────────── */
const scrollHint = document.getElementById("scroll-hint");
window.addEventListener("scroll", () => {
  scrollHint.style.opacity = window.scrollY > 60 ? "0" : "";
}, { passive: true });


/* ─── Panel reveal ───────────────────────────────────────────── */
const panels = document.querySelectorAll(".panel");
function revealPanels() {
  panels.forEach(p => {
    if (p.getBoundingClientRect().top < window.innerHeight - 80)
      p.classList.add("visible");
  });
}
window.addEventListener("scroll", revealPanels, { passive: true });
revealPanels();


/* ─── Leaflet map ────────────────────────────────────────────── */
// Center derived from KML polygon centroid
const LAGOON_CENTER = [41.78915, -87.58220];

// KML polygon coordinates (lon,lat → lat,lon for Leaflet)
const lagoonCoords = [
  [-87.58168787050792, 41.78991470587601],
  [-87.58341698553160, 41.78895217111042],
  [-87.58281020108801, 41.78846352184614],
  [-87.58186226379260, 41.78896193254030],
  [-87.58124880141249, 41.78946974542859],
].map(([lon, lat]) => [lat, lon]);

const lightTiles = L.tileLayer(
  "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
  { attribution: "© OpenStreetMap © CARTO", maxZoom: 19 }
);

const satelliteTiles = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { attribution: "© Esri", maxZoom: 19 }
);

const darkTiles = L.tileLayer(
  "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
  { attribution: "© OpenStreetMap © CARTO", maxZoom: 19 }
);

// 1893 Souvenir Map overlay — SW/NE bounds place lagoon (#12) under Fine Arts Bldg (#10)
const exposition1893 = L.imageOverlay(
  "images/exposition1893.jpg",
  [[41.763, -87.626], [41.799, -87.559]],
  { opacity: 0.82, interactive: false }
);

const lagoonPolygon = L.polygon(lagoonCoords, {
  color: "#5b9bd5",
  fillColor: "#5b9bd5",
  fillOpacity: 0.45,
  weight: 2,
});

const observationMarker = L.circleMarker(LAGOON_CENTER, {
  radius: 5,
  color: "#c0392b",
  fillColor: "#c0392b",
  fillOpacity: 1,
  weight: 1,
}).bindTooltip("observation site: North Lagoon", { direction: "top" });

let map = null;

function initMap() {
  if (map) return;
  map = L.map("map", {
    center: LAGOON_CENTER,
    zoom: 17,
    layers: [lightTiles],
    zoomControl: true,
    scrollWheelZoom: false,
  });
  lagoonPolygon.addTo(map);
  observationMarker.addTo(map);
}

const mapObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) { initMap(); mapObserver.disconnect(); }
}, { threshold: 0.1 });
mapObserver.observe(document.getElementById("map-panel"));

// Layer config
const layerConfig = {
  current: {
    base: lightTiles,
    overlays: [lagoonPolygon, observationMarker],
    remove:   [exposition1893],
    label: "Current — OpenStreetMap / CARTO",
    mapFilter: "none",
  },
  satellite: {
    base: satelliteTiles,
    overlays: [lagoonPolygon, observationMarker],
    remove:   [exposition1893],
    label: "Satellite — Esri World Imagery",
    mapFilter: "saturate(0.7) brightness(0.85)",
  },
  exposition: {
    base: darkTiles,
    overlays: [exposition1893, lagoonPolygon, observationMarker],
    remove:   [],
    label: "Souvenir Map of the World's Columbian Exposition, Jackson Park, 1893",
    mapFilter: "none",
    flyTo: [41.786, -87.576, 16], // Wooded Isle / lagoon — below Fine Arts Bldg #10
  },
};

const mapEl      = document.getElementById("map");
const mapCaption = document.getElementById("map-caption");

document.querySelectorAll(".map-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    if (!map) initMap();
    const cfg = layerConfig[btn.dataset.layer];
    Object.values(layerConfig).forEach(c => { if (map.hasLayer(c.base)) map.removeLayer(c.base); });
    cfg.remove.forEach(o  => { if (map.hasLayer(o)) map.removeLayer(o); });
    cfg.overlays.forEach(o => { if (!map.hasLayer(o)) o.addTo(map); });
    cfg.base.addTo(map);
    cfg.base.bringToBack();
    mapCaption.textContent = cfg.label;
    mapEl.style.filter = cfg.mapFilter;
    if (cfg.flyTo) map.flyTo([cfg.flyTo[0], cfg.flyTo[1]], cfg.flyTo[2], { duration: 1.2 });
    document.querySelectorAll(".map-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  });
});
