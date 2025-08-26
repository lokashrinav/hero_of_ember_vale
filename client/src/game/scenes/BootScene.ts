import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Create sprites first
    this.createPlayerSprite();
    this.createSpiritsSprite();
    this.createEnemiesSprite();
    this.createTilesetImage();
    
    // Create loading bar
    const progress = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(240, 270, 320, 50);

    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    const loadingText = this.make.text({
      x: width / 2,
      y: height / 2 - 50,
      text: 'Loading Hero of Ember Vale...',
      style: {
        font: '20px monospace',
        color: '#ffffff'
      }
    });
    loadingText.setOrigin(0.5, 0.5);

    const percentText = this.make.text({
      x: width / 2,
      y: height / 2 - 5,
      text: '0%',
      style: {
        font: '18px monospace',
        color: '#ffffff'
      }
    });
    percentText.setOrigin(0.5, 0.5);
    
    // Load available audio
    this.load.audio('overworld-music', ['/sounds/background.mp3']);
    this.load.audio('battle-music', ['/sounds/background.mp3']);
    this.load.audio('victory-music', ['/sounds/success.mp3']);
    this.load.audio('hit-sound', ['/sounds/hit.mp3']);
    this.load.audio('success-sound', ['/sounds/success.mp3']);
    
    // Skip tilemap for now
    // this.load.tilemapTiledJSON('overworld', '/assets/maps/overworld.json');

    // Update loading bar
    this.load.on('progress', (value: number) => {
      progress.clear();
      progress.fillStyle(0xffffff, 1);
      progress.fillRect(250, 280, 300 * value, 30);
      percentText.setText(parseInt((value * 100).toString()) + '%');
    });

    this.load.on('complete', () => {
      progress.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
    });
  }

  create() {
    // Create player animations
    this.createAnimations();
    // Go to main menu
    this.scene.start('MainMenuScene');
  }

  private createPlayerSprite() {
    // Create a 64x64 pixel art spritesheet with 4 frames for the legendary hero
    const canvas = document.createElement('canvas');
    canvas.width = 256; // 4 frames x 64px
    canvas.height = 256; // 4 directions x 64px
    const ctx = canvas.getContext('2d')!;
    
    // Function to draw a legendary hero sprite
    const drawHero = (x: number, y: number, frame: number, direction: number) => {
      // Cape (flowing red cape)
      ctx.fillStyle = '#DC143C';
      if (direction === 0) { // Facing down
        ctx.fillRect(x + 18, y + 30, 28, 25);
      } else if (direction === 1) { // Facing up
        // Cape hidden behind body
      } else { // Facing left/right
        ctx.fillRect(x + 16, y + 30, 20, 25);
      }
      
      // Body (white tunic/armor)
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 20, y + 32, 24, 20);
      
      // Belt (brown)
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(x + 20, y + 44, 24, 4);
      
      // Pants (white)
      ctx.fillStyle = '#F5F5F5';
      ctx.fillRect(x + 20, y + 48, 24, 12);
      
      // Head
      ctx.fillStyle = '#FFDBAC';
      ctx.fillRect(x + 24, y + 20, 16, 16);
      
      // Hair (blonde/golden)
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(x + 24, y + 20, 16, 10);
      // Spiky hair details
      ctx.fillRect(x + 22, y + 18, 4, 4);
      ctx.fillRect(x + 38, y + 18, 4, 4);
      ctx.fillRect(x + 26, y + 16, 12, 4);
      
      // Eyes (blue dots)
      ctx.fillStyle = '#0000FF';
      ctx.fillRect(x + 28, y + 26, 2, 2);
      ctx.fillRect(x + 34, y + 26, 2, 2);
      
      // Arms (skin tone)
      ctx.fillStyle = '#FFDBAC';
      if (frame % 2 === 0) {
        ctx.fillRect(x + 16, y + 36, 4, 12);
        ctx.fillRect(x + 44, y + 36, 4, 12);
      } else {
        ctx.fillRect(x + 16, y + 34, 4, 12);
        ctx.fillRect(x + 44, y + 34, 4, 12);
      }
      
      // Sword (silver blade with gold hilt)
      if (direction !== 1) { // Don't show sword when facing up
        ctx.fillStyle = '#FFD700'; // Gold hilt
        if (direction === 0 || direction === 2 || direction === 3) {
          ctx.fillRect(x + 46, y + 38, 4, 8);
          // Blade
          ctx.fillStyle = '#C0C0C0';
          ctx.fillRect(x + 47, y + 20, 2, 18);
          // Blade shine
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x + 47, y + 22, 1, 12);
        }
      }
      
      // Boots (brown)
      ctx.fillStyle = '#654321';
      if (frame % 2 === 0) {
        ctx.fillRect(x + 22, y + 60, 8, 4);
        ctx.fillRect(x + 34, y + 60, 8, 4);
      } else {
        ctx.fillRect(x + 20, y + 60, 8, 4);
        ctx.fillRect(x + 36, y + 60, 8, 4);
      }
    };
    
    // Draw 4 frames for each direction (down, up, left, right)
    for (let dir = 0; dir < 4; dir++) {
      for (let frame = 0; frame < 4; frame++) {
        drawHero(frame * 64, dir * 64, frame, dir);
      }
    }
    
    // Load as spritesheet
    this.load.spritesheet('player', canvas.toDataURL(), { frameWidth: 64, frameHeight: 64 });
  }

  private createSpiritsSprite() {
    // Create colorful creature sprites (Pokemon style)
    const canvas = document.createElement('canvas');
    canvas.width = 576; // 9 spirits x 64px
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    
    const spiritColors = [
      '#FF6B35', // Fire - orange
      '#4ECDC4', // Ice - cyan
      '#FFD93D', // Electric - yellow
      '#8B7355', // Earth - brown
      '#4169E1', // Water - blue
      '#95E1D3', // Air - mint
      '#6BCB77', // Nature - green
      '#2C2E43', // Dark - dark gray
      '#FFB6B9'  // Light - pink
    ];
    
    for (let i = 0; i < 9; i++) {
      const x = i * 64;
      // Draw a cute creature shape
      ctx.fillStyle = spiritColors[i];
      
      // Body (round shape)
      ctx.beginPath();
      ctx.arc(x + 32, 38, 20, 0, Math.PI * 2);
      ctx.fill();
      
      // Head
      ctx.beginPath();
      ctx.arc(x + 32, 22, 14, 0, Math.PI * 2);
      ctx.fill();
      
      // Eyes
      ctx.fillStyle = '#000000';
      ctx.fillRect(x + 26, 20, 4, 4);
      ctx.fillRect(x + 34, 20, 4, 4);
      
      // Cute features (ears/horns based on type)
      ctx.fillStyle = spiritColors[i];
      if (i % 3 === 0) {
        // Ears
        ctx.beginPath();
        ctx.moveTo(x + 20, 12);
        ctx.lineTo(x + 24, 8);
        ctx.lineTo(x + 26, 14);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x + 44, 12);
        ctx.lineTo(x + 40, 8);
        ctx.lineTo(x + 38, 14);
        ctx.closePath();
        ctx.fill();
      }
    }
    
    // Load as spritesheet
    this.load.spritesheet('spirits', canvas.toDataURL(), { frameWidth: 64, frameHeight: 64 });
  }

  private createEnemiesSprite() {
    // Create enemy sprites
    const canvas = document.createElement('canvas');
    canvas.width = 320; // 5 enemies x 64px
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    
    const enemyTypes = [
      { color: '#6B8E23', name: 'goblin' },  // Olive green
      { color: '#8B4513', name: 'orc' },     // Brown
      { color: '#F0F0F0', name: 'skeleton' }, // White
      { color: '#556B2F', name: 'troll' },   // Dark olive
      { color: '#8B0000', name: 'demon' }    // Dark red
    ];
    
    for (let i = 0; i < 5; i++) {
      const x = i * 64;
      ctx.fillStyle = enemyTypes[i].color;
      
      // Enemy body
      ctx.fillRect(x + 20, 28, 24, 24);
      
      // Head
      ctx.fillRect(x + 24, 16, 16, 16);
      
      // Evil eyes
      ctx.fillStyle = '#FF0000';
      ctx.fillRect(x + 26, 20, 3, 3);
      ctx.fillRect(x + 35, 20, 3, 3);
      
      // Arms
      ctx.fillStyle = enemyTypes[i].color;
      ctx.fillRect(x + 16, 32, 4, 12);
      ctx.fillRect(x + 44, 32, 4, 12);
      
      // Legs
      ctx.fillRect(x + 22, 52, 8, 8);
      ctx.fillRect(x + 34, 52, 8, 8);
    }
    
    // Load as spritesheet
    this.load.spritesheet('enemies', canvas.toDataURL(), { frameWidth: 64, frameHeight: 64 });
  }

  private createTilesetImage() {
    // Create tileset for the world
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    // Grass tile
    ctx.fillStyle = '#228B22';
    ctx.fillRect(0, 0, 32, 32);
    ctx.fillStyle = '#32CD32';
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(Math.random() * 28, Math.random() * 28, 4, 4);
    }
    
    // Stone path
    ctx.fillStyle = '#808080';
    ctx.fillRect(32, 0, 32, 32);
    ctx.fillStyle = '#696969';
    ctx.fillRect(34, 2, 28, 28);
    
    // Water
    ctx.fillStyle = '#4169E1';
    ctx.fillRect(64, 0, 32, 32);
    ctx.fillStyle = '#1E90FF';
    ctx.fillRect(66, 2, 28, 28);
    
    // Tree/wall
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(96, 0, 32, 32);
    ctx.fillStyle = '#228B22';
    ctx.fillRect(98, 2, 28, 20);
    
    // Dirt
    ctx.fillStyle = '#8B7355';
    ctx.fillRect(128, 0, 32, 32);
    
    // Cave floor
    ctx.fillStyle = '#2F4F4F';
    ctx.fillRect(160, 0, 32, 32);
    
    // Lava
    ctx.fillStyle = '#FF4500';
    ctx.fillRect(192, 0, 32, 32);
    ctx.fillStyle = '#FF6347';
    ctx.fillRect(194, 2, 28, 28);
    
    // Castle floor
    ctx.fillStyle = '#4B0082';
    ctx.fillRect(224, 0, 32, 32);
    ctx.fillStyle = '#6A0DAD';
    ctx.fillRect(226, 2, 28, 28);
    
    // Load as image
    this.load.image('tileset', canvas.toDataURL());
  }

  private createAnimations() {
    // Player animations
    this.anims.create({
      key: 'player-idle-down',
      frames: this.anims.generateFrameNumbers('player', { start: 0, end: 0 }),
      frameRate: 1,
      repeat: -1
    });

    this.anims.create({
      key: 'player-walk-down',
      frames: this.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'player-walk-up',
      frames: this.anims.generateFrameNumbers('player', { start: 4, end: 7 }),
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'player-walk-left',
      frames: this.anims.generateFrameNumbers('player', { start: 8, end: 11 }),
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'player-walk-right',
      frames: this.anims.generateFrameNumbers('player', { start: 12, end: 15 }),
      frameRate: 8,
      repeat: -1
    });

    this.anims.create({
      key: 'player-idle-up',
      frames: this.anims.generateFrameNumbers('player', { start: 4, end: 4 }),
      frameRate: 1,
      repeat: -1
    });

    this.anims.create({
      key: 'player-idle-left',
      frames: this.anims.generateFrameNumbers('player', { start: 8, end: 8 }),
      frameRate: 1,
      repeat: -1
    });

    this.anims.create({
      key: 'player-idle-right',
      frames: this.anims.generateFrameNumbers('player', { start: 12, end: 12 }),
      frameRate: 1,
      repeat: -1
    });

    // Spirit animations (simple idle)
    for (let i = 0; i < 9; i++) {
      this.anims.create({
        key: `spirit-${i}`,
        frames: [ { key: 'spirits', frame: i } ],
        frameRate: 1,
        repeat: -1
      });
    }
  }
}
