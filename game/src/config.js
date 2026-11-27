// Turkey Trot — shared tuning numbers, stage list and autumn palette.
// Every file reads its numbers from here, so tuning the game means editing
// this one file and nothing else.

// Logical playfield: the canvas stretches to the window, but the game reasons
// in a fixed 1280 x 720 space and scales the drawing to fit.
export const VIEW = { width: 1280, height: 720 };

// The turkey runs at this x; the world scrolls left past it.
export const TURKEY_X = 230;
// Ground line (top of the dirt) in logical pixels.
export const GROUND_Y = 612;

export const PLAYER = {
  width: 74,
  height: 62,
  // Jump strength and gravity, in logical pixels per second.
  // The jump is short and snappy on purpose: the turkey lands quickly,
  // so it can jump again for the next obstacle instead of sailing onto it.
  jumpVelocity: 1200,
  gravity: 4200,
  // How long a duck lasts, and how low the turkey crouches.
  duckHeight: 36,
  // Brief mercy after a stumble, in seconds.
  mercySeconds: 1.2,
};

export const RUN = {
  // Base scroll speed, pixels per second; it grows with distance.
  baseSpeed: 340,
  maxSpeed: 720,
  // One metre of distance per 12 scrolled pixels.
  pixelsPerMetre: 12,
  // Reach the forest gate and the turkey is free.
  escapeMetres: 1000,
  // How far back the farmer starts, in pixels behind the turkey.
  farmerGapStart: 150,
  // A stumble drags the farmer this many pixels closer. Three quick
  // stumbles close the gap (150 to 46), matching the turkey's 3 lives;
  // clean running lets the gap drift back open again.
  farmerLunge: 60,
  // The farmer catches the turkey when the gap closes to this.
  farmerCatchGap: 46,
  // The farmer slowly falls behind again while the turkey runs clean.
  farmerDriftBack: 14,
  lives: 3,
};

// Stages: the farmyard, the barn, the kitchen, then the forest gate.
// Each stage has its own palette, its own scenery words and its own speed.
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    to: 300,
    speedBonus: 0,
    spawnEvery: [0.95, 1.5],
    skyTop: '#ffd9a0',
    skyBottom: '#ff9e5e',
    hills: '#c97b2e',
    ground: '#8a5a2b',
    dirt: '#6e451f',
    label: 'Farmyard',
  },
  {
    name: 'BARN',
    from: 300,
    to: 600,
    speedBonus: 60,
    spawnEvery: [0.8, 1.3],
    skyTop: '#f7b267',
    skyBottom: '#e07a4f',
    hills: '#a35d22',
    ground: '#7a4a22',
    dirt: '#5d3717',
    label: 'Barn',
  },
  {
    name: 'KITCHEN',
    from: 600,
    to: 900,
    speedBonus: 130,
    spawnEvery: [0.65, 1.1],
    skyTop: '#e88a5a',
    skyBottom: '#b4503c',
    hills: '#7e3b26',
    ground: '#5f2f1d',
    dirt: '#47220f',
    label: 'Kitchen',
  },
  {
    name: 'FOREST GATE',
    from: 900,
    to: 1000,
    speedBonus: 180,
    spawnEvery: [0.6, 1.0],
    skyTop: '#f2c14e',
    skyBottom: '#d97b29',
    hills: '#4e7a2e',
    ground: '#5c4526',
    dirt: '#453318',
    label: 'Forest Gate',
  },
];

export const SCORES = {
  corn: 10,
  pie: 25,
  feather: 50,
  metre: 1,
  escapeBonus: 500,
};

export const PALETTE = {
  turkeyBody: '#8d5a2b',
  turkeyDark: '#6e451f',
  turkeyFeather: '#b5763a',
  turkeyRed: '#c0392b',
  turkeyBeak: '#e67e22',
  farmerHat: '#d9c27a',
  farmerShirt: '#3e6b8e',
  farmerSkin: '#f0c08a',
  farmerPants: '#5b4636',
  ovenBody: '#2b2b30',
  ovenFire: '#ff7b00',
  ovenFlame: '#ffd23f',
  knifeBlade: '#dfe6ea',
  knifeHandle: '#5b2d1e',
  hay: '#e0aa3e',
  fence: '#7a5230',
  corn: '#f7d154',
  pie: '#c96f2e',
  featherGold: '#f7c948',
  hudPanel: 'rgba(40, 20, 8, 0.72)',
  hudText: '#fff3d6',
  titleBrown: '#5b2d12',
};
