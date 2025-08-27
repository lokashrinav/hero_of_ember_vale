import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Spirit } from '../entities/Spirit';
import { Enemy } from '../entities/Enemy';
import { GameManager } from '../GameManager';
import { DialogSystem } from '../systems/DialogSystem';
import { SPIRITS_DATA, ENEMIES_DATA } from '../data/GameData';
import { GAME_MAPS, MapZone } from '../data/Maps';
import { getWarmVillageMusic } from '../audio/WarmVillageMusic';
import { DemonKingMusic } from '../audio/DemonKingMusic';

export class OverworldScene extends Phaser.Scene {
  private player!: Player;
  private spirits!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private npcs!: Phaser.Physics.Arcade.Group;
  private boundaries!: Phaser.Physics.Arcade.StaticGroup;
  private tilemap!: Phaser.Tilemaps.Tilemap;
  private dialogSystem!: DialogSystem;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: any;
  private currentMap!: MapZone;
  private currentMapName!: string;
  private tileSprites!: Phaser.GameObjects.Group;
  private demonKing?: Phaser.Physics.Arcade.Sprite;
  private isDialogueActive = false;
  private hasShownInitialDialogue = false;

  constructor() {
    super({ key: 'OverworldScene' });
  }

  create(data?: { mapName?: string; fromExit?: { x: number; y: number }; showInstructions?: boolean; battleVictory?: boolean }) {
    GameManager.getInstance().changeState('overworld');

    // Load the current map
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    this.currentMapName = data?.mapName || saveData?.currentZone || 'town';
    this.currentMap = GAME_MAPS[this.currentMapName];
    
    if (!this.currentMap) {
      this.currentMapName = 'town';
      this.currentMap = GAME_MAPS.town;
    }

    // Set background color based on zone
    const bgColors: { [key: string]: string } = {
      town: '#87CEEB',      // Sky blue
      forest: '#228B22',    // Forest green
      cave: '#2F4F4F',      // Dark slate gray
      mountain: '#8B7355',  // Burlywood
      castle: '#1a0033'     // Dark purple
    };
    this.cameras.main.setBackgroundColor(bgColors[this.currentMapName] || '#228B22');
    
    // Create tile map
    this.createTileMap();
    
    this.tilemap = { 
      widthInPixels: this.currentMap.width * 32, 
      heightInPixels: this.currentMap.height * 32 
    } as any;

    // Create groups
    this.spirits = this.physics.add.group();
    this.enemies = this.physics.add.group();
    this.npcs = this.physics.add.group();

    // Create player
    const spawnX = data?.fromExit?.x || saveData?.playerX || this.currentMap.width * 16;
    const spawnY = data?.fromExit?.y || saveData?.playerY || this.currentMap.height * 16;
    this.player = new Player(this, spawnX, spawnY);

    // Create spirits in world
    this.spawnSpirits();
    
    // Create enemies
    this.spawnEnemies();

    // Create NPCs
    this.createNPCs();

    // Setup collisions
    this.setupCollisions();

    // Setup input
    this.cursors = this.input.keyboard?.createCursorKeys()!;
    this.wasd = this.input.keyboard?.addKeys('W,S,A,D')!;
    
    // Press TAB to open party management
    this.input.keyboard?.on('keydown-TAB', () => {
      this.scene.pause();
      this.scene.launch('PartyMenuScene');
    });
    
    // Cheat code: Press U 3 times to warp to treasure room with all spirits
    let uPressCount = 0;
    let lastUPressTime = 0;
    this.input.keyboard?.on('keydown-U', () => {
      const currentTime = Date.now();
      if (currentTime - lastUPressTime > 1000) {
        // Reset count if more than 1 second between presses
        uPressCount = 0;
      }
      lastUPressTime = currentTime;
      uPressCount++;
      
      if (uPressCount === 3) {
        // Activate cheat!
        const saveData = GameManager.getInstance().saveSystem.getSaveData();
        if (saveData) {
          // Set health to 4 and have lunch ready (but not boost yet)
          saveData.heroHealth = 4;
          saveData.hasLunchBoost = false;  // No boost yet - you need to be saved first!
          
          // Give all 9 spirits with higher stats
          saveData.capturedSpirits = [];
          saveData.party = [];
          const allSpirits = [
            { id: 'shadow_wraith', name: 'Shadow Wraith', type: 'dark', hp: 50, attack: 8, defense: 4, speed: 7 },
            { id: 'storm_bird', name: 'Storm Bird', type: 'air', hp: 45, attack: 9, defense: 3, speed: 10 },
            { id: 'frost_sprite', name: 'Frost Sprite', type: 'ice', hp: 40, attack: 7, defense: 5, speed: 6 },
            { id: 'fire_sprite', name: 'Fire Sprite', type: 'fire', hp: 35, attack: 6, defense: 3, speed: 7 },
            { id: 'water_wisp', name: 'Water Wisp', type: 'water', hp: 40, attack: 5, defense: 4, speed: 6 },
            { id: 'earth_golem', name: 'Earth Golem', type: 'earth', hp: 60, attack: 7, defense: 8, speed: 3 },
            { id: 'wind_dancer', name: 'Wind Dancer', type: 'air', hp: 35, attack: 6, defense: 3, speed: 9 },
            { id: 'lightning_hawk', name: 'Lightning Hawk', type: 'electric', hp: 40, attack: 8, defense: 4, speed: 8 },
            { id: 'ember_wisp', name: 'Ember Wisp', type: 'fire', hp: 30, attack: 5, defense: 2, speed: 6 }
          ];
          
          allSpirits.forEach((spiritInfo, index) => {
            const spirit = {
              id: spiritInfo.id,
              name: spiritInfo.name,
              type: spiritInfo.type,
              hp: spiritInfo.hp,
              currentHp: spiritInfo.hp,
              attack: spiritInfo.attack,
              defense: spiritInfo.defense,
              speed: spiritInfo.speed
            };
            saveData.capturedSpirits[index] = spirit;
            if (index < 3) {
              saveData.party[index] = spirit;
            }
          });
          
          // Set 5 relic shards
          saveData.relicShards = 5;
          
          // Save and transition to treasure room
          GameManager.getInstance().saveSystem.saveGame();
          
          // Show cheat notification
          const cheatText = this.add.text(
            this.cameras.main.width / 2, 
            100, 
            'ULTIMATE CHEAT ACTIVATED!', 
            {
              fontSize: '32px',
              fontFamily: 'monospace',
              color: '#FFD700',
              stroke: '#FF0000',
              strokeThickness: 4
            }
          ).setOrigin(0.5).setScrollFactor(0);
          
          this.tweens.add({
            targets: cheatText,
            scale: 1.5,
            duration: 500,
            yoyo: true,
            onComplete: () => {
              cheatText.destroy();
              // Transition to treasure room
              this.scene.start('TreasureRoomScene', { fromCheat: true });
            }
          });
        }
        uPressCount = 0;
      }
    });
    
    // Cheat code: Press G to get 5 relic shards instantly
    this.input.keyboard?.on('keydown-G', () => {
      const saveData = GameManager.getInstance().saveSystem.getSaveData();
      if (saveData) {
        saveData.relicShards = 5;
        GameManager.getInstance().saveSystem.updateSave({ relicShards: 5 });
        GameManager.getInstance().saveSystem.saveGame();
        
        // Show notification
        const cheatText = this.add.text(
          this.cameras.main.width / 2, 
          100, 
          'CHEAT: 5 Relic Shards Granted!', 
          {
            fontSize: '24px',
            fontFamily: 'monospace',
            color: '#00ff00',
            stroke: '#000000',
            strokeThickness: 3
          }
        ).setOrigin(0.5).setScrollFactor(0);
        
        // Fade out after 2 seconds
        this.tweens.add({
          targets: cheatText,
          alpha: 0,
          duration: 500,
          delay: 1500,
          onComplete: () => cheatText.destroy()
        });
        
        // Restart scene to show Demon King
        this.time.delayedCall(2000, () => {
          this.scene.restart();
        });
      }
    });
    
    // Cheat code: Press T to teleport to Thunder Peak
    this.input.keyboard?.on('keydown-T', () => {
      // Show notification
      const cheatText = this.add.text(
        this.cameras.main.width / 2, 
        100, 
        'CHEAT: Teleporting to Thunder Peak!', 
        {
          fontSize: '24px',
          fontFamily: 'monospace',
          color: '#00ffff',
          stroke: '#000000',
          strokeThickness: 3
        }
      ).setOrigin(0.5).setScrollFactor(0);
      
      // Fade out and teleport
      this.tweens.add({
        targets: cheatText,
        alpha: 0,
        duration: 500,
        delay: 500,
        onComplete: () => cheatText.destroy()
      });
      
      // Teleport to Thunder Peak (mountain zone)
      this.time.delayedCall(800, () => {
        this.transitionToMap('mountain');
      });
    });
    
    // Treasure room cheat: Press R to go directly to treasure room from anywhere
    this.input.keyboard?.on('keydown-R', () => {
      this.sound.stopAll();
      this.cameras.main.flash(500, 255, 215, 0);
      
      // Show cheat notification
      const cheatText = this.add.text(
        this.cameras.main.width / 2, 
        100, 
        'CHEAT: Portal to Treasure Room!', 
        {
          fontSize: '24px',
          fontFamily: 'monospace',
          color: '#FFD700',
          stroke: '#000000',
          strokeThickness: 3
        }
      ).setOrigin(0.5).setScrollFactor(0);
      
      this.time.delayedCall(500, () => {
        cheatText.destroy();
        this.scene.start('TreasureRoomScene');
      });
    });

    // Setup physics world bounds to match the map size
    this.physics.world.setBounds(0, 0, this.tilemap.widthInPixels, this.tilemap.heightInPixels);
    
    // Setup camera
    this.cameras.main.setBounds(0, 0, this.tilemap.widthInPixels, this.tilemap.heightInPixels);
    this.cameras.main.startFollow(this.player.sprite);

    // Create dialog system
    this.dialogSystem = new DialogSystem(this);

    // Stop any battle music
    if (this.sound.get('battle-music')) {
      this.sound.get('battle-music')?.stop();
    }
    
    // Play zone-specific background music
    this.playZoneMusic();
    
    // Create UI elements
    this.createUI();
    
    // Add TAB instruction (bottom center)
    this.add.text(this.cameras.main.width / 2, this.cameras.main.height - 20, 
      'Press TAB to manage spirits', {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#90EE90',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5, 1).setScrollFactor(0);
    
    // Show special instruction when entering Whispering Woods
    if (data?.showInstructions && this.currentMapName === 'forest') {
      const instructionText = this.add.text(
        this.cameras.main.width / 2,
        100,
        'Collect spirits by going to ghost-like figures!',
        {
          fontSize: '20px',
          fontFamily: 'monospace',
          color: '#90EE90',
          stroke: '#000000',
          strokeThickness: 3
        }
      ).setOrigin(0.5).setScrollFactor(0);
      
      // Fade out the instruction after 4 seconds
      this.time.delayedCall(4000, () => {
        this.tweens.add({
          targets: instructionText,
          alpha: 0,
          duration: 1000,
          onComplete: () => instructionText.destroy()
        });
      });
    }
  }

  private playZoneMusic() {
    // Stop all existing music
    this.sound.stopAll();
    
    // Stop village audio if leaving town
    getWarmVillageMusic().stop();
    
    // Play different music based on zone
    switch(this.currentMapName) {
      case 'castle':
        // Eery, scary music for Demon King's castle
        // Play the background music with lower pitch and volume for creepy effect
        const castleMusic = this.sound.add('overworld-music', { 
          loop: true, 
          volume: 0.2,
          rate: 0.7,  // Slower playback for eerie effect
          detune: -400  // Lower pitch for scary mood
        });
        castleMusic.play();
        break;
        
      case 'town':
        // Play warm classic RPG village music
        getWarmVillageMusic().start();
        break;
        
      case 'forest':
        // Nature sounds for forest
        const forestMusic = this.sound.add('overworld-music', { 
          loop: true, 
          volume: 0.3,
          rate: 0.9,
          detune: -100
        });
        forestMusic.play();
        break;
        
      case 'cave':
        // Echo-y cave ambience
        const caveMusic = this.sound.add('overworld-music', { 
          loop: true, 
          volume: 0.25,
          rate: 0.8,
          detune: -300
        });
        caveMusic.play();
        break;
        
      case 'mountain':
        // Epic mountain theme
        const mountainMusic = this.sound.add('overworld-music', { 
          loop: true, 
          volume: 0.35,
          rate: 0.95,
          detune: -50
        });
        mountainMusic.play();
        break;
        
      default:
        // Default overworld music
        this.sound.play('overworld-music', { loop: true, volume: 0.3 });
        break;
    }
  }

  update() {
    this.player.update(this.cursors, this.wasd);
    
    // Update enemies
    this.enemies.children.entries.forEach(enemy => {
      if (enemy instanceof Phaser.Physics.Arcade.Sprite && enemy.getData('enemyInstance')) {
        (enemy.getData('enemyInstance') as Enemy).update();
      }
    });

    // Auto-save periodically
    if (Math.random() < 0.001) { // Very low chance per frame
      this.autoSave();
    }
  }

  private spawnSpirits() {
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    const capturedSpirits = saveData?.capturedSpirits || [];

    // Spawn spirits for current map
    this.currentMap.spirits?.forEach(spiritData => {
      if (capturedSpirits.includes(spiritData.id)) return;
      const spirit = new Spirit(this, spiritData.x * 32, spiritData.y * 32, spiritData.id);
      this.spirits.add(spirit.sprite);
    });
  }

  private spawnEnemies() {
    // Get list of all defeated enemies (persistent)
    let defeatedEnemies = this.registry.get('defeatedEnemies') || [];
    
    // Check if we just defeated an enemy
    const justDefeatedId = this.registry.get('defeatedEnemyId');
    if (justDefeatedId) {
      defeatedEnemies.push(justDefeatedId);
      this.registry.set('defeatedEnemies', defeatedEnemies);
      this.registry.remove('defeatedEnemyId');
      console.log(`Added ${justDefeatedId} to defeated enemies list`);
    }
    
    // Spawn enemies for current map
    this.currentMap.enemies?.forEach(enemyData => {
      const enemyX = enemyData.x * 32;
      const enemyY = enemyData.y * 32;
      const enemyId = `${this.currentMapName}_enemy_${enemyX}_${enemyY}`;
      
      // Skip spawning defeated enemies
      if (defeatedEnemies.includes(enemyId)) {
        console.log(`Skipping defeated enemy at ${enemyX}, ${enemyY}`);
        return;
      }
      
      const enemy = new Enemy(this, enemyX, enemyY, enemyData.type);
      enemy.sprite.setData('enemyId', enemyId);
      this.enemies.add(enemy.sprite);
    });
    
    // Spawn Demon King if in castle
    if (this.currentMap.boss && this.currentMapName === 'castle') {
      const saveData = GameManager.getInstance().saveSystem.getSaveData();
      // Only spawn if player has enough shards
      if ((saveData?.relicShards || 0) >= 5) {
        const bossX = this.currentMap.boss.x * 32;
        const bossY = this.currentMap.boss.y * 32;
        
        // Create elaborate throne
        // Throne base/platform
        this.add.rectangle(bossX, bossY + 28, 64, 12, 0x1A0033);
        this.add.rectangle(bossX, bossY + 32, 72, 8, 0x000000);
        
        // Main throne seat
        const throne = this.add.rectangle(bossX, bossY + 10, 48, 56, 0x4B0082);
        throne.setStrokeStyle(3, 0xFFD700); // Gold trim
        
        // Tall throne back with spikes
        const throneBack = this.add.rectangle(bossX, bossY - 25, 52, 50, 0x1A0033);
        throneBack.setStrokeStyle(3, 0xFFD700);
        
        // Throne spikes at top
        this.add.polygon(bossX - 20, bossY - 45, [0,10, 4,0, 8,10], 0xFFD700);
        this.add.polygon(bossX, bossY - 45, [0,10, 4,0, 8,10], 0xFFD700);
        this.add.polygon(bossX + 20, bossY - 45, [0,10, 4,0, 8,10], 0xFFD700);
        
        // Throne arms with ornate ends
        this.add.rectangle(bossX - 22, bossY + 5, 10, 30, 0x4B0082);
        this.add.rectangle(bossX + 22, bossY + 5, 10, 30, 0x4B0082);
        this.add.circle(bossX - 22, bossY - 8, 6, 0xFFD700);
        this.add.circle(bossX + 22, bossY - 8, 6, 0xFFD700);
        
        // Create Demon King sitting on throne (properly aligned)
        this.demonKing = this.physics.add.sprite(
          bossX, 
          bossY,  // Align to actual boss position
          'enemies', 
          5  // Use the new demon king sprite at index 5
        );
        this.demonKing.setScale(2.8);  // Slightly larger and imposing
        this.demonKing.setData('isDemonKing', true);
        this.demonKing.setImmovable(true);  // Don't move when player touches
        
        // Debug - show the detection zone visually
        const debugZone = this.add.rectangle(bossX, bossY, 160, 160, 0xff0000, 0.1);
        debugZone.setStrokeStyle(2, 0xff0000, 0.3);
        
        // Add title above throne
        this.add.text(bossX, bossY - 70, 'DEMON KING', {
          fontSize: '16px',
          fontFamily: 'monospace',
          color: '#ff0000',
          stroke: '#000000',
          strokeThickness: 2
        }).setOrigin(0.5);
      } else {
        // Show message that more shards are needed
        this.add.text(this.currentMap.boss.x * 32, this.currentMap.boss.y * 32 - 40, 
          `${5 - (saveData?.relicShards || 0)} more shards needed`, {
          fontSize: '14px',
          fontFamily: 'monospace',
          color: '#666666',
          stroke: '#000000',
          strokeThickness: 2
        }).setOrigin(0.5);
      }
    }
  }

  private createNPCs() {
    // Create NPCs for current map
    this.currentMap.npcs?.forEach((npcData, index) => {
      let npc;
      
      // Use proper sprites for parents in the starting area
      if (this.currentMapName === 'town') {
        if (index === 0) {
          // Mother sprite
          npc = this.physics.add.sprite(npcData.x * 32, npcData.y * 32, 'mother');
          npc.setScale(0.9);
        } else if (index === 1) {
          // Father sprite
          npc = this.physics.add.sprite(npcData.x * 32, npcData.y * 32, 'father');
          npc.setScale(0.9);
        } else {
          // Generic NPC
          npc = this.physics.add.sprite(npcData.x * 32, npcData.y * 32, 'player', 0);
          npc.setTint(0x8B4513);
        }
      } else {
        // Generic NPCs in other areas
        npc = this.physics.add.sprite(npcData.x * 32, npcData.y * 32, 'player', 0);
        npc.setScale(0.8);
        npc.setTint(0x8B4513);
      }
      
      npc.setData('dialog', npcData.dialog);
      this.npcs.add(npc);
    });
    
    // Add village houses and decorations
    if (this.currentMapName === 'town') {
      // Main hero's house - beautiful cottage style
      const houseX = 10 * 32;
      const houseY = 4 * 32;
      
      // Stone foundation
      this.add.rectangle(houseX, houseY + 42, 90, 12, 0x708090);
      this.add.rectangle(houseX, houseY + 44, 86, 8, 0x778899);
      
      // Main house walls (white with slight cream tint)
      this.add.rectangle(houseX, houseY + 5, 80, 70, 0xFFFAF0);
      
      // Wooden corner posts
      this.add.rectangle(houseX - 38, houseY + 5, 6, 70, 0x8B4513);
      this.add.rectangle(houseX + 38, houseY + 5, 6, 70, 0x8B4513);
      
      // Red brick chimney
      this.add.rectangle(houseX + 30, houseY - 20, 14, 50, 0xB22222);
      this.add.rectangle(houseX + 30, houseY - 45, 18, 6, 0x8B0000);
      // Brick pattern
      for (let i = 0; i < 5; i++) {
        this.add.rectangle(houseX + 30, houseY - 15 + i * 8, 12, 1, 0x8B0000);
      }
      
      
      // Smoke effect from chimney
      for (let i = 0; i < 4; i++) {
        const smokeX = houseX + 30 + Math.sin(i) * 3;
        const smokeY = houseY - 48 - i * 6;
        this.add.circle(smokeX, smokeY, 3 + i, 0xD3D3D3, 0.4 - i * 0.1);
      }
      
      // Beautiful wooden door with frame
      const doorY = houseY + 23;
      this.add.rectangle(houseX, doorY, 26, 38, 0x654321); // Door frame
      this.add.rectangle(houseX, doorY, 22, 34, 0x8B4513); // Main door
      // Door panels
      this.add.rectangle(houseX, doorY - 8, 18, 10, 0x654321);
      this.add.rectangle(houseX, doorY + 8, 18, 10, 0x654321);
      // Door handle
      this.add.circle(houseX + 7, doorY, 2, 0xFFD700);
      // Door step
      this.add.rectangle(houseX, doorY + 20, 30, 4, 0x708090);
      
      // Beautiful windows with shutters
      // Left window
      this.add.rectangle(houseX - 22, houseY, 20, 22, 0x654321); // Frame
      this.add.rectangle(houseX - 22, houseY, 16, 18, 0x87CEEB); // Glass
      this.add.rectangle(houseX - 22, houseY, 16, 2, 0x8B4513); // Cross
      this.add.rectangle(houseX - 22, houseY, 2, 18, 0x8B4513);
      // Left shutter
      this.add.rectangle(houseX - 35, houseY, 8, 22, 0x2F4F2F);
      
      // Right window
      this.add.rectangle(houseX + 22, houseY, 20, 22, 0x654321);
      this.add.rectangle(houseX + 22, houseY, 16, 18, 0x87CEEB);
      this.add.rectangle(houseX + 22, houseY, 16, 2, 0x8B4513);
      this.add.rectangle(houseX + 22, houseY, 2, 18, 0x8B4513);
      // Right shutter
      this.add.rectangle(houseX + 35, houseY, 8, 22, 0x2F4F2F);
      
      // Window flower boxes
      this.add.rectangle(houseX - 22, houseY + 13, 24, 6, 0x8B4513);
      // Flowers
      this.add.circle(houseX - 28, houseY + 11, 3, 0xFF1493);
      this.add.circle(houseX - 22, houseY + 11, 3, 0xFFFF00);
      this.add.circle(houseX - 16, houseY + 11, 3, 0xFF69B4);
      // Leaves
      this.add.circle(houseX - 25, houseY + 13, 2, 0x228B22);
      this.add.circle(houseX - 19, houseY + 13, 2, 0x228B22);
      
      this.add.rectangle(houseX + 22, houseY + 13, 24, 6, 0x8B4513);
      this.add.circle(houseX + 16, houseY + 11, 3, 0xFFFF00);
      this.add.circle(houseX + 22, houseY + 11, 3, 0xFF1493);
      this.add.circle(houseX + 28, houseY + 11, 3, 0xFF69B4);
      this.add.circle(houseX + 19, houseY + 13, 2, 0x228B22);
      this.add.circle(houseX + 25, houseY + 13, 2, 0x228B22);
      
      // Stone path from door
      for (let i = 0; i < 4; i++) {
        const pathY = houseY + 45 + i * 12;
        this.add.rectangle(houseX, pathY, 28 - i * 2, 10, 0x808080);
        this.add.rectangle(houseX, pathY, 24 - i * 2, 6, 0x696969);
      }
      
      // Garden fence on sides
      for (let i = -2; i <= 2; i++) {
        this.add.rectangle(houseX - 50, houseY - 5 + i * 12, 3, 10, 0xDEB887);
        this.add.rectangle(houseX + 50, houseY - 5 + i * 12, 3, 10, 0xDEB887);
      }
      
      // Add collision for the house
      const houseCollider = this.physics.add.staticGroup();
      const houseBody = houseCollider.create(houseX, houseY + 5, undefined);
      houseBody.setSize(80, 70).setVisible(false).refreshBody();
      this.physics.add.collider(this.player.sprite, houseCollider);
      
      // Village sign post - properly attached
      const signX = 3 * 32;
      const signY = 9.5 * 32;
      
      // Sign post (wooden)
      this.add.rectangle(signX, signY + 16, 6, 32, 0x654321);
      this.add.rectangle(signX, signY + 30, 10, 4, 0x654321);
      
      // Sign board
      this.add.rectangle(signX, signY, 40, 20, 0x8B4513);
      this.add.rectangle(signX, signY, 36, 16, 0xDEB887);
      
      // Sign text
      this.add.text(signX, signY, 'Ember Vale', {
        fontSize: '9px',
        fontFamily: 'monospace',
        color: '#654321',
        stroke: '#000000',
        strokeThickness: 0.5
      }).setOrigin(0.5);
      
      // Start with dialogue
      this.time.delayedCall(500, () => {
        if (!this.hasShownInitialDialogue) {
          this.hasShownInitialDialogue = true;
          // Start with mother's dialogue
          const motherNPC = this.npcs.children.entries[0];
          if (motherNPC) {
            this.dialogSystem.startDialog(motherNPC.getData('dialog'));
          }
        }
      });
    }
  }

  private setupCollisions() {
    // Player vs walls (boundaries group contains all walls/trees)
    // The boundaries group was created in createTileMap() and contains all brown walls
    if (this.boundaries) {
      this.physics.add.collider(this.player.sprite, this.boundaries);
    }

    // Player vs spirits (capture opportunity)
    this.physics.add.overlap(this.player.sprite, this.spirits, (player, spirit) => {
      this.startCapture(spirit as Phaser.Physics.Arcade.Sprite);
    });

    // Player vs enemies (battle)
    this.physics.add.overlap(this.player.sprite, this.enemies, (player, enemy) => {
      this.startBattle(enemy as Phaser.Physics.Arcade.Sprite);
    });

    // Player vs NPCs (dialog)
    this.physics.add.overlap(this.player.sprite, this.npcs, (player, npc) => {
      const npcSprite = npc as Phaser.Physics.Arcade.Sprite;
      if (this.input.keyboard?.checkDown(this.input.keyboard.addKey('SPACE'))) {
        // Check if we're in town and talking to parents after defeating True Demon King
        const saveData = GameManager.getInstance().saveSystem.getSaveData();
        const trueDemonKingDefeated = saveData?.trueDemonKingDefeated || false;
        
        if (this.currentMapName === 'town' && trueDemonKingDefeated) {
          const npcIndex = this.npcs.children.entries.indexOf(npcSprite);
          
          if (npcIndex === 0) {
            // Mother's special dialogue after defeating True Demon King
            this.dialogSystem.startDialog([
              "MOTHER: My baby! You're home! *tears of joy stream down her face*",
              "MOTHER: We heard the news! The True Demon King is defeated!",
              "MOTHER: I'm so proud of you, my brave hero!",
              "MOTHER: You not only saved Ember Vale, but the entire world!",
              "MOTHER: Your father and I never doubted you for a moment.",
              "MOTHER: Come here, let me look at you... still in one piece!",
              "MOTHER: I made your favorite meal to celebrate your return!",
              "MOTHER: Even Water herself couldn't match your strength!",
              "MOTHER: You've become the greatest hero in history!",
              "MOTHER: But most importantly... you came home safe.",
              "*She hugs you tightly, crying tears of pure joy and pride*"
            ]);
          } else if (npcIndex === 1) {
            // Father's special dialogue after defeating True Demon King
            this.dialogSystem.startDialog([
              "FATHER: Son! The legendary hero returns!",
              "FATHER: You've done what I could only dream of.",
              "FATHER: Defeating not just the Demon King, but Water and Knight!",
              "FATHER: The True Demon King... gone forever because of you!",
              "FATHER: I've never been more proud in my entire life.",
              "FATHER: The way you commanded those spirits... magnificent!",
              "FATHER: You've surpassed every hero that came before you.",
              "FATHER: Ember Vale will build statues in your honor!",
              "FATHER: But to me, you'll always be my son first, hero second.",
              "FATHER: You kept your promise. You saved everyone.",
              "FATHER: Welcome home, champion. Welcome home.",
              "*He pulls you into the strongest hug you've ever felt*"
            ]);
          } else {
            // Regular NPC dialogue
            this.dialogSystem.startDialog(npcSprite.getData('dialog'));
          }
        } else {
          // Normal dialogue for all other cases
          this.dialogSystem.startDialog(npcSprite.getData('dialog'));
        }
      }
    });
    
    // Player vs Demon King
    if (this.demonKing) {
      // Create a larger trigger zone around the Demon King
      const triggerZone = this.add.zone(
        this.demonKing.x, 
        this.demonKing.y + 40,  // Move zone down to better detect player approach
        200,  // Wider detection area
        160   // Taller detection area
      );
      this.physics.world.enable(triggerZone);
      
      // Make the zone body static so it doesn't move
      const zoneBody = triggerZone.body as Phaser.Physics.Arcade.Body;
      zoneBody.setImmovable(true);
      
      this.physics.add.overlap(this.player.sprite, triggerZone, () => {
        if (!this.isDialogueActive) {
          console.log('Demon King dialogue triggered!');  // Debug log
          this.showDemonKingDialogue();
        }
      });
      
      // Direct collision with Demon King is blocked (he's on his throne)
      this.physics.add.collider(this.player.sprite, this.demonKing);
    }
    
    // Check for map transitions
    this.currentMap.exits.forEach(exit => {
      const exitZone = this.add.zone(exit.x * 32, exit.y * 32, 32, 32);
      this.physics.world.enable(exitZone);
      this.physics.add.overlap(this.player.sprite, exitZone, () => {
        this.transitionToMap(exit.to, exit.fromX, exit.fromY);
      });
    });
  }

  private startCapture(spiritSprite: Phaser.Physics.Arcade.Sprite) {
    const spiritIndex = spiritSprite.getData('spiritIndex');
    this.scene.start('CaptureScene', { spiritIndex });
  }

  private startBattle(enemySprite: Phaser.Physics.Arcade.Sprite) {
    const enemyData = enemySprite.getData('enemyData');
    // Use the enemy's original spawn ID that was set when it was created
    const enemyId = enemySprite.getData('enemyId');
    this.registry.set('defeatedEnemyId', enemyId);
    
    // Store current location to return to after battle
    this.registry.set('returnMapName', this.currentMapName);
    this.registry.set('returnPlayerX', this.player.sprite.x);
    this.registry.set('returnPlayerY', this.player.sprite.y);
    
    this.scene.start('BattleScene', { enemyData, returnScene: 'OverworldScene' });
  }

  private autoSave() {
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (saveData) {
      saveData.playerX = this.player.sprite.x;
      saveData.playerY = this.player.sprite.y;
      saveData.currentZone = this.currentMapName;
      GameManager.getInstance().saveSystem.saveGame();
    }
  }
  
  private createUI() {
    // Get screen width for right alignment
    const screenWidth = this.cameras.main.width;
    
    // Display current zone name (top right)
    const zoneText = this.add.text(screenWidth - 16, 16, this.currentMap.displayName, {
      fontSize: '24px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(1, 0).setScrollFactor(0);
    
    // Display relic shard progress (top right)
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    const relicShards = saveData?.relicShards || 0;
    this.add.text(screenWidth - 16, 50, `Relic Shards: ${relicShards}/5`, {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#ffcc00',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(1, 0).setScrollFactor(0);
    
    // Show party info (top right)
    const partyCount = saveData?.party?.length || 1;
    this.add.text(screenWidth - 16, 80, `Party: ${partyCount} Spirits`, {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#88ccff',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(1, 0).setScrollFactor(0);
    
    // HERO HEALTH BAR (top left)
    const heroHealth = saveData?.heroHealth || 100;
    const maxHealth = saveData?.maxHealth || 100;
    
    // Health label
    this.add.text(16, 16, 'HERO HEALTH', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2
    }).setScrollFactor(0);
    
    // Health bar background
    const healthBarBg = this.add.rectangle(16, 40, 200, 20, 0x333333)
      .setOrigin(0, 0.5)
      .setScrollFactor(0);
    
    // Health bar (red)
    const healthBar = this.add.rectangle(18, 40, (196 * heroHealth / maxHealth), 16, 0xff3333)
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setName('heroHealthBar');
    
    // Health text
    this.add.text(120, 40, `${heroHealth}/${maxHealth}`, {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 1
    }).setOrigin(0.5).setScrollFactor(0).setName('heroHealthText');
    
    // Mom's lunch indicator (if not used)
    if (!saveData?.momsLunchUsed) {
      this.add.text(16, 60, "🍱 Mom's Lunch: Ready", {
        fontSize: '12px',
        fontFamily: 'monospace',
        color: '#90EE90',
        stroke: '#000000',
        strokeThickness: 1
      }).setScrollFactor(0);
    }
    
    // Show zone exit hints
    let exitHint = 'Exits: ';
    if (this.currentMap.exits && this.currentMap.exits.length > 0) {
      this.currentMap.exits.forEach((exit, index) => {
        const direction = exit.y === 0 ? 'North' : 
                         exit.y >= this.currentMap.height - 1 ? 'South' : 
                         exit.x === 0 ? 'West' : 
                         exit.x >= this.currentMap.width - 1 ? 'East' : 'Center';
        const zoneName = GAME_MAPS[exit.to]?.displayName || exit.to;
        exitHint += `${direction} to ${zoneName}${index < this.currentMap.exits.length - 1 ? ', ' : ''}`;
      });
    } else {
      exitHint = 'No exits from this area';
    }
    this.add.text(16, 590, exitHint, {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#aaaaaa',
      stroke: '#000000',
      strokeThickness: 2
    }).setScrollFactor(0);
  }
  
  private createTileMap() {
    const tileSize = 32;
    this.tileSprites = this.add.group();
    // Store boundaries as a class property for collision setup
    this.boundaries = this.physics.add.staticGroup();
    
    // Tile color mapping
    const tileColors: { [key: number]: number } = {
      0: 0x228B22, // Grass - green
      1: 0x808080, // Path - gray
      2: 0x4169E1, // Water - blue
      3: 0x8B4513, // Tree/wall - brown
      4: 0x8B7355, // Dirt - sandy brown
      5: 0x2F4F4F, // Cave floor - dark gray
      6: 0xFF4500, // Lava - orange red
      7: 0x4B0082  // Castle floor - indigo
    };
    
    for (let y = 0; y < this.currentMap.height; y++) {
      for (let x = 0; x < this.currentMap.width; x++) {
        const tileIndex = this.currentMap.tileData[y][x];
        const worldX = x * tileSize;
        const worldY = y * tileSize;
        
        const tile = this.add.rectangle(
          worldX + tileSize/2, 
          worldY + tileSize/2, 
          tileSize, 
          tileSize, 
          tileColors[tileIndex] || 0x228B22
        );
        
        // Add texture variation for grass
        if (tileIndex === 0 && Math.random() < 0.1) {
          const grass = this.add.rectangle(
            worldX + Math.random() * tileSize,
            worldY + Math.random() * tileSize,
            4, 4, 0x32CD32
          );
          this.tileSprites.add(grass);
        }
        
        this.tileSprites.add(tile);
        
        // Add collision for walls/trees/water
        if (tileIndex === 2 || tileIndex === 3 || tileIndex === 6) {
          const wall = this.add.rectangle(
            worldX + tileSize/2,
            worldY + tileSize/2,
            tileSize,
            tileSize
          );
          this.boundaries.add(wall);
          wall.setVisible(false);
        }
      }
    }
    
    // Exit zones still work for transitions, but no visual markers are shown
  }
  
  private showDemonKingDialogue() {
    // Prevent multiple triggers
    if (this.isDialogueActive) return;
    this.isDialogueActive = true;
    
    // Stop all current music and play demon king theme
    this.sound.stopAll();
    getWarmVillageMusic().stop();
    DemonKingMusic.play(0.4);
    
    // Pause player movement
    this.player.sprite.setVelocity(0, 0);
    const playerSpeed = (this.player as any).speed;
    (this.player as any).speed = 0;
    
    // Darken the screen for dramatic effect
    const overlay = this.add.rectangle(
      this.cameras.main.width / 2,
      this.cameras.main.height / 2,
      this.cameras.main.width,
      this.cameras.main.height,
      0x000000,
      0.7
    ).setScrollFactor(0);
    
    // Create dialogue box
    const dialogBox = this.add.rectangle(
      this.cameras.main.width / 2,
      this.cameras.main.height - 80,
      this.cameras.main.width - 40,
      120,
      0x000000,
      0.9
    ).setScrollFactor(0);
    dialogBox.setStrokeStyle(3, 0xff0000);
    
    // Demon King's threatening dialogue
    const dialogues = [
      "DEMON KING: So... the so-called 'hero' finally arrives.",
      "DEMON KING: You dare enter my domain with those pitiful spirits?",
      "DEMON KING: I am eternal! I am darkness incarnate!",
      "DEMON KING: Your journey ends here, little hero!",
      "DEMON KING: Come closer if you dare face true power!"
    ];
    
    let dialogIndex = 0;
    const dialogText = this.add.text(
      this.cameras.main.width / 2,
      this.cameras.main.height - 80,
      dialogues[0],
      {
        fontSize: '18px',
        fontFamily: 'monospace',
        color: '#ff6666',
        align: 'center',
        wordWrap: { width: this.cameras.main.width - 100 }
      }
    ).setOrigin(0.5).setScrollFactor(0);
    
    // Press SPACE to continue prompt
    const promptText = this.add.text(
      this.cameras.main.width / 2,
      this.cameras.main.height - 30,
      'Press SPACE to continue...',
      {
        fontSize: '14px',
        fontFamily: 'monospace',
        color: '#666666'
      }
    ).setOrigin(0.5).setScrollFactor(0);
    
    // Camera shake for dramatic effect
    this.cameras.main.shake(300, 0.015);
    
    // Show dialogues one by one
    const nextDialog = () => {
      dialogIndex++;
      if (dialogIndex < dialogues.length) {
        dialogText.setText(dialogues[dialogIndex]);
        this.cameras.main.shake(150, 0.008);
      } else {
        // Add final chuckle dialogue
        dialogText.setText("DEMON KING: BWAHAHAHA!!!");
        dialogText.setColor('#ff0000');
        dialogText.setFontSize('24px');
        
        // Intense screen shake during chuckle
        this.cameras.main.shake(500, 0.02);
        
        // Destroy dialogue UI and start battle after chuckle
        this.time.delayedCall(1500, () => {
          overlay.destroy();
          dialogBox.destroy();
          dialogText.destroy();
          promptText.destroy();
          (this.player as any).speed = playerSpeed;
          spaceKey?.destroy();
          this.isDialogueActive = false;
          
          // Stop demon king music before battle
          DemonKingMusic.stop();
          
          // Start the boss battle
          this.scene.start('DemonKingBattle');
        });
      }
    };
    
    // Only advance on SPACE key press
    const spaceKey = this.input.keyboard?.addKey('SPACE');
    spaceKey?.on('down', nextDialog);
  }
  
  private transitionToMap(mapName: string, exitX?: number, exitY?: number) {
    // Special handling for treasure room - direct scene transition
    if (mapName === 'treasure_room') {
      this.sound.stopAll();
      this.cameras.main.fade(500, 0, 0, 0);
      this.time.delayedCall(500, () => {
        this.scene.start('TreasureRoomScene');
      });
      return;
    }
    
    // Stop current zone music
    this.sound.stopAll();
    
    // Fade out
    this.cameras.main.fade(500, 0, 0, 0);
    
    this.time.delayedCall(500, () => {
      this.scene.restart({ 
        mapName, 
        fromExit: exitX && exitY ? { x: exitX * 32, y: exitY * 32 } : undefined,
        showInstructions: mapName === 'forest' 
      });
    });
  }
}
