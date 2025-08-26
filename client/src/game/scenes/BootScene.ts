import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // Load basic UI elements first
    // Removed ui-bg since we don't have that asset
    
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
      text: 'Loading...',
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

    // Create simple colored rectangles as placeholder sprites
    this.load.image('player-placeholder', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAFElEQVQ4EWPYt28fAzYwirkZDQEAAP//AATsAP2nyRzYAAAAAElFTkSuQmCC');
    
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
    // Skip animations for now since we're using simple placeholder graphics
    // Go to main menu
    this.scene.start('MainMenuScene');
  }
}
