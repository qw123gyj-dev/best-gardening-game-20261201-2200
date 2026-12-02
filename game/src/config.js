// VERDANT VALE — game data: every crop, season, zone, upgrade and boss.
// All names, numbers and art are original to this game.

// The four seasons of one year. Each season lasts SEASON_DAYS days.
export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', sky: '#bfe8a8', days: 8, blurb: 'Soft rain, quick sprouts.' },
  { id: 'summer', name: 'Summer', color: '#f2b705', sky: '#ffe9a8', days: 8, blurb: 'Long sun, thirsty soil.' },
  { id: 'autumn', name: 'Autumn', color: '#e07830', sky: '#f7c98f', days: 8, blurb: 'Fat harvests, falling leaves.' },
  { id: 'winter', name: 'Winter', color: '#7fb2e5', sky: '#d8e9f7', days: 8, blurb: 'Frost slows everything.' },
];
export const SEASON_DAYS = 8;
export const DAYS_PER_YEAR = 32;

// The three garden zones. Later zones cost coins to unlock and hold richer soil.
export const ZONES = [
  { id: 'meadow', name: 'Sunny Meadow', unlock: 0, soil: 1.0, tint: '#8a5a2b', note: 'Open field, gentle sun.' },
  { id: 'terrace', name: 'Herb Terrace', unlock: 150, soil: 1.25, tint: '#6b4a8a', note: 'Raised beds, rich loam.' },
  { id: 'orchard', name: 'Orchard Hollow', unlock: 400, soil: 1.6, tint: '#2b6b4a', note: 'Old orchard shade, deep soil.' },
];

