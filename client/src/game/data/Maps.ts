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
    displayName: "Outside Hero's Home",
    width: 20,
    height: 15,
    tileData: [
      [3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3],
      [3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3],
      [3,0,0,0,0,3,3,3,3,3,3,3,3,3,3,0,0,0,0,3],
      [3,0,0,0,0,3,4,4,4,4,4,4,4,4,3,0,0,0,0,3],
      [3,0,0,0,0,3,4,4,4,3,3,4,4,4,3,0,0,0,0,3],
      [3,0,0,0,0,3,4,4,4,4,4,4,4,4,3,0,0,0,0,3],
      [3,0,0,0,0,3,3,3,3,3,3,3,3,3,3,0,0,0,0,3],
      [3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3],
      [3,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,3],
      [3,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,3],
      [3,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,3],
      [3,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,3],
      [3,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,3],
      [3,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,3],
      [3,3,3,3,3,3,3,3,1,1,1,1,3,3,3,3,3,3,3,3]
    ],
    exits: [
      { to: 'forest', x: 10, y: 14, fromX: 15, fromY: 1 }
    ],
    npcs: [
      {
        x: 8,
        y: 8,
        dialog: [
          "MOTHER: Oh my dear boy... I can't believe this day has come.",
          "MOTHER: It seems like just yesterday you were playing with wooden swords in the yard.",
          "MOTHER: I know you're destined for great things, but please...",
          "MOTHER: Promise me you'll be careful out there.",
          "HERO: Don't worry, Mother. I will be careful.",
          "MOTHER: The world can be dangerous, but I believe in you.",
          "MOTHER: Here, take this lunch I packed. It's your favorite!",
          "HERO: Thank you, Mother. Your cooking will give me strength.",
          "MOTHER: Remember, no matter how far you go, this will always be your home.",
          "MOTHER: We'll be waiting for you to return... victorious and safe.",
          "*She hugs you tightly, trying not to cry*",
          "HERO: I promise I'll come back. I will save everyone of Ember Vale!"
        ]
      },
      {
        x: 12,
        y: 8,
        dialog: [
          "FATHER: Son... the time has come for you to fulfill your destiny.",
          "FATHER: I was an adventurer once, before I met your mother.",
          "FATHER: I never made it to face the Demon King, but you...",
          "FATHER: You have something special. I can see it in your eyes.",
          "HERO: Father, I won't let you down.",
          "FATHER: The same fire that burns in every true hero.",
          "FATHER: Your sword is sharp, your spirit is strong.",
          "FATHER: Remember what I taught you - courage isn't the absence of fear.",
          "FATHER: It's acting despite the fear. Be brave, my son.",
          "HERO: I will remember your teachings, Father.",
          "FATHER: Make us proud. Save Ember Vale. Save everyone.",
          "HERO: I will save everyone of Ember Vale! This I swear!",
          "FATHER: And when it's all over... come back home to us.",
          "*He places a firm hand on your shoulder and nods with pride*"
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
        // Create walls on edges, but leave gaps at exit points
        if (x === 0 || (x === 29 && y !== 12) || (y === 0 && x !== 15) || y === 24) return 3;
        // Create paths
        if ((x === 15 && (y < 5 || y > 19)) || (y === 12 && (x > 10 && x < 20))) return 1;
        // Clear area around north exit (x=15, y=0)
        if (x >= 14 && x <= 16 && y <= 1) return 0;
        // Clear area around east exit (x=29, y=12) and spawn point (x=28, y=12)
        if (x >= 27 && x <= 29 && y >= 11 && y <= 13) return 0;
        // Random trees, but not on paths or near exits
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
      { type: 'troll', x: 18, y: 18 }  // BOSS - drops relic shard
    ]
  },
  
  cave: {
    name: 'cave',
    displayName: 'Crystal Caverns',
    width: 25,
    height: 20,
    tileData: Array(20).fill(null).map((_, y) =>
      Array(25).fill(null).map((__, x) => {
        // Create walls on edges, but leave gaps at exit points
        if ((x === 0 && y !== 10) || (x === 24 && y !== 10) || y === 0 || y === 19) return 3;
        // Create paths
        if ((x === 12 && y > 5 && y < 15) || (y === 10 && x > 5)) return 1;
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
        // Create walls on edges, but leave gaps at exit points
        if ((x === 0 && y !== 8) || x === 29 || (y === 0 && x !== 15) || y === 24) return 3;
        // Create clear entrance path from west (cave entrance)
        if (y === 8 && x < 6) return 1;
        // Create main paths through the mountain
        if ((x === 15 && y > 5) || (y === 12 && x < 24)) return 1;
        // Clear area around west entrance
        if (x <= 2 && y >= 7 && y <= 9) return 1;
        // Random rocks in lower area
        if (y > 15 && Math.random() < 0.3) return 3;
        return 4;
      })
    ),
    exits: [
      { to: 'cave', x: 0, y: 8, fromX: 23, fromY: 10 },
      { to: 'castle', x: 15, y: 0, fromX: 15, fromY: 20 }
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
      { to: 'mountain', x: 15, y: 24, fromX: 15, fromY: 1 },
      { to: 'treasure_room', x: 2, y: 3, fromX: 10, fromY: 12 }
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