import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Create sprites first
    this.createPlayerSprite();
    this.createParentSprites();
    this.createSpiritsSprite();
    this.createEnemiesSprite();
    this.createTilesetImage();
    
    // Get screen dimensions first
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    // Create loading bar with proper centering
    const progress = this.add.graphics();
    const progressBox = this.add.graphics();
    
    // Calculate centered progress bar dimensions
    const barWidth = 320;
    const barHeight = 50;
    const barX = (width - barWidth) / 2;
    const barY = (height - barHeight) / 2;
    
    // Draw the progress box background with border
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(barX, barY, barWidth, barHeight);
    // Add a border
    progressBox.lineStyle(2, 0xffffff, 0.8);
    progressBox.strokeRect(barX, barY, barWidth, barHeight);
    
    const loadingText = this.make.text({
      x: width / 2,
      y: barY - 30,
      text: 'Loading Hero of Ember Vale...',
      style: {
        font: '24px monospace',
        color: '#ffffff'
      }
    });
    loadingText.setOrigin(0.5, 0.5);

    const percentText = this.make.text({
      x: width / 2,
      y: barY + (barHeight / 2),
      text: '0%',
      style: {
        font: '20px monospace',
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
    this.load.audio('village-ambience', ['/sounds/background.mp3']); // Will be modified for village
    
    // Skip tilemap for now
    // this.load.tilemapTiledJSON('overworld', '/assets/maps/overworld.json');

    // Update loading bar
    this.load.on('progress', (value: number) => {
      progress.clear();
      progress.fillStyle(0x00ff00, 1);  // Green color for progress
      const innerPadding = 5;
      const innerWidth = (barWidth - innerPadding * 2) * value;
      const innerHeight = barHeight - innerPadding * 2;
      progress.fillRect(barX + innerPadding, barY + innerPadding, innerWidth, innerHeight);
      percentText.setText(Math.floor(value * 100) + '%');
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
    
    // Function to draw the legendary hero sprite (matching provided image)
    const drawHero = (x: number, y: number, frame: number, direction: number) => {
      // Red Cape (large and flowing)
      ctx.fillStyle = '#DC143C';
      if (direction === 0) { // Facing down
        // Cape behind body
        ctx.fillRect(x + 16, y + 28, 32, 20);
        ctx.fillRect(x + 18, y + 48, 28, 6);
        // Cape details for depth
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x + 16, y + 32, 4, 16);
        ctx.fillRect(x + 44, y + 32, 4, 16);
      } else if (direction === 1) { // Facing up
        // Cape hidden mostly behind body
        ctx.fillStyle = '#DC143C';
        ctx.fillRect(x + 20, y + 30, 24, 16);
      } else { // Facing left/right
        ctx.fillRect(x + 18, y + 28, 24, 22);
        ctx.fillRect(x + 20, y + 50, 20, 4);
      }
      
      // Body (bright white tunic)
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 22, y + 30, 20, 18);
      ctx.fillRect(x + 24, y + 28, 16, 4); // Shoulders
      
      // Arms (white sleeves)
      ctx.fillStyle = '#FFFFFF';
      if (frame % 2 === 0) {
        ctx.fillRect(x + 18, y + 32, 4, 8);
        ctx.fillRect(x + 42, y + 32, 4, 8);
      } else {
        ctx.fillRect(x + 18, y + 34, 4, 8);
        ctx.fillRect(x + 42, y + 34, 4, 8);
      }
      
      // Hands (skin tone)
      ctx.fillStyle = '#FFDBAC';
      if (frame % 2 === 0) {
        ctx.fillRect(x + 18, y + 40, 4, 6);
        ctx.fillRect(x + 42, y + 40, 4, 6);
      } else {
        ctx.fillRect(x + 18, y + 42, 4, 6);
        ctx.fillRect(x + 42, y + 42, 4, 6);
      }
      
      // Belt (brown leather)
      ctx.fillStyle = '#8B4513';
      ctx.fillRect(x + 22, y + 46, 20, 3);
      ctx.fillStyle = '#FFD700'; // Gold buckle
      ctx.fillRect(x + 30, y + 46, 4, 3);
      
      // White pants
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + 24, y + 49, 7, 11);
      ctx.fillRect(x + 33, y + 49, 7, 11);
      
      // Head
      ctx.fillStyle = '#FFDBAC';
      ctx.fillRect(x + 26, y + 20, 12, 12);
      
      // Hair (bright blonde/golden, messy and spiky like anime hero)
      ctx.fillStyle = '#FFD700';
      // Messy spiky top
      ctx.fillRect(x + 27, y + 14, 3, 4);
      ctx.fillRect(x + 31, y + 13, 3, 5);
      ctx.fillRect(x + 35, y + 14, 2, 4);
      ctx.fillRect(x + 29, y + 15, 2, 3);
      ctx.fillRect(x + 33, y + 15, 3, 3);
      // Main hair volume (less blocky, more strands)
      ctx.fillRect(x + 25, y + 17, 14, 5);
      ctx.fillRect(x + 24, y + 19, 16, 3);
      // Side strands
      ctx.fillRect(x + 22, y + 20, 3, 3);
      ctx.fillRect(x + 39, y + 20, 3, 3);
      ctx.fillRect(x + 23, y + 21, 2, 2);
      ctx.fillRect(x + 39, y + 21, 2, 2);
      // Hair highlights for texture
      ctx.fillStyle = '#FFF8DC';
      ctx.fillRect(x + 28, y + 16, 2, 2);
      ctx.fillRect(x + 32, y + 15, 1, 2);
      ctx.fillRect(x + 35, y + 17, 2, 1);
      ctx.fillRect(x + 26, y + 18, 1, 2);
      
      // Face features
      // Eyes (blue like heroic character)
      ctx.fillStyle = '#4169E1';
      ctx.fillRect(x + 28, y + 24, 2, 2);
      ctx.fillRect(x + 34, y + 24, 2, 2);
      // Small smile
      ctx.fillStyle = '#000000';
      ctx.fillRect(x + 30, y + 28, 4, 1);
      
      // Legendary Sword (prominent and heroic)
      if (direction !== 1) { // Show sword except when facing away
        // Sword held high
        ctx.fillStyle = '#FFD700'; // Golden guard
        ctx.fillRect(x + 44, y + 36, 8, 3);
        ctx.fillStyle = '#8B4513'; // Brown grip
        ctx.fillRect(x + 46, y + 39, 4, 6);
        // Blade (shiny silver)
        ctx.fillStyle = '#E5E4E2';
        ctx.fillRect(x + 47, y + 14, 3, 22);
        ctx.fillRect(x + 46, y + 12, 5, 3); // Blade tip
        // Blade shine effect
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x + 48, y + 16, 1, 16);
      }
      
      // Brown boots
      ctx.fillStyle = '#654321';
      if (frame % 2 === 0) {
        ctx.fillRect(x + 24, y + 60, 8, 4);
        ctx.fillRect(x + 34, y + 60, 8, 4);
      } else {
        ctx.fillRect(x + 23, y + 60, 8, 4);
        ctx.fillRect(x + 35, y + 60, 8, 4);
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

  private createParentSprites() {
    // Create mother sprite
    const motherCanvas = document.createElement('canvas');
    motherCanvas.width = 64;
    motherCanvas.height = 64;
    const motherCtx = motherCanvas.getContext('2d')!;
    
    // Mother sprite
    // Dress (long purple/pink dress)
    motherCtx.fillStyle = '#9B59B6';
    motherCtx.fillRect(20, 32, 24, 24);
    motherCtx.fillRect(18, 56, 28, 6);
    
    // Dress details
    motherCtx.fillStyle = '#8E44AD';
    motherCtx.fillRect(20, 40, 24, 2);
    motherCtx.fillRect(22, 50, 20, 2);
    
    // Apron
    motherCtx.fillStyle = '#FFFFFF';
    motherCtx.fillRect(24, 36, 16, 14);
    motherCtx.fillStyle = '#F0F0F0';
    motherCtx.fillRect(26, 38, 12, 2);
    
    // Arms
    motherCtx.fillStyle = '#FFDBAC';
    motherCtx.fillRect(18, 34, 4, 10);
    motherCtx.fillRect(42, 34, 4, 10);
    
    // Head/Face
    motherCtx.fillStyle = '#FFDBAC';
    motherCtx.fillRect(24, 16, 16, 16);
    
    // Hair (brown, tied up)
    motherCtx.fillStyle = '#8B4513';
    motherCtx.fillRect(22, 14, 20, 4);
    motherCtx.fillRect(24, 12, 16, 4);
    motherCtx.fillRect(26, 10, 12, 4);
    motherCtx.fillRect(24, 18, 16, 2);
    
    // Hair bun
    motherCtx.fillStyle = '#8B4513';
    motherCtx.fillRect(28, 8, 8, 8);
    
    // Eyes
    motherCtx.fillStyle = '#000000';
    motherCtx.fillRect(28, 22, 2, 2);
    motherCtx.fillRect(34, 22, 2, 2);
    
    // Smile
    motherCtx.fillStyle = '#000000';
    motherCtx.fillRect(30, 26, 4, 1);
    
    this.textures.addBase64('mother', motherCanvas.toDataURL());
    
    // Create father sprite
    const fatherCanvas = document.createElement('canvas');
    fatherCanvas.width = 64;
    fatherCanvas.height = 64;
    const fatherCtx = fatherCanvas.getContext('2d')!;
    
    // Father sprite
    // Body (brown tunic/shirt)
    fatherCtx.fillStyle = '#8B4513';
    fatherCtx.fillRect(22, 32, 20, 16);
    fatherCtx.fillRect(20, 30, 24, 4);
    
    // Pants (dark blue)
    fatherCtx.fillStyle = '#2C3E50';
    fatherCtx.fillRect(24, 48, 16, 12);
    fatherCtx.fillRect(22, 48, 4, 10);
    fatherCtx.fillRect(38, 48, 4, 10);
    
    // Belt
    fatherCtx.fillStyle = '#654321';
    fatherCtx.fillRect(22, 46, 20, 3);
    fatherCtx.fillStyle = '#FFD700';
    fatherCtx.fillRect(30, 46, 4, 3);
    
    // Arms (strong arms)
    fatherCtx.fillStyle = '#FFDBAC';
    fatherCtx.fillRect(16, 32, 6, 12);
    fatherCtx.fillRect(42, 32, 6, 12);
    
    // Head/Face
    fatherCtx.fillStyle = '#FFDBAC';
    fatherCtx.fillRect(24, 16, 16, 16);
    
    // Hair (dark brown/gray, short)
    fatherCtx.fillStyle = '#4A4A4A';
    fatherCtx.fillRect(22, 14, 20, 6);
    fatherCtx.fillRect(24, 12, 16, 4);
    
    // Beard
    fatherCtx.fillStyle = '#4A4A4A';
    fatherCtx.fillRect(26, 28, 12, 4);
    fatherCtx.fillRect(28, 30, 8, 2);
    
    // Eyes
    fatherCtx.fillStyle = '#000000';
    fatherCtx.fillRect(28, 22, 2, 2);
    fatherCtx.fillRect(34, 22, 2, 2);
    
    // Eyebrows (thick)
    fatherCtx.fillStyle = '#4A4A4A';
    fatherCtx.fillRect(27, 20, 4, 1);
    fatherCtx.fillRect(33, 20, 4, 1);
    
    this.textures.addBase64('father', fatherCanvas.toDataURL());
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
    canvas.width = 512; // 8 enemies x 64px (including Demon King + Javiers + Lloyd)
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
    
    
    // Draw DEMON KING at index 5 - Ultra menacing black and red demon
    const dkX = 5 * 64;
    
    // Giant demon horns (curved and imposing)
    ctx.fillStyle = '#1a0000';
    ctx.fillRect(dkX + 18, 10, 6, 10);
    ctx.fillRect(dkX + 40, 10, 6, 10);
    ctx.fillRect(dkX + 16, 8, 6, 6);
    ctx.fillRect(dkX + 42, 8, 6, 6);
    ctx.fillRect(dkX + 14, 6, 5, 4);
    ctx.fillRect(dkX + 45, 6, 5, 4);
    // Horn tips glowing red
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(dkX + 14, 4, 4, 3);
    ctx.fillRect(dkX + 46, 4, 4, 3);
    
    // Massive demonic head (pure black)
    ctx.fillStyle = '#000000';
    ctx.fillRect(dkX + 20, 14, 24, 20);
    
    // Glowing red eyes (large and terrifying)
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(dkX + 23, 18, 7, 5);
    ctx.fillRect(dkX + 34, 18, 7, 5);
    // Inner eye glow
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(dkX + 25, 20, 3, 2);
    ctx.fillRect(dkX + 36, 20, 3, 2);
    
    // Evil grin with fangs
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(dkX + 26, 26, 12, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(dkX + 26, 26, 3, 3);
    ctx.fillRect(dkX + 35, 26, 3, 3);
    ctx.fillRect(dkX + 29, 28, 2, 2);
    ctx.fillRect(dkX + 33, 28, 2, 2);
    
    // Massive muscular body (black with red armor)
    ctx.fillStyle = '#000000';
    ctx.fillRect(dkX + 16, 34, 32, 20);
    // Red armor chest piece
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(dkX + 22, 36, 20, 14);
    // Black armor details
    ctx.fillStyle = '#1a0000';
    ctx.fillRect(dkX + 24, 38, 16, 2);
    ctx.fillRect(dkX + 24, 42, 16, 2);
    ctx.fillRect(dkX + 24, 46, 16, 2);
    // Central emblem
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(dkX + 30, 40, 4, 4);
    
    // Massive demon wings
    ctx.fillStyle = '#000000';
    // Left wing
    ctx.fillRect(dkX + 6, 30, 10, 20);
    ctx.fillRect(dkX + 2, 32, 8, 16);
    ctx.fillRect(dkX, 34, 6, 12);
    // Right wing  
    ctx.fillRect(dkX + 48, 30, 10, 20);
    ctx.fillRect(dkX + 54, 32, 8, 16);
    ctx.fillRect(dkX + 58, 34, 6, 12);
    // Wing membranes (dark red)
    ctx.fillStyle = '#4b0000';
    ctx.fillRect(dkX + 8, 33, 6, 14);
    ctx.fillRect(dkX + 50, 33, 6, 14);
    ctx.fillRect(dkX + 4, 35, 4, 10);
    ctx.fillRect(dkX + 56, 35, 4, 10);
    
    // Muscular arms with claws
    ctx.fillStyle = '#000000';
    ctx.fillRect(dkX + 10, 36, 8, 16);
    ctx.fillRect(dkX + 46, 36, 8, 16);
    // Red clawed hands
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(dkX + 8, 50, 6, 4);
    ctx.fillRect(dkX + 50, 50, 6, 4);
    // Sharp claws
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(dkX + 7, 52, 2, 3);
    ctx.fillRect(dkX + 10, 52, 2, 3);
    ctx.fillRect(dkX + 13, 52, 2, 3);
    ctx.fillRect(dkX + 49, 52, 2, 3);
    ctx.fillRect(dkX + 52, 52, 2, 3);
    ctx.fillRect(dkX + 55, 52, 2, 3);
    
    // Powerful demon legs
    ctx.fillStyle = '#000000';
    ctx.fillRect(dkX + 20, 54, 10, 8);
    ctx.fillRect(dkX + 34, 54, 10, 8);
    // Hooved feet (red)
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(dkX + 18, 60, 14, 4);
    ctx.fillRect(dkX + 32, 60, 14, 4);
    
    // Demon tail with spaded tip
    ctx.fillStyle = '#000000';
    ctx.fillRect(dkX + 44, 48, 10, 4);
    ctx.fillRect(dkX + 52, 50, 8, 3);
    // Spaded tail tip
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(dkX + 58, 49, 6, 5);
    ctx.fillRect(dkX + 60, 47, 4, 9);
    
    // FROST KNIGHT SPRITE - Index 6 (generic ice warrior boss)
    const javX = 6 * 64;
    
    // Light blue spiky hair (ice theme)
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(javX + 24, 12, 16, 8);
    ctx.fillRect(javX + 22, 10, 4, 4);
    ctx.fillRect(javX + 38, 10, 4, 4);
    
    // Face
    ctx.fillStyle = '#FFDBAC';
    ctx.fillRect(javX + 26, 20, 12, 10);
    
    // Blue eyes (ice warrior)
    ctx.fillStyle = '#4169E1';
    ctx.fillRect(javX + 28, 22, 2, 2);
    ctx.fillRect(javX + 34, 22, 2, 2);
    
    // Determined expression
    ctx.fillStyle = '#000000';
    ctx.fillRect(javX + 30, 27, 4, 1);
    
    // Ice armor body (light blue)
    ctx.fillStyle = '#4682B4';
    ctx.fillRect(javX + 22, 30, 20, 20);
    
    // Armor details (darker blue)
    ctx.fillStyle = '#191970';
    // Shoulder guards
    ctx.fillRect(javX + 20, 30, 4, 6);
    ctx.fillRect(javX + 40, 30, 4, 6);
    // Chest plate lines
    ctx.fillRect(javX + 24, 35, 16, 1);
    ctx.fillRect(javX + 24, 40, 16, 1);
    ctx.fillRect(javX + 31, 32, 2, 16);
    
    // Arms (armored)
    ctx.fillStyle = '#4682B4';
    ctx.fillRect(javX + 18, 32, 4, 12);
    ctx.fillRect(javX + 42, 32, 4, 12);
    
    // Gauntlets
    ctx.fillStyle = '#191970';
    ctx.fillRect(javX + 18, 42, 4, 6);
    ctx.fillRect(javX + 42, 42, 4, 6);
    
    // ICE SWORD
    // Ice blade (light blue)
    ctx.fillStyle = '#B0E0E6';
    ctx.fillRect(javX + 44, 26, 3, 24);
    // Frost effect
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(javX + 45, 28, 1, 20);
    // Ice guard
    ctx.fillStyle = '#4682B4';
    ctx.fillRect(javX + 42, 42, 7, 3);
    
    // Blue uniform pants
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(javX + 24, 50, 8, 10);
    ctx.fillRect(javX + 32, 50, 8, 10);
    
    // Black boots
    ctx.fillStyle = '#000000';
    ctx.fillRect(javX + 24, 58, 8, 6);
    ctx.fillRect(javX + 32, 58, 8, 6);

    // LLOYD SPRITE - Index 7 (brown hair, brown overcoat)
    const lloydX = 7 * 64;
    
    // Brown wavy hair
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(lloydX + 24, 12, 16, 10);
    ctx.fillRect(lloydX + 22, 14, 20, 8);
    // Hair detail
    ctx.fillStyle = '#A0522D';
    ctx.fillRect(lloydX + 26, 13, 6, 3);
    ctx.fillRect(lloydX + 34, 14, 4, 3);
    
    // Face
    ctx.fillStyle = '#FFDBAC';
    ctx.fillRect(lloydX + 26, 22, 12, 10);
    
    // Evil narrow eyes
    ctx.fillStyle = '#000000';
    ctx.fillRect(lloydX + 28, 24, 3, 1);
    ctx.fillRect(lloydX + 33, 24, 3, 1);
    // Eye pupils (glinting)
    ctx.fillStyle = '#8B0000';
    ctx.fillRect(lloydX + 29, 24, 1, 1);
    ctx.fillRect(lloydX + 34, 24, 1, 1);
    
    // Evil smirk
    ctx.fillStyle = '#000000';
    ctx.fillRect(lloydX + 29, 28, 6, 1);
    ctx.fillRect(lloydX + 34, 27, 2, 2);
    
    // Brown overcoat
    ctx.fillStyle = '#654321';
    ctx.fillRect(lloydX + 20, 32, 24, 22);
    
    // Lighter brown vest underneath
    ctx.fillStyle = '#8B7355';
    ctx.fillRect(lloydX + 26, 34, 12, 14);
    
    // White shirt and tie
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(lloydX + 29, 32, 6, 8);
    ctx.fillStyle = '#4B0082';  // Dark tie
    ctx.fillRect(lloydX + 31, 34, 2, 6);
    
    // Coat collar
    ctx.fillStyle = '#654321';
    ctx.fillRect(lloydX + 24, 30, 16, 3);
    
    // Arms (coat sleeves)
    ctx.fillStyle = '#654321';
    ctx.fillRect(lloydX + 16, 34, 4, 14);
    ctx.fillRect(lloydX + 44, 34, 4, 14);
    
    // Hands
    ctx.fillStyle = '#FFDBAC';
    ctx.fillRect(lloydX + 16, 48, 4, 4);
    ctx.fillRect(lloydX + 44, 48, 4, 4);
    
    // Dark pants
    ctx.fillStyle = '#2F2F2F';
    ctx.fillRect(lloydX + 24, 54, 8, 8);
    ctx.fillRect(lloydX + 32, 54, 8, 8);
    
    // Brown shoes
    ctx.fillStyle = '#654321';
    ctx.fillRect(lloydX + 24, 60, 8, 4);
    ctx.fillRect(lloydX + 32, 60, 8, 4);
    
    // Load as spritesheet
    this.load.spritesheet('enemies', canvas.toDataURL(), { frameWidth: 64, frameHeight: 64 });
  }

  private createTilesetImage() {
    // Create tileset for the world
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    // Grass tile with proper texture
    ctx.fillStyle = '#4CAF50';
    ctx.fillRect(0, 0, 32, 32);
    // Add darker grass patches
    ctx.fillStyle = '#388E3C';
    for (let i = 0; i < 12; i++) {
      const x = Math.random() * 30;
      const y = Math.random() * 30;
      ctx.fillRect(x, y, 2, 3);
    }
    // Add lighter grass highlights
    ctx.fillStyle = '#66BB6A';
    for (let i = 0; i < 8; i++) {
      const x = Math.random() * 30;
      const y = Math.random() * 30;
      ctx.fillRect(x, y, 1, 2);
    }
    // Add tiny flowers
    ctx.fillStyle = '#FFF59D';
    for (let i = 0; i < 3; i++) {
      const x = Math.random() * 30;
      const y = Math.random() * 30;
      ctx.fillRect(x, y, 1, 1);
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
