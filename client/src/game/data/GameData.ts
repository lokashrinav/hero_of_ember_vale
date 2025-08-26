export const SPIRITS_DATA = [
  {
    name: 'Ember Wisp',
    description: 'A flame spirit that burns with passion',
    type: 'fire',
    hp: 25,
    attack: 12,
    defense: 8,
    skill: 'Fire Blast',
    x: 600,
    y: 200
  },
  {
    name: 'Frost Sprite',
    description: 'An ice spirit with a cool demeanor',
    type: 'ice',
    hp: 30,
    attack: 10,
    defense: 12,
    skill: 'Ice Shard',
    x: 300,
    y: 150
  },
  {
    name: 'Storm Bird',
    description: 'A lightning spirit that soars through storms',
    type: 'electric',
    hp: 22,
    attack: 14,
    defense: 6,
    skill: 'Thunder Bolt',
    x: 800,
    y: 300
  },
  {
    name: 'Stone Guardian',
    description: 'An earth spirit as solid as bedrock',
    type: 'earth',
    hp: 35,
    attack: 8,
    defense: 15,
    skill: 'Rock Slide',
    x: 400,
    y: 400
  },
  {
    name: 'Aqua Nymph',
    description: 'A water spirit that flows like a river',
    type: 'water',
    hp: 28,
    attack: 11,
    defense: 10,
    skill: 'Water Wave',
    x: 700,
    y: 500
  },
  {
    name: 'Wind Dancer',
    description: 'An air spirit that rides the breeze',
    type: 'air',
    hp: 20,
    attack: 13,
    defense: 7,
    skill: 'Gust Strike',
    x: 200,
    y: 250
  },
  {
    name: 'Life Bloom',
    description: 'A nature spirit that brings healing',
    type: 'nature',
    hp: 26,
    attack: 9,
    defense: 11,
    skill: 'Healing Song',
    x: 500,
    y: 350
  },
  {
    name: 'Shadow Wraith',
    description: 'A dark spirit that lurks in shadows',
    type: 'dark',
    hp: 24,
    attack: 15,
    defense: 5,
    skill: 'Shadow Strike',
    x: 350,
    y: 450
  },
  {
    name: 'Light Seraph',
    description: 'A holy spirit that radiates divine light',
    type: 'light',
    hp: 32,
    attack: 12,
    defense: 13,
    skill: 'Divine Ray',
    x: 650,
    y: 400
  }
];

export const ENEMIES_DATA = [
  { type: 'goblin', x: 250, y: 300 },
  { type: 'orc', x: 750, y: 250 },
  { type: 'skeleton', x: 550, y: 450 },
  { type: 'troll', x: 150, y: 400 },
  { type: 'demon', x: 850, y: 350 }
];

export const TYPE_EFFECTIVENESS = {
  fire: { strong: ['ice', 'nature'], weak: ['water', 'earth'] },
  ice: { strong: ['air', 'nature'], weak: ['fire', 'earth'] },
  electric: { strong: ['water', 'air'], weak: ['earth', 'nature'] },
  water: { strong: ['fire', 'earth'], weak: ['electric', 'nature'] },
  earth: { strong: ['electric', 'fire'], weak: ['water', 'air'] },
  air: { strong: ['earth'], weak: ['electric', 'ice'] },
  nature: { strong: ['water', 'earth'], weak: ['fire', 'ice'] },
  dark: { strong: ['light'], weak: ['light'] },
  light: { strong: ['dark'], weak: ['dark'] }
};