// 18 crops. grow = days to ripe when watered. price = coins per harvest.
// best = season where it grows one day faster and sells for +50%.
// yield = units harvested per plot. water = moisture it drinks each day.
export const CROPS = [
  { id: 'radish', name: 'Radish', seed: 4, grow: 2, price: 9, yield: 3, water: 18, best: 'spring', color: '#e5484d', leaf: '#3f9e4d', shape: 'root' },
  { id: 'lettuce', name: 'Lettuce', seed: 5, grow: 2, price: 11, yield: 2, water: 20, best: 'spring', color: '#7ec850', leaf: '#5aa843', shape: 'leaf' },
  { id: 'pea', name: 'Snap Pea', seed: 6, grow: 3, price: 14, yield: 3, water: 18, best: 'spring', color: '#58b368', leaf: '#2f7d3a', shape: 'vine' },
  { id: 'strawberry', name: 'Strawberry', seed: 9, grow: 3, price: 18, yield: 4, water: 22, best: 'spring', color: '#ff5a7a', leaf: '#3f9e4d', shape: 'berry' },
  { id: 'carrot', name: 'Carrot', seed: 6, grow: 3, price: 13, yield: 3, water: 16, best: 'summer', color: '#f28c28', leaf: '#3f9e4d', shape: 'root' },
  { id: 'tomato', name: 'Tomato', seed: 10, grow: 4, price: 22, yield: 4, water: 26, best: 'summer', color: '#e23b2e', leaf: '#2f7d3a', shape: 'fruit' },
  { id: 'corn', name: 'Sweet Corn', seed: 12, grow: 4, price: 26, yield: 3, water: 24, best: 'summer', color: '#ffd23f', leaf: '#5aa843', shape: 'stalk' },
  { id: 'chili', name: 'Fire Chili', seed: 11, grow: 4, price: 24, yield: 3, water: 20, best: 'summer', color: '#d7263d', leaf: '#2f7d3a', shape: 'fruit' },
  { id: 'sunflower', name: 'Sunflower', seed: 8, grow: 4, price: 20, yield: 2, water: 22, best: 'summer', color: '#ffcf3f', leaf: '#3f9e4d', shape: 'flower' },
  { id: 'cucumber', name: 'Cucumber', seed: 9, grow: 3, price: 17, yield: 3, water: 28, best: 'summer', color: '#4caf50', leaf: '#2f7d3a', shape: 'vine' },
  { id: 'pumpkin', name: 'Pumpkin', seed: 14, grow: 5, price: 38, yield: 2, water: 26, best: 'autumn', color: '#f28c28', leaf: '#2f7d3a', shape: 'fruit' },
  { id: 'potato', name: 'Potato', seed: 7, grow: 4, price: 16, yield: 4, water: 16, best: 'autumn', color: '#c9a227', leaf: '#5aa843', shape: 'root' },
  { id: 'eggplant', name: 'Eggplant', seed: 12, grow: 4, price: 25, yield: 3, water: 24, best: 'autumn', color: '#7b2fbe', leaf: '#2f7d3a', shape: 'fruit' },
  { id: 'melon', name: 'Moon Melon', seed: 15, grow: 5, price: 42, yield: 2, water: 28, best: 'autumn', color: '#7dd069', leaf: '#2f7d3a', shape: 'fruit' },
  { id: 'onion', name: 'Onion', seed: 5, grow: 3, price: 12, yield: 3, water: 14, best: 'autumn', color: '#e8dcc8', leaf: '#5aa843', shape: 'root' },
  { id: 'garlic', name: 'Garlic', seed: 8, grow: 4, price: 21, yield: 2, water: 12, best: 'winter', color: '#f2ead8', leaf: '#5aa843', shape: 'root' },
  { id: 'lavender', name: 'Lavender', seed: 13, grow: 5, price: 34, yield: 2, water: 14, best: 'winter', color: '#9b7ede', leaf: '#5aa843', shape: 'flower' },
  { id: 'blueberry', name: 'Blueberry', seed: 16, grow: 5, price: 40, yield: 3, water: 22, best: 'autumn', color: '#4a6fd6', leaf: '#2f7d3a', shape: 'berry' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? CROPS[0];
}

// 12 upgrades and tools. Each is bought once; effects stack.
export const UPGRADES = [
  { id: 'can2', name: 'Copper Can', cost: 60, desc: '+40 water capacity' },
  { id: 'can3', name: 'Golden Can', cost: 220, desc: '+60 water, waters 2x' },
  { id: 'fertilizer', name: 'Compost Bin', cost: 80, desc: 'Crops grow 1 day faster' },
  { id: 'sprinkler', name: 'Sprinkler', cost: 180, desc: 'Rain-free days water all beds +15' },
  { id: 'scarecrow', name: 'Scarecrow', cost: 70, desc: 'Half as many pests' },
  { id: 'beehive', name: 'Bee Hive', cost: 120, desc: '+25% harvest value' },
  { id: 'greenhouse', name: 'Greenhouse', cost: 300, desc: 'Winter crops grow normally' },
  { id: 'pouch', name: 'Seed Pouch', cost: 50, desc: 'Seeds cost 2 coins less' },
  { id: 'barrow', name: 'Wheelbarrow', cost: 90, desc: 'Harvest +1 unit per plot' },
  { id: 'rainbarrel', name: 'Rain Barrel', cost: 100, desc: 'Rain refills can to full' },
  { id: 'gloves', name: 'Thorn Gloves', cost: 140, desc: 'Squash pests with one click' },
  { id: 'lantern', name: 'Firefly Lantern', cost: 160, desc: 'Boss hits deal double' },
];

// 6 kitchen recipes: turn harvest into bigger coin payouts.
export const RECIPES = [
  { id: 'salad', name: 'Garden Salad', needs: { lettuce: 2, tomato: 2, cucumber: 1 }, pay: 95 },
  { id: 'soup', name: 'Pumpkin Soup', needs: { pumpkin: 1, onion: 2, garlic: 1 }, pay: 120 },
  { id: 'pie', name: 'Berry Pie', needs: { strawberry: 3, blueberry: 2 }, pay: 130 },
  { id: 'salsa', name: 'Fire Salsa', needs: { tomato: 2, chili: 2, onion: 1 }, pay: 110 },
  { id: 'jam', name: 'Sun Jam', needs: { strawberry: 2, melon: 1, sunflower: 1 }, pay: 140 },
  { id: 'stew', name: 'Harvest Stew', needs: { potato: 2, carrot: 2, corn: 1 }, pay: 105 },
];

// 3 bosses, one per season from summer on. Each has 3 phases; at each
// phase break it spawns a pest wave and changes colour and speed.
export const BOSSES = [
  {
    id: 'aphid-king', name: 'APHID SWARM KING', season: 'spring', hp: 120,
    color: '#7a4a21', taunt: 'The aphids chew your spring sprouts!',
    phases: ['Crawling Horde', 'Winged Swarm', 'Royal Bite'],
  },
  {
    id: 'blight-behemoth', name: 'BLIGHT BEHEMOTH', season: 'summer', hp: 200,
    color: '#4a7a2a', taunt: 'Blight creeps across the summer beds!',
    phases: ['Spore Cloud', 'Root Rot', 'Blight Bloom'],
  },
  {
    id: 'locust-lord', name: 'LOCUST LORD', season: 'autumn', hp: 280,
    color: '#8a6d1f', taunt: 'Locusts darken the autumn sky!',
    phases: ['Dust Wings', 'Devouring Tide', 'Locust Crown'],
  },
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: '☀', water: 0 },
  { id: 'cloudy', name: 'Cloudy', icon: '☁', water: 5 },
  { id: 'rain', name: 'Rain', icon: '☂', water: 45 },
  { id: 'storm', name: 'Storm', icon: '⚡', water: 60 },
];

export const GOAL_COINS = 2000;
export const START_COINS = 80;
export const CAN_BASE = 100;
export const PLOTS_PER_ZONE = 6;
