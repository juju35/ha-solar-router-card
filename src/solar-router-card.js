/**
 * solar-router-card / solar-router-mini-card: solar surplus routing. The surplus now and the energy routed today, then
 * one tile per device the surplus feeds (water heater, EV charger, pool pump…), on the surplus or waiting for it.
 * https://github.com/juju35/ha-solar-router-card
 */

// The badge's icon of each state (its colour is the stylesheet's).
const SR_STATE_ICONS = {
  routing: "mdi:sun-wireless",
  surplus: "mdi:sun-wireless-outline",
  waiting: "mdi:sun-wireless-outline",
  night: "mdi:weather-night",
  none: "mdi:sun-wireless-outline",
};
// The colour of each kind of device: its icon, its status, its progress bar and its outline while on the surplus.
const SR_COLORS = { water_heater: "#e8590c", ev: "#1971c2", pool: "#0c8599", heater: "#d6336c", other: "#7048e8" };
// One loop of the banner's animation (s): the surplus runs from the panels to the device.
const SR_LOOP = 1.2;

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: the utility room, 230 × 80 (x 200 to 430), drawn from the banner's right edge and fading
// in after the text. Through the window, the panels in the sun (the moon once it has set, `moon`); on the wall, the router
// with the power it routes or the surplus (`power`); then what it feeds: a water heater whose hot water rises with its
// progress (`level`), or an electric car on its charger (`ev`, its progress on the screen). The surplus runs from the
// panels to the device while it routes (`flowing`). The picture's night (`night`: the dark theme) darkens the room. No
// ids, so that two cards on a page never share one.
const srScene = ({ night, moon, flowing, level, power, ev, animate }) => {
  const k = (day, dark) => (night ? dark : day);
  // The sky follows the sun, whatever the theme: no surplus under the moon.
  const v = (day, late) => (moon ? late : day);
  const run = animate ? `<animate attributeName="stroke-dashoffset" from="5.1" to="0" dur="${(SR_LOOP / 2).toFixed(1)}s" repeatCount="indefinite"/>` : "";
  const window = `<rect x="227.5" y="11.5" width="49" height="39" rx="1.5" fill="${k("#fff", "#8b95a6")}"/><svg x="230" y="14" width="44" height="34" viewBox="230 14 44 34"><rect x="230" y="14" width="44" height="34" fill="${v("#b7dff8", "#1f3255")}"/>${moon ? `<circle cx="260.8" cy="23.52" r="9.6" fill="${v("#ffdf70", "#dfe8ff")}" opacity="${v("0.26", "0.14")}"/><circle cx="260.8" cy="23.52" r="3.2" fill="#f1ecd2"/><g fill="#d6cfae" opacity=".8"><circle cx="258.8" cy="22.02" r="0.77"/><circle cx="263" cy="24.92" r="0.96"/><circle cx="260.2" cy="26.92" r="0.48"/></g>` : `<circle cx="261.68" cy="24.2" r="10.8" fill="${v("#ffdf70", "#dfe8ff")}" opacity="${v("0.26", "0.14")}"/><circle cx="261.68" cy="24.2" r="3.6" fill="#ffb400"/>`}<g transform="translate(243.2 28.28) scale(0.32)"><g fill="${v("#e7f0f9", "#485c7e")}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g><path d="M-15 -6a9 9 0 0 1 9 -7M-1 -17a11 11 0 0 1 9 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="${v("1", "0.22")}"/><path d="M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6" stroke="${v("#b7cfe6", "#2c3c5b")}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".75"/></g><path d="M230 41.88q13.2 -6.12 26.4 -1.7t22 0V48H230Z" fill="${v("#8ccb6d", "#1f4a3a")}"/></svg><path d="M252 14V48M230 31H274" stroke="${k("#fff", "#8b95a6")}" stroke-width="1.7"/><rect x="225.5" y="50" width="53" height="2.4" rx="1" fill="${k("#e6e9ee", "#717b8c")}"/><path d="M234 36h11l4.95 9h-11Z" fill="${v("#1f5cc4", "#16387a")}" stroke="${v("#cfe0ff", "#5b7fc0")}" stroke-width="1"/><path d="M239.5 36l4.95 9M236.47 40.5h11" stroke="${v("#cfe0ff", "#5b7fc0")}" stroke-width="0.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M246 36h11l4.95 9h-11Z" fill="${v("#1f5cc4", "#16387a")}" stroke="${v("#cfe0ff", "#5b7fc0")}" stroke-width="1"/><path d="M251.5 36l4.95 9M248.47 40.5h11" stroke="${v("#cfe0ff", "#5b7fc0")}" stroke-width="0.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M258 36h11l4.95 9h-11Z" fill="${v("#1f5cc4", "#16387a")}" stroke="${v("#cfe0ff", "#5b7fc0")}" stroke-width="1"/><path d="M263.5 36l4.95 9M260.48 40.5h11" stroke="${v("#cfe0ff", "#5b7fc0")}" stroke-width="0.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const text = rcEsc(power);
  const size = text.length > 7 ? 6 : text.length > 6 ? 7 : 8.5;
  const sign = flowing
    ? `<path d="M319 40l-7 9h5l-2 8l8 -10h-5.5Z" fill="#ffb400">${animate ? `<animate attributeName="opacity" values="1;.5;1" dur="${SR_LOOP}s" repeatCount="indefinite"/>` : ""}</path>`
    : `<path d="M313 47h10M313 51h10" stroke="#8b98a8" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // The router stands closer to the window when the car needs the room.
  const router = `<g${ev ? ' transform="translate(-14 -4)"' : ""}><rect x="300" y="20" width="34" height="40" fill="${k("#fff", "#5b687c")}" rx="3" stroke="${k("#b9c5d1", "#7f8da3")}"/><rect x="304" y="24" width="26" height="13" fill="#16352b" rx="1"/><text x="317" y="33.5" text-anchor="middle" font-size="${size}" font-weight="700" font-family="Roboto, Arial, sans-serif" fill="#6ee7a0">${text}</text>${sign}</g>`;
  if (ev) {
    const share = level == null ? "EV" : `${Math.round(level * 100)}%`;
    return `${window}${router}${flowing ? `<path class="flow" d="M276 36Q280 38 285 36" stroke="#ff9f1a" stroke-width="2.4" stroke-dasharray=".1 5" stroke-linecap="round" fill="none">${run}</path><path class="flow" d="M319 26Q360 2 399 22" stroke="#35b55a" stroke-width="2.6" stroke-dasharray=".1 5" stroke-linecap="round" fill="none">${run}</path>` : ""}
      <rect x="400" y="14" width="24" height="34" fill="${k("#eaeff3", "#95a0af")}" rx="5" stroke="#9fb0bf"/><rect x="404" y="19" width="16" height="9" fill="#1b2430" rx="1.5"/><text x="412" y="26" text-anchor="middle" font-size="6.5" font-weight="700" fill="#7ff0a8" font-family="Roboto, Arial, sans-serif">${share}</text><circle cx="412" cy="38" r="5.5" fill="${flowing ? "#2fae54" : "#9aa7b4"}"/><g transform="translate(412 38) scale(0.6)"><path d="M1.5 -7l-6 8h4l-1.5 6l6.5 -8.5h-4.2Z" fill="#fff"/></g><path d="M412 48Q426 66 414 70T398 66" stroke="#24303d" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(306 80.5) scale(0.9)"><ellipse cx="52" cy="0" rx="54" ry="2.4" fill="#000" opacity=".28"/>${night ? `<path d="M101 -17L142 -14V-1L103 -12Z" fill="${k("#bad8ee", "#ecc985")}"/>` : ""}<path d="M14 -37.5H53" fill="none" stroke="${k("#5a6673", "#8b98a8")}" stroke-width="1.5" stroke-linecap="round"/><path d="M18 -37.5v2M49 -37.5v2" stroke="${k("#5a6673", "#8b98a8")}" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 -8Q0 -9 .6 -13L2 -21Q2.5 -24 5 -26L10.5 -33.5Q12 -35.8 15.5 -36H50Q55 -36 59 -33L72.5 -23.5Q90 -22 97.5 -18.5Q102.5 -16 103 -11.5L103.2 -8Q103.2 -5.5 100.5 -5.5H4.5Q2 -5.5 2 -8Z" fill="${k("#3ea279", "#368365")}"/><path d="M8.5 -24L13.5 -31.8Q14.3 -33 16 -33H28.5V-23.5H9.5Q8 -23.5 8.5 -24ZM30.8 -33H46.5V-23.5H30.8ZM48.8 -33H50.5Q54 -33 56.5 -31.2L66.5 -24Q66.8 -23.5 66 -23.5H48.8Z" fill="${k("#bad8ee", "#ecc985")}"/><path d="M15 -33h5l-4 9.5h-5.5ZM37 -33h4.5l-4 9.5H33ZM53 -32.7l3.5 1.6l-3 7.6h-4Z" fill="#fff" opacity=".35"/><path d="M4 -20.5Q50 -22.5 97 -17" stroke="#fff" stroke-width="0.9" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".4"/><path d="M29.6 -23.5V-8M47.7 -23.5V-7.5M66 -23Q68 -16 66 -7.5" stroke="#08233f" stroke-width="0.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".45"/><rect x="33" y="-19.3" width="5" height="1.5" fill="${k("#dfe9f2", "#b9c7d6")}" rx="0.7"/><rect x="51" y="-19.3" width="5" height="1.5" fill="${k("#dfe9f2", "#b9c7d6")}" rx="0.7"/><path d="M63 -25.5q4.5 -1.5 5 1.5q0 1.5 -1.5 1.5h-3.5Z" fill="${k("#1d7352", "#1c5540")}"/><path d="M3 -10H101.5Q103.2 -9 103.2 -7.5Q103 -4.5 100 -4.5H5Q2 -4.5 2 -7.5Z" fill="#2a323c"/><path d="M9 -5a11 11 0 0 1 22 0ZM73 -5a11 11 0 0 1 22 0Z" fill="#12171d"/><path d="M94.5 -19.5q5.5 1.8 7.3 5.2l-7.8 -1.3q-2 -2.5 .5 -3.9Z" fill="${k("#fffbe6", "#fff2b8")}"/><path d="M2 -21l4.5 .3q.8 2.7 -1.3 4l-4 .2Z" fill="#e5383b"/><circle cx="20" cy="-8.5" r="8.5" fill="#1b2027"/><circle cx="20" cy="-8.5" r="5.7" fill="${k("#d3dae1", "#a3aebb")}"/><circle cx="20" cy="-8.5" r="4.6" fill="#4b5560"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(0 20 -8.5)"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(72 20 -8.5)"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(144 20 -8.5)"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(216 20 -8.5)"/><rect x="19.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(288 20 -8.5)"/><circle cx="20" cy="-8.5" r="1.5" fill="#59636f"/><circle cx="84" cy="-8.5" r="8.5" fill="#1b2027"/><circle cx="84" cy="-8.5" r="5.7" fill="${k("#d3dae1", "#a3aebb")}"/><circle cx="84" cy="-8.5" r="4.6" fill="#4b5560"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(0 84 -8.5)"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(72 84 -8.5)"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(144 84 -8.5)"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(216 84 -8.5)"/><rect x="83.1" y="-13.6" width="1.8" height="5" rx=".7" fill="${k("#e8edf1", "#b9c3ce")}" transform="rotate(288 84 -8.5)"/><circle cx="84" cy="-8.5" r="1.5" fill="#59636f"/></g>`;
  }
  // The hot water: up to the device's progress, else the whole tank while it is fed.
  const hot = Math.round(43 * Math.min(1, Math.max(0, level ?? (flowing ? 1 : 0))));
  const tank = (fill) => `<path d="M370 34q8 -5 16 0t16 0V64q0 8 -8 8h-16q-8 0 -8 -8Z" fill="${fill}"/>`;
  const heat = flowing ? `<path d="M378 58q-3 -5 0 -9M386 58q-3 -5 0 -9M394 58q-3 -5 0 -9" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8">${animate ? `<animate attributeName="opacity" values=".3;.9;.3" dur="${SR_LOOP * 2}s" repeatCount="indefinite"/>` : ""}</path>` : "";
  return `${window}${router}${flowing ? `<path class="flow" d="M276 40Q288 42 299 40" stroke="#ff9f1a" stroke-width="2.4" stroke-dasharray=".1 5" stroke-linecap="round" fill="none">${run}</path><path class="flow" d="M335 44Q350 44 350 54T364 58" stroke="#35b55a" stroke-width="2.4" stroke-dasharray=".1 5" stroke-linecap="round" fill="none">${run}</path>` : ""}
    <rect x="366" y="8" width="40" height="68" fill="${k("#e6ebef", "#768296")}" rx="11" stroke="${k("#b3bfca", "#59667a")}"/>${tank("#67a5db")}${hot ? `<svg x="366" y="${72 - hot}" width="40" height="${hot}" viewBox="366 ${72 - hot} 40 ${hot}">${tank("#f98a44")}</svg>` : ""}${heat}<circle cx="386" cy="21" r="6" fill="#fff" stroke="#8b98a8"/><path d="M386 21l3 -3.5" stroke="#e5484d" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="371" y="76" width="5" height="4" fill="#7b8794"/><rect x="396" y="76" width="5" height="4" fill="#7b8794"/><path d="M412 8V34q0 5 -6 5M418 8V58q0 5 -12 5" stroke="#c0703a" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".room")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const srTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const srPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? srTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (srTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// ── Card ─────────────────────────────────────────────────────────────────────
class SolarRouterCard extends RcCard {
  static tag = "solar-router-card";
  static i18n = SR_I18N;
  static defaults = { illustration: true, illustration_theme: "auto", show_subtitle: true, animations: true, threshold: 100 };

  // The surplus sensor of the home, when there is one.
  static getStubConfig(hass) {
    const surplus = hass ? srSurplusSource(hass) : undefined;
    return surplus ? { surplus } : {};
  }

  getCardSize() {
    return 2 + (this._items?.devices?.length || 1);
  }

  connectedCallback() {
    super.connectedCallback?.();
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      // The exact width: a CSS breakpoint crossed by a fraction of a pixel changes the header too.
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  _fmt(v, digits) {
    try {
      return srIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  _kwh(v) {
    return v == null ? "—" : `${this._fmt(v, v >= 100 ? 0 : 1)} kWh`;
  }

  _kw(w, digits = 2) {
    return w == null ? "—" : `${this._fmt(w / 1000, digits)} kW`;
  }

  // A device's progress: a water heater's temperature toward its target (from 15 °C), else `progress` toward `target`.
  _progress(d, st) {
    const h = this._hass;
    const a = st?.attributes || {};
    const num = (v) => (v == null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
    let value;
    let target;
    let unit = d.unit || "";
    if (d.progress) {
      const p = h.states[d.progress];
      value = srNum(p);
      unit ||= p?.attributes?.unit_of_measurement || "";
      target = typeof d.target === "string" ? srNum(h.states[d.target]) : num(d.target);
    } else if (d.entity.startsWith("water_heater.")) {
      value = num(a.current_temperature);
      target = num(a.temperature);
      unit = h.config?.unit_system?.temperature || "°C";
    }
    if (value == null || !target) return null;
    const temp = /°/.test(unit);
    const from = temp ? 15 : 0;
    const share = Math.min(1, Math.max(0, (value - from) / (target - from)));
    const fmt = (v) => `${this._fmt(v, Number.isInteger(v) || temp ? 0 : 1)}${unit ? ` ${unit}` : ""}`;
    return { share, text: temp ? `${fmt(value)} → ${fmt(target)}` : `${fmt(value)} / ${fmt(target)}` };
  }

  // The surplus, the devices and the state.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const list = rcMemo((this._memo ||= {}), "devices", [c.devices, h.entities], () => srDevices(h, c.devices));
    const sun = h.states["sun.sun"];
    const moon = sun?.state === "below_horizon";
    const devices = list.map((d) => {
      const st = h.states[d.entity];
      const offline = !st || ["unavailable", "unknown"].includes(st.state);
      const watts = srWatts(d.power ? h.states[d.power] : undefined);
      const energy = srKwh(d.energy ? h.states[d.energy] : undefined);
      const running = !offline && (watts != null ? watts > 30 : ["on", "heat", "heating", "charging"].includes(st.state));
      return { ...d, offline, watts, energy, running, progress: this._progress(d, st), color: SR_COLORS[d.kind] };
    });
    const runningW = devices.filter((d) => d.running).reduce((s, d) => s + (d.watts || 0), 0);
    const surplusId = c.surplus || (c.grid ? null : rcMemo(this._memo, "surplus", [h.entities], () => srSurplusSource(h)));
    let surplus = null;
    if (surplusId) surplus = srWatts(h.states[surplusId]);
    else if (c.grid) {
      // What the devices run on, less what the home draws from the grid (or plus what it still exports).
      const g = srWatts(h.states[c.grid]);
      if (g != null) surplus = Math.max(0, runningW - (c.grid_invert ? -g : g));
    }
    // A running device is on the surplus only by day and while there is some: an EV charging at night, or while the
    // home draws all of its power from the grid, is not routed.
    const onSurplus = !moon && (surplus == null || surplus > 0);
    for (const d of devices) d.active = d.running && onSurplus;
    const routing = onSurplus ? Math.min(runningW, surplus ?? runningW) : 0;
    const energies = devices.map((d) => d.energy).filter((e) => e != null);
    const routed = c.routed ? srKwh(h.states[c.routed]) : energies.length ? energies.reduce((s, e) => s + e, 0) : null;
    const anyActive = devices.some((d) => d.active);
    const threshold = Number(c.threshold) || 100;
    let state;
    if (surplus == null && !devices.length) state = "none";
    else if (anyActive) state = "routing";
    else if (moon) state = "night";
    else if ((surplus || 0) >= threshold) state = "surplus";
    else state = "waiting";
    const heater = devices.find((d) => d.kind === "water_heater" && d.progress);
    return {
      none: state === "none",
      state,
      name: c.title || this._t("title"),
      devices,
      surplus,
      surplusId: surplusId || c.grid || null,
      routing,
      routed,
      routedId: c.routed || null,
      used: surplus ? Math.min(1, routing / surplus) : 0,
      level: heater ? heater.progress.share : null,
      moon,
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // The illustrated header: the badge (the state's icon, in the state's colour), the title and `sub` on the wall at
  // the left, the router and what it feeds at the right, a 10 px tiled strip edge to edge. `ring`: the mini card's share
  // of the surplus being routed, around the badge.
  _banner(m, sub, ring = "", pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._night();
    // What the picture feeds: the device on the surplus, else the water heater, else the first one.
    const lead = m.devices.find((d) => d.active) || m.devices.find((d) => d.kind === "water_heater") || m.devices[0];
    const ev = lead?.kind === "ev";
    const flowing = m.state === "routing";
    const watts = flowing && m.routing ? m.routing : m.surplus;
    const power = watts == null ? "—" : watts < 50 ? "0 W" : this._kw(watts, 1);
    const scene = srScene({ night, moon: m.moon, flowing, level: ev ? lead.progress?.share : m.level, power, ev, animate: this._animate() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge">${ring}<ha-icon icon="${SR_STATE_ICONS[m.state]}"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see srPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      srPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
    fitScene(this.shadowRoot, ".head :is(.title, .subt, .bpill, .r, .strip i)", 0.55);
  }

  _sub(m) {
    if (m.none) return "";
    const e = this._kwh(m.routed);
    // The surplus (the band under it has the energy routed today), else the energy routed today.
    return m.surplus != null && m.surplus >= (Number(this._config.threshold) || 100) ? this._t("chip_surplus", { v: this._kw(m.surplus, 1) }) : this._t("sub_none", { e });
  }

  // The surplus now and the energy routed today, on a green band.
  _band(m) {
    const item = (label, value, id, cls) => `<button class="bi ${cls}"${id ? ` data-id="${rcEsc(id)}"` : ""}><span class="bl">${rcEsc(this._t(label))}</span><span class="bv">${rcEsc(value)}</span></button>`;
    return `<div class="band"><ha-icon icon="mdi:sun-wireless"></ha-icon>${item("surplus_now", this._kw(m.surplus), m.surplusId, "l")}${item("routed_today", this._kwh(m.routed), m.routedId, "r")}</div>`;
  }

  // One tile per device: its icon, its name and status, its power, its progress and its energy of the day.
  _device(d) {
    const status = d.offline ? this._t("dev_offline") : d.active ? this._t("on_surplus") : d.running ? this._t("on_grid") : this._t("waiting");
    const bar = d.progress ? `<span class="pb"><span style="width:${Math.round(d.progress.share * 100)}%"></span></span>` : "";
    const foot = d.progress || d.energy != null ? `<span class="df"><span>${rcEsc(d.progress?.text || "")}</span><span>${d.energy != null ? rcEsc(this._t("kwh_today", { v: this._kwh(d.energy) })) : ""}</span></span>` : "";
    return `<button class="dv${d.active ? " on" : d.running ? " grid" : ""}${d.offline ? " na" : ""}" style="--k:${d.color}" data-id="${rcEsc(d.entity)}" title="${rcEsc(`${d.name} — ${status}`)}">
      <span class="dh"><span class="di"><ha-icon icon="${rcEsc(d.icon)}"></ha-icon></span><span class="dt"><span class="dn">${rcEsc(d.name)}</span><span class="ds">${rcEsc(status)}</span></span><span class="dw">${d.running && d.watts != null ? `${rcEsc(this._fmt(d.watts / 1000, 2))}<small> kW</small>` : "—"}</span></span>
      ${bar}${foot}</button>`;
  }

  _draw(m) {
    const c = this._config;
    const status = this._t(`st_${m.state === "none" ? "offline" : m.state}`);
    const parts = [m.state, m.surplus, m.routed, m.devices.map((d) => [d.entity, d.name, d.active, d.running, d.offline, d.watts, d.energy, d.progress]), this._night(), m.moon];
    if (!this._changed(parts)) return;
    const sub = c.show_subtitle !== false ? this._sub(m) : "";
    const subHtml = sub ? `<div class="subt">${rcEsc(sub)}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, "", m.none ? "" : status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="${SR_STATE_ICONS[m.state]}"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>`}</div>${subHtml}</div>
          </div>`;
    if (m.none) {
      if (this._paint("none", `${head}<div class="box hint">${rcEsc(this._t("no_router"))}</div>`, "")) this._fitPill();
      return;
    }
    const devices = m.devices.length ? `<div class="dvs">${m.devices.map((d) => this._device(d)).join("")}</div>` : `<div class="box hint">${rcEsc(this._t("no_devices"))}</div>`;
    if (this._paint(m.state, head + this._band(m) + devices, "")) this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll(".bi[data-id], .dv[data-id]") || []) b.addEventListener("click", () => rcMoreInfo(this, b.dataset.id));
  }

  static styles = `
    ha-card.lvl-routing { --c: #2f9e44; }
    ha-card.lvl-surplus { --c: #f59f00; }
    ha-card.lvl-waiting, ha-card.lvl-night, ha-card.lvl-none { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .box { margin-top: 10px; border-radius: 12px; padding: 10px 12px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .hint { font-size: 13px; color: var(--secondary-text-color); }
    /* The surplus band: green while there is surplus, grey without. */
    .band { display: flex; align-items: center; gap: 12px; margin-top: 12px; padding: 10px 12px; border-radius: 12px;
            --g: #2f9e44; background: color-mix(in srgb, var(--g) 13%, var(--card-background-color, #fff)); }
    .lvl-waiting .band, .lvl-night .band { --g: var(--rc-idle); }
    .band > ha-icon { --mdc-icon-size: 22px; color: var(--g); flex: none; }
    .bi { all: unset; cursor: pointer; display: flex; flex-direction: column; min-width: 0; border-radius: 6px; }
    .bi:not([data-id]) { cursor: default; }
    .bi:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .bi.r { margin-left: auto; text-align: right; }
    .bl { font-size: 12px; color: color-mix(in srgb, var(--g) 55%, var(--primary-text-color, #212121)); white-space: nowrap; }
    .bv { font-size: 20px; font-weight: 700; line-height: 1.2; color: color-mix(in srgb, var(--g) 45%, var(--primary-text-color, #212121)); white-space: nowrap; }
    .bi.r .bv { font-size: 18px; font-weight: 500; }
    .dvs { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
    .dv { all: unset; box-sizing: border-box; cursor: pointer; display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border-radius: 10px;
          background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .dv.on { box-shadow: inset 0 0 0 2px var(--k); }
    .dv.grid { box-shadow: inset 0 0 0 2px var(--rc-idle); }
    .dv.na { opacity: .6; }
    .dv:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .dh { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .di { flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; color: var(--k);
          background: var(--card-background-color, #fff); }
    .di ha-icon { --mdc-icon-size: 20px; }
    .dt { display: flex; flex-direction: column; min-width: 0; }
    .dn { font-size: 14px; font-weight: 500; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ds { font-size: 12px; font-weight: 500; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .dv.on .ds { color: color-mix(in srgb, var(--k) 70%, var(--primary-text-color, #212121)); }
    .dw { margin-left: auto; font-size: 18px; font-weight: 500; color: var(--primary-text-color); white-space: nowrap; }
    .dw small { font-size: 12px; font-weight: 400; color: var(--secondary-text-color); }
    .pb { display: block; height: 8px; border-radius: 4px; overflow: hidden; background: color-mix(in srgb, var(--primary-text-color) 10%, transparent); }
    .pb > span { display: block; height: 100%; background: var(--k); }
    .df { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--secondary-text-color); }
    .df span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    @container (max-width: 300px) { .bv { font-size: 17px; } .dw { font-size: 16px; } }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the sky, the house and its devices at the right,
       a 10 px grass strip at the bottom. The badge's icon is in the state's colour, grey when idle, by day and night. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden;
              background: repeating-linear-gradient(rgba(255,255,255,.75) 0 1px, transparent 1px 8px), conic-gradient(at 1px 8px, transparent 75%, rgba(255,255,255,.75) 0) 0 0 / 20px 16px, conic-gradient(at 1px 8px, transparent 75%, rgba(255,255,255,.75) 0) 10px 8px / 20px 16px, linear-gradient(#eef3f7, #d9e3eb);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(200px, 56%); }
    .banner.night { background: repeating-linear-gradient(rgba(255,255,255,.05) 0 1px, transparent 1px 8px), conic-gradient(at 1px 8px, transparent 75%, rgba(255,255,255,.05) 0) 0 0 / 20px 16px, conic-gradient(at 1px 8px, transparent 75%, rgba(255,255,255,.05) 0) 10px 8px / 20px 16px, linear-gradient(#26323f, #323f4e); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-waiting .banner, .lvl-night .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-waiting .banner.night, .lvl-night .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    /* --sw is the width the text leaves the picture, which fades in after it; --sk its scale. */
    .banner .room { position: absolute; right: 0; bottom: 10px; width: calc(230px * var(--sk, 1)); height: calc(80px * var(--sk, 1)); overflow: hidden;
                    -webkit-mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); mask-image: linear-gradient(90deg, transparent var(--sf0, 0px), #000 var(--sf1, 34px), #000 calc(100% - var(--sf2, 0px)), transparent); }
    .banner:has(.zoom) .room { right: 26px; --sf2: 14px; }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: linear-gradient(#a3afb9, #a3afb9) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #aeb9c2 0 1px, #cbd3da 1px 20px); }
    .banner.night .ground { background: linear-gradient(#5a6574, #5a6574) 0 0 / 100% 1px no-repeat, repeating-linear-gradient(90deg, #333d4a 0 1px, #434e5c 1px 20px); }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see srPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips on the sky. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(200px, 46%); }
    /* Narrower cards: the scene is drawn smaller (75 %, then 55 % of its height). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 150px; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 112px; --sk: .75; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 70px; --sk: .55; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner.night .r { background: rgba(10,20,40,.4); }
    .banner span.r { cursor: default; }
    .banner span.r:hover { background: rgba(255,255,255,.62); }
    .banner.night span.r:hover { background: rgba(10,20,40,.4); }
    .banner .ringb { position: absolute; inset: 0; }
    /* The surplus or flow chip of the mini card, in green; alone on its line, it shortens the device's name rather than
       wrap out of sight. */
    .banner .r.g { color: #14532d; background: #d3f0da; flex: 0 1 auto; min-width: 0; }
    .banner.night .r.g { color: #b9ecc6; background: rgba(47,158,68,.3); }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const srSchema = (booleans) => (lang) => [
  { name: "surplus", selector: { entity: { domain: "sensor", device_class: "power" } } },
  { name: "grid", selector: { entity: { domain: "sensor", device_class: "power" } } },
  { name: "grid_invert", selector: { boolean: {} } },
  { name: "routed", selector: { entity: { domain: "sensor", device_class: "energy" } } },
  { name: "threshold", selector: { number: { min: 0, max: 5000, step: 10, mode: "box", unit_of_measurement: "W" } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(SR_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(SR_I18N, lang, "devices", "language"),
];

const SR_HELPERS = ["surplus", "grid", "routed", "threshold", "title", "devices", "zoom", "language"];

const SolarRouterCardEditor = rcEditor({
  card: SolarRouterCard,
  helpers: SR_HELPERS,
  schema: srSchema(["show_title", "show_subtitle", "illustration", "animations"]),
});

rcRegister(SolarRouterCard, SolarRouterCardEditor, "Solar Router Card", "Solar surplus routing: the surplus now, the energy routed today and the devices it feeds");

// ── Mini card ────────────────────────────────────────────────────────────────
// The router on two lines: a ring with the share of the surplus being routed as the badge, the title and the state,
// then the power routed and the device it feeds as a chip; the banner's surplus runs to the devices; the zoom button opens the
// full card in place.
class SolarRouterMiniCard extends rcMini(
  SolarRouterCard,
  "solar-router-mini-card",
  `
    .mini > .badge { position: relative; background: none; }
    .ringb { width: 40px; height: 40px; }
    .mini > .badge .ringb { position: absolute; inset: 0; pointer-events: none; }
  `,
) {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._night();
    const on = m.devices.filter((d) => d.active);
    // Rebuilt only when what it shows changes: the powers as written, not every watt.
    if (!this._changed(["mini", m.state, this._kw(m.surplus, 1), this._kw(m.routing, 1), on.map((d) => d.name), night, m.moon, Math.round((m.level ?? 0) * 20), Math.round(m.used * 40)])) return;
    const status = this._t(`st_${m.state === "none" ? "offline" : m.state}`);
    // A chip opens its entity's details; one with nothing to open is plain text.
    const chip = (text, id, cls = "") =>
      id
        ? `<button class="r${cls}" data-id="${rcEsc(id)}" title="${rcEsc(text)}"><span>${rcEsc(text)}</span></button>`
        : `<span class="r${cls}" title="${rcEsc(text)}"><span>${rcEsc(text)}</span></span>`;
    // The flow in one chip, so that it always fits: the power routed → the first device on the surplus (+ the others).
    const flow = on.length ? `${this._kw(m.routing, 1)} → ${on[0].name}${on.length > 1 ? ` +${on.length - 1}` : ""}` : "";
    let chips = "";
    if (m.none) chips = chip(this._t("no_router"));
    else if (flow) chips = chip(flow, on[0].entity, " g");
    else if (m.surplus != null) chips = chip(this._t("chip_surplus", { v: this._kw(m.surplus, 1) }), m.surplusId, " g");
    // The ring around the badge: the share of the surplus being routed.
    const L = 2 * Math.PI * 17;
    const ring = `<svg class="ringb" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="color-mix(in srgb, var(--c) 18%, transparent)" stroke-width="4"/><circle cx="20" cy="20" r="17" fill="none" stroke="var(--c)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(L * m.used).toFixed(1)} 999" transform="rotate(-90 20 20)"/></svg>`;
    const c = this._config;
    // `illustration: false`: the plain mini card, like the full card's plain header, the ring around its badge.
    if (c.illustration === false) {
      this._paintMini({ level: m.state, icon: SR_STATE_ICONS[m.state], status: m.none ? "" : status, chips, ring });
      return;
    }
    if (!this._fill(`lvl-${m.state} bn`, this._banner(m, chips ? `<div class="rs">${chips}</div>` : "", ring, m.none ? "" : status))) return;
    const root = this.shadowRoot;
    if (c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path);
    for (const el of root.querySelectorAll(".r[data-id]")) el.addEventListener("click", () => rcMoreInfo(this, el.dataset.id));
    this._fitPill();
  }
}

const SolarRouterMiniCardEditor = rcEditor({
  card: SolarRouterMiniCard,
  helpers: SR_HELPERS,
  schema: srSchema(["show_title", "show_subtitle", "illustration", "animations", "zoom"]),
});

rcRegister(
  SolarRouterMiniCard,
  SolarRouterMiniCardEditor,
  "Solar Router Mini Card",
  "The solar router on two lines: the share of the surplus routed, the surplus and the devices on it, with a zoom to the full card",
);
