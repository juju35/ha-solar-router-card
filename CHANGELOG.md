# Changelog

## 1.2.1 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.2.0 - 2026-12-28

### Features
- **Header**: the car on its charger can be yours, one of the 456 cars of the catalogue, in a factory paint or any other colour, picked in the visual editor (search, brands, paints) or in YAML (`model` and `paint`). The drawings are served by jsDelivr and loaded only when a car is chosen; without a choice nothing changes.

## 1.1.3 - 2026-12-27

### Fixes
- **Header**: the car of the picture is a new, more detailed green one, shown when the surplus charges it.
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.1.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.1.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.1.0 - 2026-12-22

### Features
- The illustrated header is redrawn as the utility room, day and night: the panels through the window, the router with the power it routes on its screen, and what it feeds.
- A water heater whose hot water rises with its progress, or an electric car on its charger when it is the one on the surplus; the surplus runs from the panels to the device while it routes.
- The picture fades in right of the text, whatever the length of the title and the width of the card.

## 1.0.7 - 2026-12-13

### Fixes
- **Mini card: `illustration: false` now applies to the collapsed view too** (#18). Only the expanded view honoured it: the collapsed card kept the illustrated header. It now shows the plain compact header — the state badge with the ring of the surplus routed around it, the title, the status and the flow or surplus chip — and the zoom button works as before.

## 1.0.6 - 2026-12-10

### Fixes
- **The cards no longer stay in English on the first opening of the app**: only English ships in the bundle, every other language is fetched when a card first needs it, and the cards are redrawn once it is in. That redraw only reached the cards attached to the page, while Home Assistant builds a view's cards and gives them their state before attaching them (one by one in the masonry view, and a cached view keeps them detached): a card drawn in English meanwhile kept English until the page was reloaded. Every card and visual editor configured so far is now redrawn, attached or not; the visual editor sets its fields and lists again once the translations are in; the language picked in Home Assistant's profile is fetched at start-up even when the page does not show it yet; and a language file that fails to load (a cold start, a network hiccup) is fetched again a few times, with a growing delay.
- The device tiles have the 10 px radius of the other ha-* tiles.

## 1.0.5 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.0.4 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 1.0.3 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/shared/` (entry `src/shared/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.0.2 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.0.1 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.0.0 - 2026-11-22

### Features
- First release: `solar-router-card` and `solar-router-mini-card`. The surplus now and the energy routed today; one tile per device (water heater, EV charger, pool pump, heater…) on the surplus or waiting for it, with its power, its progress and its energy of the day; an illustrated header where the surplus runs from the panels to the devices. The surplus from a sensor or from the grid meter; the devices from `devices` or from Solar Optimizer and PV Excess Control.
