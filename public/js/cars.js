// Side-view drawings of the ready-made Car Models. Front of the car is on the right.
const WHEEL_Y = 246;
const arch = (x, r) => `L ${x + r} 250 A ${r} ${r} 0 0 0 ${x - r} 250`;

const CARS = {
  sedan: {
    wheels: [212, 690], r: 47,
    body: `M 62 232 C 54 206 54 176 74 160 C 112 150 158 146 204 143 C 256 104 318 82 392 80 C 474 78 536 98 604 141 C 692 148 786 160 826 184 C 846 198 850 224 842 246 ${arch(690, 58)} ${arch(212, 58)} L 76 248 C 68 246 64 240 62 232 Z`,
    glass: ['M 232 143 C 276 112 326 97 384 95 L 390 144 Z', 'M 402 95 C 466 93 518 108 570 142 L 408 144 Z'],
    lines: 'M 396 84 L 402 150 L 398 236 M 232 146 C 226 178 240 206 262 226 M 586 144 C 600 176 604 206 600 236',
    crease: 'M 78 176 C 260 162 620 162 816 190',
    handles: [[328, 166], [520, 166]],
    head: 'M 838 194 C 812 184 784 178 758 178 C 772 194 808 202 842 206 Z',
    tail: 'M 62 172 C 82 166 104 166 122 170 C 110 182 84 186 58 186 Z',
    mirror: 'M 560 138 C 560 122 588 120 594 134 L 590 144 Z',
  },
  suv: {
    wheels: [208, 684], r: 58,
    body: `M 64 232 C 54 196 58 138 78 110 C 90 74 112 58 162 54 C 280 47 410 47 500 55 C 548 62 580 88 616 122 C 706 124 794 130 822 150 C 844 168 850 212 842 246 ${arch(684, 70)} ${arch(208, 70)} L 80 250 C 70 246 66 242 64 232 Z`,
    glass: ['M 106 122 C 110 92 126 76 172 72 L 236 69 L 238 124 Z', 'M 252 68 L 392 67 L 396 126 L 254 125 Z', 'M 408 67 C 444 67 472 68 494 72 C 530 80 556 100 582 127 L 412 127 Z'],
    lines: 'M 245 62 L 247 130 C 248 156 262 172 280 186 M 400 58 L 404 132 L 402 238 M 594 128 C 604 170 602 206 598 238',
    crease: 'M 70 156 C 260 146 620 146 832 162',
    handles: [[332, 150], [528, 150]],
    head: 'M 830 160 C 804 150 782 147 758 147 C 764 168 798 178 842 180 Z',
    tail: 'M 72 126 C 84 122 94 124 100 128 C 102 158 92 178 60 182 Z',
    mirror: 'M 570 124 C 570 104 600 104 606 120 L 602 132 Z',
  },
  coupe: {
    wheels: [206, 696], r: 50,
    body: `M 58 226 C 50 200 54 172 82 160 C 128 152 176 150 220 142 C 286 110 350 95 420 95 C 502 95 562 116 624 152 C 712 158 798 174 834 200 C 850 214 852 232 844 248 ${arch(696, 60)} ${arch(206, 60)} L 74 248 C 64 244 60 236 58 226 Z`,
    glass: ['M 262 142 C 304 120 346 110 392 108 L 396 150 L 300 150 Z', 'M 408 108 C 480 106 534 122 584 152 L 412 150 Z'],
    lines: 'M 402 100 L 404 156 C 396 186 396 212 402 236 M 598 154 C 616 184 616 212 608 238',
    crease: 'M 70 182 C 260 164 620 168 822 204',
    handles: [[428, 172]],
    head: 'M 838 206 C 806 192 780 188 750 188 C 766 204 806 212 846 216 Z',
    tail: 'M 60 176 C 84 170 118 170 142 174 C 122 182 86 188 56 188 Z',
    mirror: 'M 566 148 C 566 132 594 130 602 144 L 598 154 Z',
  },
};

const SHINE = { gloss: [0.62, 0.55], satin: [0.34, 0.24], matte: [0.13, 0.05], metallic: [0.5, 0.45], pearl: [0.55, 0.45], special: [0.55, 0.5] };
let serial = 0;

function wheel(x, r) {
  const spokes = Array.from({ length: 10 }, (_, i) =>
    `<path d="M -3 -8 L -5 ${-r * 0.66} L 5 ${-r * 0.66} L 3 -8 Z" transform="rotate(${i * 36})"/>`).join('');
  return `<g transform="translate(${x} ${WHEEL_Y})">
    <circle r="${r}" fill="#0b0b0c"/><circle r="${r * 0.74}" fill="#1b1c1e" stroke="#6f7378" stroke-width="3"/>
    <g fill="#a9adb2">${spokes}</g><circle r="9" fill="#c9ccd0"/><circle r="4" fill="#3a3c3f"/></g>`;
}

export const MODELS = Object.keys(CARS);

// `color` must be a #rrggbb value and `label` already escaped text.
export function carSvg({ model, color, finish = 'gloss', tint = false, label = '' }) {
  const car = CARS[model];
  const id = `car${++serial}`;
  const [top, edge] = SHINE[finish];
  const glass = car.glass.join(' ');
  return `<svg class="car" viewBox="30 40 840 275" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
  <defs>
    <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="${top}"/><stop offset=".34" stop-color="#fff" stop-opacity="${top * 0.22}"/>
      <stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/>
    </linearGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${tint ? '#1a1c1f' : '#a4b2bd'}"/><stop offset=".55" stop-color="${tint ? '#08090a' : '#5b6872'}"/>
      <stop offset="1" stop-color="${tint ? '#121315' : '#87959f'}"/>
    </linearGradient>
    <radialGradient id="${id}f"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}c"><path d="${car.body}"/></clipPath>
  </defs>
  <ellipse cx="450" cy="294" rx="410" ry="16" fill="url(#${id}f)"/>
  <path d="M ${car.wheels[0] - 66} 180 H ${car.wheels[1] + 66} V 256 H ${car.wheels[0] - 66} Z" fill="#070708"/>
  <path class="paint" d="${car.body}" fill="${color}"/>
  <path d="${car.body}" fill="url(#${id}s)"/>
  <g clip-path="url(#${id}c)">
    <path d="${car.crease}" fill="none" stroke="#fff" stroke-opacity="${edge}" stroke-width="3"/>
    <path d="${car.crease}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="8" transform="translate(0 6)"/>
    <path d="M 30 240 H 870" stroke="#000" stroke-opacity=".5" stroke-width="12"/>
  </g>
  <path d="${car.body}" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="1.5"/>
  <path d="${car.lines}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/>
  <path d="${glass}" fill="url(#${id}g)" stroke="#0a0a0b" stroke-width="5" stroke-linejoin="round"/>
  <path class="paint" d="${car.mirror}" fill="${color}" stroke="#000" stroke-opacity=".5" stroke-width="2"/>
  ${car.handles.map(([x, y]) => `<rect x="${x}" y="${y}" width="34" height="6" rx="3" fill="#000" fill-opacity=".45"/>`).join('')}
  <path d="${car.head}" fill="#eef3f6" stroke="#0a0a0b" stroke-width="2"/>
  <path d="${car.tail}" fill="#8f1d20" stroke="#0a0a0b" stroke-width="2"/>
  ${car.wheels.map((x) => wheel(x, car.r)).join('')}
</svg>`;
}
