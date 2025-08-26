export interface MapZone {
  name: string;
  displayName: string;
  width: number;
  height: number;
  tileData: number[][];
  exits: { to: string; x: number; y: number; fromX?: number; fromY?: number }[];
  npcs?: { x: number; y: number; dialog: string[] }[];
  spirits?: { id: number; x: number; y: number }[];
  enemies?: { type: string; x: number; y: number }[];
  boss?: { type: string; x: number; y: number };
}

// Tile indices:
// 0 = grass, 1 = path, 2 = water, 3 = tree/wall, 4 = dirt, 5 = cave floor, 6 = lava, 7 = castle floor

export const GAME_MAPS: { [key: string]: MapZone } = {
  town: {
    name: 'town',
    displayName: 'Ember Vale Town',
    width: 30,
    height: 20,
    tileData: [
      [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
      [3,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,3],
      [3,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,3],
      [3,3,3,3,3,3,3,3,3,3,3,1,1,1,1,1,1,1,3,3,3,3,3,3,3,3,3,3,3,3]
    ],
    exits: [
      { to: 'forest', x: 15, y: 19, fromX: 15, fromY: 1 }
    ],
    npcs: [
      {
        x: 10,
        y: 5,
        dialog: [
          "Welcome to Ember Vale, young hero!",
          "The Demon King has awakened in the north...",
          "You must collect elemental spirits to stand a chance!",
          "Start by exploring the forest to the south."
        ]
      },
      {
        x: 20,
        y: 10,
        dialog: [
          "I've heard spirits can be found throughout the land.",
          "Each area has different types of spirits.",
          "Be careful - they won't join you willingly!"
        ]
      }
    ]
  },
  
  forest: {
    name: 'forest',
    displayName: 'Whispering Woods',
    width: 30,
    height: 25,
    tileData: Array(25).fill(null).map((_, y) =>
      Array(30).fill(null).map((__, x) => {
        if (x === 0 || x === 29 || y === 0 || y === 24) return 3;
        if ((x === 15 && (y < 5 || y > 19)) || (y === 12 && (x > 10 && x < 20))) return 1;
        if (Math.random() < 0.2) return 3;
        return 0;
      })
    ),
    exits: [
      { to: 'town', x: 15, y: 0, fromX: 15, fromY: 18 },
      { to: 'cave', x: 29, y: 12, fromX: 1, fromY: 10 }
    ],
    spirits: [
      { id: 6, x: 8, y: 8 },   // Nature spirit
      { id: 1, x: 20, y: 15 }  // Ice spirit
    ],
    enemies: [
      { type: 'goblin', x: 10, y: 10 },
      { type: 'goblin', x: 18, y: 18 }
    ]
  },
  
  cave: {
    name: 'cave',
    displayName: 'Crystal Caverns',
    width: 25,
    height: 20,
    tileData: Array(20).fill(null).map((_, y) =>
      Array(25).fill(null).map((__, x) => {
        if (x === 0 || x === 24 || y === 0 || y === 19) return 3;
        if ((x === 12 && y > 5 && y < 15) || (y === 10 && x > 5 && x < 20)) return 1;
        return 5;
      })
    ),
    exits: [
      { to: 'forest', x: 0, y: 10, fromX: 28, fromY: 12 },
      { to: 'mountain', x: 24, y: 10, fromX: 1, fromY: 8 }
    ],
    spirits: [
      { id: 3, x: 12, y: 5 },   // Earth spirit
      { id: 7, x: 8, y: 15 }    // Dark spirit
    ],
    enemies: [
      { type: 'skeleton', x: 6, y: 8 },
      { type: 'orc', x: 18, y: 12 }
    ]
  },
  
  mountain: {
    name: 'mountain',
    displayName: 'Thunder Peak',
    width: 30,
    height: 25,
    tileData: Array(25).fill(null).map((_, y) =>
      Array(30).fill(null).map((__, x) => {
        if (x === 0 || x === 29 || y === 0 || y === 24) return 3;
        if ((x === 15 && y > 5) || (y === 12 && x < 24)) return 1;
        if (y > 15 && Math.random() < 0.3) return 3;
        return 4;
      })
    ),
    exits: [
      { to: 'cave', x: 0, y: 8, fromX: 23, fromY: 10 },
      { to: 'castle', x: 15, y: 0, fromX: 15, fromY: 23 }
    ],
    spirits: [
      { id: 2, x: 10, y: 10 },  // Electric spirit
      { id: 5, x: 20, y: 8 },   // Air spirit
      { id: 0, x: 15, y: 18 }   // Fire spirit
    ],
    enemies: [
      { type: 'troll', x: 8, y: 15 },
      { type: 'orc', x: 22, y: 10 },
      { type: 'troll', x: 15, y: 5 }
    ]
  },
  
  castle: {
    name: 'castle',
    displayName: "Demon King's Castle",
    width: 30,
    height: 25,
    tileData: Array(25).fill(null).map((_, y) =>
      Array(30).fill(null).map((__, x) => {
        if (x === 0 || x === 29 || y === 0 || y === 24) return 3;
        if (x === 15 && y > 20) return 1;
        if (y === 12 && (x > 5 && x < 25)) return 1;
        if (y < 5 && x > 10 && x < 20) return 6; // Lava moat
        return 7;
      })
    ),
    exits: [
      { to: 'mountain', x: 15, y: 24, fromX: 15, fromY: 1 }
    ],
    spirits: [
      { id: 8, x: 5, y: 12 },   // Light spirit
      { id: 4, x: 25, y: 12 }   // Water spirit
    ],
    enemies: [
      { type: 'demon', x: 10, y: 8 },
      { type: 'demon', x: 20, y: 8 }
    ],
    boss: {
      type: 'demon_king',
      x: 15,
      y: 3
    }
  }
};