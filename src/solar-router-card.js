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

// The city car, seen from the side, its nose to the right: a paint and a path each, from back to front, in a frame of its
// own (x 53 to 490, wheels on y = 288). No gradient, no clip and no id: several pictures share a page safely.
const SR_CITY_CAR = [
  ["#0c1726", "M138 84L139 84 156 114Q217 111 269 113C304 114 313 126 369 158L374 159 376 161Q413 165 447 173Q468 177 476 190L485 202 488 213 487 218Q491 228 485 244L487 251 490 256 490 258 467 263 454 261C449 277 434 288 415 288Q392 288 382 273L369 269 366 265 338 265 333 266 185 265 162 265 159 270 146 274Q134 288 115 288C95 288 81 276 76 255L69 254Q56 246 54 239L52.5 213 62 206 63 187 61 186 63 181 72 170 82 156 94 147 99 147 114 132 127 123 108 125Q102 121 132 117L154 114Z"],
  ["#34ab4b", "M295 117 288.6 115.2 282.6 114.1 276.1 113.4 261.5 112.7 246.3 112.4 222.8 112.2 198.4 112.5 181.7 112.9 156 114 153.7 110 151.9 110 154 114 132 117Z"],
  ["#2aa349", "M305.4 121.1 299.9 118.7 294.3 116.8 291.5 116 139.3 116 124.2 118.1 115.2 119.9 109.5 121.6 108.3 122.1 107.3 123 309.4 123Z"],
  ["#209a47", "M320.3 129 307.3 122 108.6 122 107.5 122.7 107.1 123.3 107 123.9 107.3 124.4 108 125 127 123 118.3 129Z"],
  ["#169245", "M330.4 135 318.6 128 119.8 128 114 132 111 135Z"],
  ["#159444", "M340.3 141 328.7 134 112 134 105 141Z"],
  ["#199a43", "M350.2 147 338.6 140 106 140 99 147Z"],
  ["#1c9f43", "M360.4 153 348.5 146 100 146 99 147 94 147 86 153Z"],
  ["#1fa542", "M369 158 358.6 152 87.3 152 82 156 79.9 159 374 159Z"],
  ["#2baf45", "M406.1 165 386.5 162.2 376 161 374 159 369 158 80.6 158 75.6 165Z"],
  ["#41be4b", "M438.1 171 417.3 166.9 399.5 164 76.3 164 71.2 171Z"],
  ["#55cd51", "M457.9 176 452.7 174.3 449.9 173.6 433.5 170 72 170 66.3 177 460.3 177Z"],
  ["#3fc24b", "M470 183 466.8 180.5 462.6 178.1 457.9 176 67.1 176 63 181 62.2 183Z"],
  ["#28b745", "M475.3 189 472 184.8 468.8 182 62.6 182 61 186 63 187 62.9 189Z"],
  ["#18ad41", "M479.8 195 474.6 188 62.9 188 62.6 195Z"],
  ["#16a841", "M479 194 62.6 194 62.3 201 484.2 201Z"],
  ["#14a340", "M485 202 483.5 200 62.3 200 62 206 60.6 207 486.4 207Z"],
  ["#139e40", "M486.1 206 62 206 52.9 212.7 52.9 213 488 213Z"],
  ["#119940", "M487 218 488 213 487.7 212 53.9 212 52.9 212.7 53.1 219 487.4 219Z"],
  ["#0f9440", "M53.2 225 488.5 225 487.9 221 487 218 53 218Z"],
  ["#0e8f3f", "M53.5 231 488.3 231 488.6 225.9 488.4 224 53.2 224Z"],
  ["#0c8a3f", "M53.9 237 487.2 237 488 233.3 488.4 230 53.5 230Z"],
  ["#0a853f", "M54 239 54.8 241 56 243 485.4 243 487.5 236 53.8 236Z"],
  ["#09803f", "M55.4 242 57.7 245.2 61.8 249 486.4 249 485 244 485.7 242Z"],
  ["#077b3e", "M60.6 248 65.5 251.7 69 254 76 255 162.1 255 193 253 304.3 255 489.4 255 487 251 486.1 248Z"],
  ["#05763e", "M76 255 77.6 260.5 177.6 254 69 254ZM360 256 485.9 258.9 490 258 490 256 488.8 254 248.7 254Z"],
  ["None", "M77.6 260.5 84.9 260 77.4 260Z"],
  ["#112334", "M155 117 159 117 157.2 113.9 156 114 139 84 138 84 154 114 153.4 114.1Z"],
  ["#112134", "M117.5 124 127 123 125.6 124 126 124 102 144 99 147 98.4 147 90 154 116 156 151 126 292 130 297 131.2 303.3 133.5 315.5 139.2 330.8 147.7 342.7 154.7 356 163 369 162 318 130 314.9 128.2 308.5 125 302.2 122.4 299 121.2 292.5 119.4 286.1 118.1 282.8 117.6 276.3 117.1 241.6 116.2 212.6 115.9 185.9 116.3 161.7 117.3 139.7 118.9 120.2 121.2 107.1 123.3 107 123.9 107.1 124Z"],
  ["#a2e779", "M124.7 119.4 135 118.3 145.7 117.3 168.1 115.8 191.9 114.8 204.3 114.5 230.3 114.3 257.7 114.6 275.9 115.1 279.7 115.3 287.1 116.1 290.7 116.8 297.5 118.5 300.7 119.5 303.9 120.7 307 122.1 310 123.5 312.9 125.1 315.7 126.9 318.5 128.9 370.5 160.9 371.5 159.1 370 158.2 369 158 357.7 151.4 323.7 131 317.2 127.2 311.1 123.9 305.4 121.1 299.9 118.7 294.3 116.8 288.6 115.2 282.6 114.1 276.1 113.4 269 113 257.8 112.6 243.9 112.4 217.1 112.3 204.3 112.5 179.7 113.3 156.5 114.5 141.4 115.7 127.9 117.6 120.8 118.7 115.2 119.9 110.3 121.3Z"],
  ["#24434c", "M98 148L124 126 146 124 117 149Z"],
  ["#1c3149", "M124 159L126 153 148 128Q152 123 161 123L266 122Q289 122 306 132L355 164 331 166Z"],
  ["#0c1828", "M331 167 355.1 165 355.5 164.8 355.9 164.5 356 164 355.9 163.5 355.5 163.2 306.5 131.2 301.5 128.5 296.1 126.2 290.6 124.3 287.7 123.5 281.9 122.3 278.8 121.8 275.7 121.5 269.3 121.1 266 121 161 122 157.3 122.2 154.9 122.7 152.9 123.3 151 124.2 149.4 125.3 147.9 126.6 125.2 152.3 123.1 158.7 123 159.1 123.2 159.6 123.5 159.9 124 160ZM126.9 153.5 149.3 128 151.2 126.4 152.8 125.5 154.5 124.9 156.5 124.4 158.6 124.1 161 124 269.2 123.1 275.5 123.5 278.5 123.8 284.4 124.8 287.3 125.5 292.8 127.1 295.4 128 300.6 130.2 305.5 132.9 352 163.2 331 165 125.4 158Z"],
  ["#172238", "M126 157L148 130 150 158ZM212 123H240L247 162H218Z"],
  ["#668291", "M159 157L178 134H193L177 158ZM264 160L284 132 296 135 276 161Z", 0.43],
  ["#91d587", "M333 165.5 120 158.5 120 159.5 333 166.5Z"],
  ["#a3e672", "M79 171Q147 168 160 178L182 194Q186 186 203 188L365 195Q421 174 468 203Q452 183 422 181L327 176 115 170Z", 0.5],
  ["#cdf5ac", "M93.9 171.8 105.1 172.1 119.8 172.8 124.2 173.2 132 174.1 138.8 175.3 141.8 176 142.2 174 135.9 172.7 132.3 172.1 124.4 171.2 115.3 170.5 99.7 169.9 87.9 169.8 75 170 75 172ZM397.3 180.3 414.1 181.7 421.4 182.5 428.1 183.5 434.1 184.5 439.4 185.7 444 186.9 447.8 188.2 451 189.7 453.5 191.1 455.3 192.8 456.7 191.2 454.6 189.5 452 187.9 448.5 186.4 444.5 185 439.8 183.7 434.4 182.6 428.4 181.5 421.7 180.6 414.3 179.7 406.2 179 388 177.8 367 177 367 179 377.8 179.3Z"],
  ["#108643", "M160 253 161 221 148 202 140.8 198.5 133.8 195.7 127 193.6 120.3 192.2 113.9 191.5 107.6 191.5 101.5 192.2 95.6 193.7 89.9 195.8 84.3 198.6 79 202.2 73.8 206.4 68.8 211.4 64 217 64 250.7 67.4 253ZM468 255 468 226 450 203 442.9 199.2 436 196.2 429.2 194 422.6 192.5 416.1 191.7 409.7 191.7 403.5 192.5 397.4 194 391.5 196.3 385.7 199.3 380.1 203.1 374.6 207.7 369.2 212.9 364 219 364 255Z"],
  ["#115335", "M120.7 159 119.6 162.2 118.7 165.2 118 168.3 117.4 171.4 117.1 174.4 117 177.5 117.1 180.5 117.4 183.5 117.8 186.4 118.5 189.4 119.4 192.3 120.4 195.2 121.6 194.8 120.5 191.9 119.7 189.1 119.1 186.2 118.6 183.3 118.3 180.4 118.3 177.5 118.4 174.5 118.7 171.6 119.2 168.6 119.9 165.6 120.8 162.5 121.8 159.5 123.1 156.4 124.6 153.3 123.4 152.7 122 155.9ZM235.9 179.7 237.1 190 237.5 195.5 238.1 207.3 238.2 213.6 238.2 227 238 234.1 237.4 249 238.6 249 239.3 234.1 239.5 227 239.5 213.6 239.1 201.2 238.3 189.9 237.8 184.5 236.4 174.7 235.6 170.1 224.6 120.9 223.4 121.1 234.3 170.4ZM362.2 177.4 363.4 182.3 364.2 187.8 364.6 194 364.6 200.9 364.3 208.4 363.5 216.6 362.3 225.4 360.7 234.9 358.8 245.1 356.4 255.9 357.6 256.1 360 245.3 362 235.1 363.5 225.6 364.7 216.7 365.5 208.5 365.9 200.9 365.9 194 365.5 187.7 364.6 182.1 363.4 177.1 361.8 172.7 359.7 168.9 357.3 165.9 354.4 163.5 353.6 164.5 356.4 166.8 358.7 169.7 360.6 173.2Z"],
  ["#1c2a39", "M164 255L197 245 335 248 360 254 367 264H161Z"],
  ["#455166", "M174 255L196 249 336 252 352 256Z"],
  ["#1d2735", "M469 245 467.6 233 463.7 221.6 457.2 211.3 448.7 202.8 438.4 196.3 427 192.4 415 191 403 192.4 391.6 196.3 381.3 202.8 372.8 211.3 366.3 221.6 362.4 233 361 245 361 264 452.9 264 454 261 467 263 469 262.6ZM160.8 267 162 265 169 265 169 245 168.2 232.9 164.7 221.3 158.8 210.8 150.6 201.8 140.7 194.9 129.5 190.4 117.5 188.5 105.4 189.3 93.8 192.8 83.3 198.7 74.3 206.9 67.4 216.8 62.9 228 61 240 61 248.3 63.9 250.6 69 254 76 255 77.2 259.4 78.7 263.4 80.3 267Z"],
  ["#0d1523", "M464 248 462.8 237.1 459.1 226.7 453.3 217.4 445.6 209.7 436.3 203.9 425.9 200.2 415 199 404.1 200.2 393.7 203.9 384.4 209.7 376.7 217.4 370.9 226.7 367.2 237.1 366 248 366 264 452.9 264 454 261 464 262.5ZM159 270 162 265 164 265 164 248 162.8 237.1 159.1 226.7 153.3 217.4 145.6 209.7 136.3 203.9 125.9 200.2 115 199 104.1 200.2 93.7 203.9 84.4 209.7 76.7 217.4 70.9 226.7 67.2 237.1 66 248 66 252.1 69 254 76 255 77.2 259.4 78.7 263.4 80.4 267.2 82 270Z"],
  ["#75ce6d", "M376.5 207.8 381 203.7 385.9 200.2 391.2 197.4 397 195.2 403.2 193.7 409.8 192.9 416.9 192.7 424.5 193.2 432.5 194.4 440.9 196.2 449.8 198.7 450.2 197.3 441.3 194.8 432.8 192.9 424.7 191.7 417 191.2 409.8 191.4 402.9 192.2 396.5 193.8 390.6 196 385.1 198.9 380 202.6 375.4 206.8 371.3 211.8 367.6 217.4 364.3 223.7 365.7 224.3 368.9 218.1 372.5 212.7ZM165.2 224.6 163.4 219.6 161.1 215 158.5 210.8 155.4 207 152 203.7 148.2 200.8 143.9 198.3 139.3 196.2 134.3 194.6 128.9 193.4 123.1 192.6 117 192.3 117 193.7 123 194.1 128.7 194.9 133.9 196 138.8 197.6 143.2 199.6 147.3 202 151 204.8 154.3 208 157.3 211.7 159.8 215.7 162 220.2 163.8 225.1 165.2 230.4 166.3 236.1 167.7 235.9 166.7 230.1Z"],
  ["#151d2b", "M73 187 86 165 104 147 94 147 90 150 77 163 72 170 63 181 61 186 63 187 63 187.8Z"],
  ["#152234", "M458 181Q476 187 482 201L467 198Z"],
  ["#122230", "M475 243 485.2 244.8 485 244 487.1 237.4 488 233.3 488.5 229.5 488.5 224.2 487.9 221 487 218 487.2 217 475 217Z"],
  ["#f3faff", "M483 225 483 233 485 233 485 224 484.9 223.5 484.5 223.1 484 223 478 223 477.5 223.1 477.1 223.5 477 224 477 241 479 241 479 225Z"],
  ["#364451", "M478.3 260.5 490 258 490 256 487 251 472 251 464 260Z"],
  ["#0b6335", "M241 182Q255 175 271 183L267 187H246Z"],
  ["#71cd6e", "M265.8 183.3 266.3 182.8 266.5 182 266.3 181.2 265.8 180.7 265 180.5 247 180.5 246.2 180.7 245.7 181.2 245.5 182 245.7 182.8 246.2 183.3 247 183.5 265 183.5Z"],
  ["#102130", "M316 167L326 158Q317 145 330 147Q344 149 345 160L361 164 359 169 334 166Z"],
  ["#bcc8ce", "M323 154Q326 143 341 155Z"],
  ["#ef3a32", "M63 183L69 175 76 175 71 183ZM75 169L93 150H99L81 169Z"],
  ["#fff5cf", "M462 184L476 191 481 198 470 195Z"],
  ["#121c2c", "M75 248a40 40 0 1 0 80 0a40 40 0 1 0 -80 0ZM375 248a40 40 0 1 0 80 0a40 40 0 1 0 -80 0Z"],
  ["#354153", "M84 248a31 31 0 1 0 62 0a31 31 0 1 0 -62 0ZM384 248a31 31 0 1 0 62 0a31 31 0 1 0 -62 0Z"],
  ["#bcc8ce", "M85 248a30 30 0 1 0 60 0a30 30 0 1 0 -60 0ZM385 248a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z"],
  ["#101825", "M87 248a28 28 0 1 0 56 0a28 28 0 1 0 -56 0ZM387 248a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z"],
  ["#bcc8ce", "M114 219 116 219 117 230 113 230ZM125.2 220.8 127 221.6 123.7 232.1 120 230.6ZM134.8 226.8 136.2 228.2 129.1 236.7 126.3 233.9ZM141.4 236 142.2 237.8 132.4 243 130.9 239.3ZM144 247 144 249 133 250 133 246ZM142.2 258.2 141.4 260 130.9 256.7 132.4 253ZM136.2 267.8 134.8 269.2 126.3 262.1 129.1 259.3ZM127 274.4 125.2 275.2 120 265.4 123.7 263.9ZM116 277 114 277 113 266 117 266ZM104.8 275.2 103 274.4 106.3 263.9 110 265.4ZM95.2 269.2 93.8 267.8 100.9 259.3 103.7 262.1ZM88.6 260 87.8 258.2 97.6 253 99.1 256.7ZM86 249 86 247 97 246 97 250ZM87.8 237.8 88.6 236 99.1 239.3 97.6 243ZM93.8 228.2 95.2 226.8 103.7 233.9 100.9 236.7ZM103 221.6 104.8 220.8 110 230.6 106.3 232.1ZM414 219 416 219 417 230 413 230ZM425.2 220.8 427 221.6 423.7 232.1 420 230.6ZM434.8 226.8 436.2 228.2 429.1 236.7 426.3 233.9ZM441.4 236 442.2 237.8 432.4 243 430.9 239.3ZM444 247 444 249 433 250 433 246ZM442.2 258.2 441.4 260 430.9 256.7 432.4 253ZM436.2 267.8 434.8 269.2 426.3 262.1 429.1 259.3ZM427 274.4 425.2 275.2 420 265.4 423.7 263.9ZM416 277 414 277 413 266 417 266ZM404.8 275.2 403 274.4 406.3 263.9 410 265.4ZM395.2 269.2 393.8 267.8 400.9 259.3 403.7 262.1ZM388.6 260 387.8 258.2 397.6 253 399.1 256.7ZM386 249 386 247 397 246 397 250ZM387.8 237.8 388.6 236 399.1 239.3 397.6 243ZM393.8 228.2 395.2 226.8 403.7 233.9 400.9 236.7ZM403 221.6 404.8 220.8 410 230.6 406.3 232.1Z"],
  ["#404e5b", "M95.5 248a19.5 19.5 0 1 0 39 0a19.5 19.5 0 1 0 -39 0ZM395.5 248a19.5 19.5 0 1 0 39 0a19.5 19.5 0 1 0 -39 0Z"],
  ["#bcc8ce", "M96.5 248a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0ZM396.5 248a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0Z"],
  ["#172333", "M104 248a11 11 0 1 0 22 0a11 11 0 1 0 -22 0ZM404 248a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z"],
  ["#a2afb7", "M107 248a8 8 0 1 0 16 0a8 8 0 1 0 -16 0ZM407 248a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z"],
  ["#132030", "M110 248a5 5 0 1 0 10 0a5 5 0 1 0 -10 0ZM410 248a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z"],
  ["#ffffff", "M115 244l2 4-2 4-2-4ZM115 245.8l-1.1 2.2 1.1 2.2 1.1-2.2ZM415 244l2 4-2 4-2-4ZM415 245.8l-1.1 2.2 1.1 2.2 1.1-2.2Z"],
];
const srDim = (hex) => `#${[1, 3, 5].map((i) => Math.round(Number.parseInt(hex.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, "0")).join("")}`;
// The car, its rear bumper at `x`, `w` wide, its wheels on `y`.
const srCityCar = (x, y, w, { night } = {}) => {
  const k = w / 437;
  const colour = (fill) => (night ? srDim(fill) : fill);
  const parts = SR_CITY_CAR.map(([fill, d, opacity]) => `<path d="${d}" fill="${colour(fill)}"${opacity ? ` opacity="${opacity}"` : ""}/>`);
  return `<g transform="translate(${(x - 53 * k).toFixed(2)} ${(y - 288 * k).toFixed(2)}) scale(${k.toFixed(4)} ${k.toFixed(4)})">${parts.join("")}</g>`;
};

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: the utility room, 230 × 80 (x 200 to 430), drawn from the banner's right edge and fading
// in after the text. Through the window, the panels in the sun (the moon once it has set, `moon`); on the wall, the router
// with the power it routes or the surplus (`power`); then what it feeds: a water heater whose hot water rises with its
// progress (`level`), or an electric car on its charger (`ev`, its progress on the screen; `own`: a car of the
// catalogue). The surplus runs from the
// panels to the device while it routes (`flowing`). The picture's night (`night`: the dark theme) darkens the room. No
// ids, so that two cards on a page never share one.
const srScene = ({ night, moon, flowing, level, power, ev, own, animate }) => {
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
      <rect x="400" y="14" width="24" height="34" fill="${k("#eaeff3", "#95a0af")}" rx="5" stroke="#9fb0bf"/><rect x="404" y="19" width="16" height="9" fill="#1b2430" rx="1.5"/><text x="412" y="26" text-anchor="middle" font-size="6.5" font-weight="700" fill="#7ff0a8" font-family="Roboto, Arial, sans-serif">${share}</text><circle cx="412" cy="38" r="5.5" fill="${flowing ? "#2fae54" : "#9aa7b4"}"/><g transform="translate(412 38) scale(0.6)"><path d="M1.5 -7l-6 8h4l-1.5 6l6.5 -8.5h-4.2Z" fill="#fff"/></g><path d="M412 48Q426 66 414 70T398 66" stroke="#24303d" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="353" cy="80.5" rx="49" ry="2.2" fill="#000" opacity=".28"/>${srCarImage({ ...own, night }, 352, 80.5, 106) ?? srCityCar(303, 80.5, 98, { night })}`;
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
    const scene = srScene({ night, moon: m.moon, flowing, level: ev ? lead.progress?.share : m.level, power, ev, own: { ...srCarOf(c), redraw: this._redraw }, animate: this._animate() });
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
    for (const b of root.querySelectorAll(".bi[data-id], .dv[data-id]") || []) rcOn(b, "click", () => rcMoreInfo(this, b.dataset.id));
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

// The car on the charger: one of the catalogue instead of the drawn one.
const srEditorCars = (c) => [{ value: srCarOf(c), write: (value) => srWithCar(c, value) }];

const SolarRouterCardEditor = rcEditor({
  card: SolarRouterCard,
  cars: srEditorCars,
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
    for (const el of root.querySelectorAll(".r[data-id]")) rcOn(el, "click", () => rcMoreInfo(this, el.dataset.id));
    this._fitPill();
  }
}

const SolarRouterMiniCardEditor = rcEditor({
  card: SolarRouterMiniCard,
  cars: srEditorCars,
  helpers: SR_HELPERS,
  schema: srSchema(["show_title", "show_subtitle", "illustration", "animations", "zoom"]),
});

rcRegister(
  SolarRouterMiniCard,
  SolarRouterMiniCardEditor,
  "Solar Router Mini Card",
  "The solar router on two lines: the share of the surplus routed, the surplus and the devices on it, with a zoom to the full card",
);
