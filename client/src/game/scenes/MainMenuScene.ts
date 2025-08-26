import Phaser from 'phaser';
import { GameManager } from '../GameManager';

export class MainMenuScene extends Phaser.Scene {
  private startText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'MainMenuScene' });
  }

  create() {
    GameManager.getInstance().changeState('menu');

    const { width, height } = this.cameras.main;

    // Title
    this.titleText = this.add.text(width / 2, height / 3, 'HERO OF EMBER VALE', {
      fontSize: '32px',
      fontFamily: 'monospace',
      color: '#ff6b35',
      stroke: '#000000',
      strokeThickness: 2
    });
    this.titleText.setOrigin(0.5);

    // Subtitle
    this.add.text(width / 2, height / 3 + 50, 'A Pixel RPG Adventure', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Start button
    this.startText = this.add.text(width / 2, height / 2 + 50, 'Press SPACE to Start', {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#ffffff'
    });
    this.startText.setOrigin(0.5);

    // Blinking effect for start text
    this.tweens.add({
      targets: this.startText,
      alpha: 0.3,
      duration: 800,
      yoyo: true,
      repeat: -1
    });

    // Check for save data
    const saveData = GameManager.getInstance().saveSystem.loadGame();
    if (saveData) {
      this.add.text(width / 2, height / 2 + 100, 'Press C to Continue', {
        fontSize: '16px',
        fontFamily: 'monospace',
        color: '#aaaaaa'
      }).setOrigin(0.5);
    }

    // Input handling
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.startNewGame();
    });

    this.input.keyboard?.on('keydown-C', () => {
      if (saveData) {
        this.continueGame();
      }
    });

    // Background music
    if (!this.sound.get('overworld-music')) {
      this.sound.play('overworld-music', { loop: true, volume: 0.3 });
    }
  }

  private startNewGame() {
    GameManager.getInstance().saveSystem.newGame();
    this.scene.start('OverworldScene');
  }

  private continueGame() {
    GameManager.getInstance().saveSystem.loadGame();
    this.scene.start('OverworldScene');
  }
}
