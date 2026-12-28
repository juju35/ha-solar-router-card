// ── Catalogue: the drawings of juju35/vehicle-images, served by jsDelivr ─────
// Nothing is asked to jsDelivr before a car is chosen, or the catalogue opened in the visual editor. The one drawing shown is loaded; the browser keeps it.
export const SR_CATALOGUE = "https://cdn.jsdelivr.net/gh/juju35/vehicle-images@1/";
// The lights and shades of a drawing, as tones of its paint: a * channel + b (README of vehicle-images).
const SR_TONES = [[1, 0], [0.98, 5.1], [0.93, 17.85], [0.89, 0], [0.75, 63.75], [0.7, 76.5], [0.64, 0], [0.53, 119.85], [0.51, 0]];
const srTone = (paint, [a, b]) =>
  `#${[0, 2, 4].map((i) => Math.max(0, Math.min(255, Math.round(a * Number.parseInt(paint.slice(i, i + 2), 16) + b))).toString(16).padStart(2, "0")).join("")}`;

// The drawing in another paint (6 hex digits): each tone of its own paint becomes the same tone of the new one.
export const srInPaint = (svg, paint) => {
  const from = /data-paint="([0-9a-f]{6})"/.exec(svg)?.[1];
  if (!from || from === paint) return svg;
  const own = /data-tones="([\d., ]+)"/.exec(svg)?.[1];
  const tones = own ? own.trim().split(/ +/).map((pair) => pair.split(",").map(Number)) : SR_TONES;
  const map = new Map(tones.map((tone) => [srTone(from, tone), srTone(paint, tone)]));
  return svg.replace(/#[0-9a-f]{6}\b/g, (c) => map.get(c) || c);
};

// `paint` as written in the YAML: "#1e3f6d", 1e3f6d, or a number when it only has digits (003000 loses its zeros).
export const srPaint = (paint) => {
  const text = String(paint ?? "").trim().replace(/^#/, "").toLowerCase();
  const hex = typeof paint === "number" ? text.padStart(6, "0") : text;
  return /^[0-9a-f]{6}$/.test(hex) ? hex : null;
};

// The file of a car, null for anything but a plain id.
export const srCarFile = (car) => (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(String(car ?? "")) ? `${SR_CATALOGUE}cars/${car}.svg` : null);

// By car and paint: { url } once the drawing is there, else { fails, waiters }.
export const srDrawings = new Map();
const SR_RETRY = [2, 5, 15, 30, 60, 300];
// Asked again after 2 s, then less and less often.
const srRetry = (key, file, hex) => {
  const hit = srDrawings.get(key);
  setTimeout(() => srDrawings.has(key) && srAsk(key, file, hex), SR_RETRY[Math.min(hit.fails, SR_RETRY.length - 1)] * 1000);
  hit.fails += 1;
};
const srAsk = (key, file, hex) => {
  const { waiters } = srDrawings.get(key);
  const load = hex
    ? fetch(file)
        .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then((svg) => URL.createObjectURL(new Blob([srInPaint(svg, hex)], { type: "image/svg+xml" })))
    : new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(file);
        img.onerror = reject;
        img.src = file;
      });
  load.then(
    (url) => {
      srDrawings.set(key, { url });
      for (const redraw of waiters) redraw();
    },
    () => {
      if (!srDrawings.has(key)) return;
      srRetry(key, file, hex);
      if (srDrawings.get(key).fails === 1) for (const redraw of waiters) redraw();
    },
  );
};

// The address of a car's drawing: null while it loads for the first time, undefined when there is none (no car chosen,
// unknown, no internet access), so that the car drawn here is shown, and stays until the drawing is really there.
// `redraw` is called once it is there: the same function at every call, kept once.
export const srDrawing = (car, paint, redraw) => {
  const file = car ? srCarFile(car) : null;
  const hex = srPaint(paint);
  if (!file) return undefined;
  const key = `${car}/${hex || ""}`;
  let hit = srDrawings.get(key);
  if (hit?.url) return hit.url;
  if (!hit) {
    // In its own paint, the browser loads the file itself (srCarFailed is told when it cannot).
    if (!hex) return file;
    hit = { fails: 0, waiters: new Set() };
    srDrawings.set(key, hit);
    srAsk(key, file, hex);
  }
  if (redraw) hit.waiters.add(redraw);
  return hit.fails ? undefined : null;
};

// A picture that did not load: true for a drawing in its own paint, asked again here while the car drawn here is shown.
export const srCarFailed = (url, redraw) => {
  if (!url?.startsWith(`${SR_CATALOGUE}cars/`)) return false;
  const key = `${url.slice(SR_CATALOGUE.length + 5, -4)}/`;
  if (!srDrawings.get(key)?.waiters) {
    srDrawings.set(key, { fails: 0, waiters: new Set() });
    srRetry(key, url, null);
  }
  const { waiters } = srDrawings.get(key);
  if (!waiters.has(redraw)) {
    waiters.add(redraw);
    redraw();
  }
  return true;
};
// The pictures of a shadow root: their errors do not bubble, caught on the way down.
export const srWatchCars = (root, redraw) => {
  root.addEventListener?.("error", (ev) => srCarFailed(ev.target?.getAttribute?.("href"), redraw), true);
};

// A car of the catalogue in a scene: `w` wide, centred on `cx`, its wheels on `y`. "" while it loads, undefined when
// the car drawn here has to be shown.
export const srCarImage = ({ car, paint, redraw, night }, cx, y, w) => {
  const url = srDrawing(car, paint, redraw);
  if (url === undefined) return undefined;
  if (!url) return "";
  const h = w * 0.46;
  return `<image href="${url}" x="${(cx - w / 2).toFixed(1)}" y="${(y - h + w * 0.005).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" preserveAspectRatio="xMidYMax meet"${night ? ' style="filter:brightness(.8)"' : ""}/>`;
};
