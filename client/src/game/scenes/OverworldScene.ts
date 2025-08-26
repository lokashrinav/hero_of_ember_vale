import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { Spirit } from '../entities/Spirit';
import { Enemy } from '../entities/Enemy';
import { GameManager } from '../GameManager';
import { DialogSystem } from '../systems/DialogSystem';
import { SPIRITS_DATA, ENEMIES_DATA } from '../data/GameData';

export class OverworldScene extends Phaser.Scene {
  private player!: Player;
  private spirits!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private npcs!: Phaser.Physics.Arcade.Group;
  private tilemap!: Phaser.Tilemaps.Tilemap;
  private dialogSystem!: DialogSystem;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: any;

  constructor() {
    super({ key: 'OverworldScene' });
  }

  create() {
    GameManager.getInstance().changeState('overworld');

    // Create simple background
    this.cameras.main.setBackgroundColor('#228B22'); // Forest green background
    
    // Create some simple wall boundaries
    const boundaries = this.physics.add.staticGroup();
    
    // Top wall
    for (let i = 0; i < 60; i++) {
      const wall = this.add.rectangle(i * 16, 0, 16, 16, 0x8B4513);
      boundaries.add(wall);
    }
    
    // Bottom wall  
    for (let i = 0; i < 60; i++) {
      const wall = this.add.rectangle(i * 16, 49 * 16, 16, 16, 0x8B4513);
      boundaries.add(wall);
    }
    
    // Left wall
    for (let i = 0; i < 50; i++) {
      const wall = this.add.rectangle(0, i * 16, 16, 16, 0x8B4513);
      boundaries.add(wall);
    }
    
    // Right wall
    for (let i = 0; i < 50; i++) {
      const wall = this.add.rectangle(59 * 16, i * 16, 16, 16, 0x8B4513);
      boundaries.add(wall);
    }
    
    this.tilemap = { widthInPixels: 60 * 16, heightInPixels: 50 * 16 } as any;

    // Create groups
    this.spirits = this.physics.add.group();
    this.enemies = this.physics.add.group();
    this.npcs = this.physics.add.group();

    // Create player
    this.player = new Player(this, 480, 320);
    
    // Load save data
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (saveData) {
      this.player.setPosition(saveData.playerX || 480, saveData.playerY || 320);
    }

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

    // Setup camera
    this.cameras.main.setBounds(0, 0, this.tilemap.widthInPixels, this.tilemap.heightInPixels);
    this.cameras.main.startFollow(this.player.sprite);

    // Create dialog system
    this.dialogSystem = new DialogSystem(this);

    // Background music
    if (this.sound.get('battle-music')) {
      this.sound.get('battle-music')?.stop();
    }
    if (!this.sound.get('overworld-music')?.isPlaying) {
      this.sound.play('overworld-music', { loop: true, volume: 0.3 });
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

    SPIRITS_DATA.forEach((spiritData, index) => {
      // Don't spawn if already captured
      if (capturedSpirits.includes(index)) return;

      const spirit = new Spirit(this, spiritData.x, spiritData.y, index);
      this.spirits.add(spirit.sprite);
    });
  }

  private spawnEnemies() {
    ENEMIES_DATA.forEach(enemyData => {
      const enemy = new Enemy(this, enemyData.x, enemyData.y, enemyData.type);
      this.enemies.add(enemy.sprite);
    });
  }

  private createNPCs() {
    // Create simple NPCs using colored rectangles
    const npc1 = this.physics.add.sprite(450, 300, '');
    npc1.setSize(16, 16);
    npc1.setDisplaySize(16, 16);
    
    // Draw a brown rectangle for NPC
    const graphics1 = this.add.graphics();
    graphics1.fillStyle(0x8B4513); // Brown color
    graphics1.fillRect(-8, -8, 16, 16);
    graphics1.generateTexture('npc1-texture', 16, 16);
    npc1.setTexture('npc1-texture');
    graphics1.destroy();
    
    npc1.setData('dialog', [
      "Welcome to Ember Vale, young hero!",
      "The Demon King grows stronger each day.",
      "You must find the elemental spirits to stop him!"
    ]);
    this.npcs.add(npc1);

    const npc2 = this.physics.add.sprite(500, 280, '');
    npc2.setSize(16, 16);
    npc2.setDisplaySize(16, 16);
    
    // Draw a purple rectangle for NPC
    const graphics2 = this.add.graphics();
    graphics2.fillStyle(0x9370DB); // Purple color
    graphics2.fillRect(-8, -8, 16, 16);
    graphics2.generateTexture('npc2-texture', 16, 16);
    npc2.setTexture('npc2-texture');
    graphics2.destroy();
    
    npc2.setData('dialog', [
      "I've heard spirits can be found in the ancient ruins.",
      "Be careful - they won't come to you willingly!"
    ]);
    this.npcs.add(npc2);
  }

  private setupCollisions() {
    // Player vs boundaries (walls) - handled by world bounds
    // Collision will be handled automatically by setCollideWorldBounds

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
        this.dialogSystem.startDialog(npcSprite.getData('dialog'));
      }
    });
  }

  private startCapture(spiritSprite: Phaser.Physics.Arcade.Sprite) {
    const spiritIndex = spiritSprite.getData('spiritIndex');
    this.scene.start('CaptureScene', { spiritIndex });
  }

  private startBattle(enemySprite: Phaser.Physics.Arcade.Sprite) {
    const enemyData = enemySprite.getData('enemyData');
    this.scene.start('BattleScene', { enemyData });
  }

  private autoSave() {
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (saveData) {
      saveData.playerX = this.player.sprite.x;
      saveData.playerY = this.player.sprite.y;
      GameManager.getInstance().saveSystem.saveGame();
    }
  }
}
