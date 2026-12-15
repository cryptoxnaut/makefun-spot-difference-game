// Scene catalogue for Lantern Twins: three hand-tuned twin pictures.
// Each difference has a hit circle in the shared 600x540 picture space,
// so a click on either panel can mark the same change.
export const PICTURE_W = 600;
export const PICTURE_H = 540;

export const SCENES = [
  {
    id: 'harbour',
    name: 'Lantern Harbour',
    icon: '🏮',
    tagline: 'Dusk over the ember docks',
    parSeconds: 150,
    hints: 3,
    differences: [
      { id: 'moon',    x: 514, y: 74,  r: 36, label: 'The moon lost a bite' },
      { id: 'lamp',    x: 76,  y: 148, r: 32, label: 'The lighthouse lamp went dark' },
      { id: 'window',  x: 238, y: 292, r: 26, label: 'One harbour window went dark' },
      { id: 'bulb',    x: 356, y: 196, r: 26, label: 'A string lantern changed colour' },
      { id: 'sail',    x: 176, y: 392, r: 38, label: 'The little sail turned red' },
      { id: 'pennant', x: 452, y: 352, r: 26, label: 'A mast pennant vanished' },
      { id: 'cat',     x: 118, y: 494, r: 32, label: 'The pier cat slipped away' },
      { id: 'sign',    x: 478, y: 478, r: 34, label: 'The fish price changed' },
    ],
  },
  {
    id: 'garden',
    name: 'Paper Tea Garden',
    icon: '🌸',
    tagline: 'Morning blossom and koi',
    parSeconds: 210,
    hints: 3,
    differences: [
      { id: 'sun',      x: 84,  y: 76,  r: 36, label: 'The sun lost its rays' },
      { id: 'blossom',  x: 470, y: 130, r: 38, label: 'A blossom cluster turned white' },
      { id: 'curtain',  x: 250, y: 252, r: 28, label: 'The tea-house curtain changed' },
      { id: 'lantern',  x: 336, y: 302, r: 26, label: 'A hanging lantern changed colour' },
      { id: 'umbrella', x: 148, y: 360, r: 38, label: 'The garden umbrella turned teal' },
      { id: 'koi',      x: 420, y: 464, r: 32, label: 'One koi swam away' },
      { id: 'butterfly',x: 362, y: 176, r: 26, label: 'A butterfly fluttered off' },
      { id: 'stoneLamp',x: 92,  y: 418, r: 30, label: 'The stone lantern went out' },
      { id: 'tulip',    x: 540, y: 392, r: 28, label: 'One tulip changed colour' },
      { id: 'teaSign',  x: 522, y: 298, r: 32, label: 'The tea sign changed its number' },
    ],
  },
  {
    id: 'observatory',
    name: 'Moon Observatory',
    icon: '🔭',
    tagline: 'Aurora over the star hill',
    parSeconds: 300,
    hints: 4,
    differences: [
      { id: 'planet',   x: 96,  y: 92,  r: 38, label: 'The ringed planet lost its ring' },
      { id: 'comet',    x: 436, y: 68,  r: 36, label: 'The comet streaked away' },
      { id: 'star',     x: 300, y: 108, r: 28, label: 'A constellation star faded' },
      { id: 'domeSlit', x: 212, y: 252, r: 34, label: 'The dome slit closed' },
      { id: 'scope',    x: 392, y: 302, r: 38, label: 'The telescope turned gold' },
      { id: 'cabinWin', x: 122, y: 382, r: 28, label: 'The cabin window went dark' },
      { id: 'pine',     x: 542, y: 362, r: 34, label: 'A young pine vanished' },
      { id: 'owl',      x: 502, y: 208, r: 30, label: 'The owl flew off its branch' },
      { id: 'openSign', x: 300, y: 454, r: 34, label: 'The open sign changed its hour' },
      { id: 'pathLamp', x: 188, y: 472, r: 28, label: 'A path lantern changed colour' },
      { id: 'snowman',  x: 454, y: 454, r: 34, label: 'The snowman swapped its scarf' },
      { id: 'domeFlag', x: 212, y: 194, r: 26, label: 'The dome flag vanished' },
    ],
  },
];

export function sceneByIndex(index) {
  return SCENES[Math.max(0, Math.min(SCENES.length - 1, index))];
}

export function totalDifferences() {
  return SCENES.reduce((sum, scene) => sum + scene.differences.length, 0);
}
