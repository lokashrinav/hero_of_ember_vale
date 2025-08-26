import Phaser from 'phaser';
import { GameManager } from '../GameManager';
import { SPIRITS_DATA } from '../data/GameData';

export class CaptureScene extends Phaser.Scene {
  private spiritIndex!: number;
  private captureBar!: Phaser.GameObjects.Rectangle;
  private captureZone!: Phaser.GameObjects.Rectangle;
  private movingIndicator!: Phaser.GameObjects.Rectangle;
  private isCapturing = false;
  private captureSpeed = 200;

  constructor() {
    super({ key: 'CaptureScene' });
  }

  create(data: any) {
    this.spiritIndex = data.spiritIndex;
    const spiritData = SPIRITS_DATA[this.spiritIndex];

    const { width, height } = this.cameras.main;

    // Background
    this.cameras.main.setBackgroundColor('#0f1419');

    // Show spirit
    const graphics = this.add.graphics();
    const colors = [0xffa500, 0x00bfff, 0xffff00, 0x8b4513, 0x00ff7f, 0x9370db, 0x32cd32, 0x2f4f4f, 0xffd700];
    graphics.fillStyle(colors[this.spiritIndex % colors.length]);
    graphics.fillRect(0, 0, 96, 96);
    graphics.generateTexture(`capture-spirit-${this.spiritIndex}`, 96, 96);
    const spirit = this.add.sprite(width / 2, height / 3, `capture-spirit-${this.spiritIndex}`);
    graphics.destroy();

    // Spirit name and description
    this.add.text(width / 2, height / 3 + 120, spiritData.name, {
      fontSize: '28px',
      fontFamily: 'monospace',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 3 + 150, spiritData.description, {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#aaaaaa',
      wordWrap: { width: 400 }
    }).setOrigin(0.5);

    // Capture mini-game UI
    this.createCaptureGame();

    // Instructions
    this.add.text(width / 2, height - 100, 'Press SPACE when the indicator is in the green zone!', {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Input
    this.input.keyboard?.on('keydown-SPACE', () => {
      this.attemptCapture();
    });

    this.input.keyboard?.on('keydown-ESC', () => {
      this.scene.start('OverworldScene');
    });

    this.startCaptureGame();
  }

  private createCaptureGame() {
    const { width, height } = this.cameras.main;
    const barY = height - 200;

    // Capture bar background
    this.captureBar = this.add.rectangle(width / 2, barY, 400, 30, 0x333333);
    
    // Success zone (green area)
    const zoneSize = 80;
    const zoneX = width / 2 + Phaser.Math.Between(-160, 160);
    this.captureZone = this.add.rectangle(zoneX, barY, zoneSize, 30, 0x00ff00);
    
    // Moving indicator
    this.movingIndicator = this.add.rectangle(width / 2 - 200, barY, 20, 35, 0xffff00);
  }

  private startCaptureGame() {
    this.isCapturing = true;
    
    // Move the indicator back and forth
    this.tweens.add({
      targets: this.movingIndicator,
      x: this.cameras.main.width / 2 + 200,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Linear'
    });
  }

  private attemptCapture() {
    if (!this.isCapturing) return;

    const indicatorX = this.movingIndicator.x;
    const zoneLeft = this.captureZone.x - this.captureZone.width / 2;
    const zoneRight = this.captureZone.x + this.captureZone.width / 2;

    const success = indicatorX >= zoneLeft && indicatorX <= zoneRight;

    this.isCapturing = false;
    this.tweens.killTweensOf(this.movingIndicator);

    if (success) {
      this.onCaptureSuccess();
    } else {
      this.onCaptureFailure();
    }
  }

  private onCaptureSuccess() {
    // Flash effect
    this.cameras.main.flash(500, 0, 255, 0);
    
    // Play success sound
    this.sound.play('success-sound', { volume: 0.7 });

    // Add spirit to party
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (saveData) {
      if (!saveData.capturedSpirits) saveData.capturedSpirits = [];
      if (!saveData.party) saveData.party = [];
      
      saveData.capturedSpirits.push(this.spiritIndex);
      
      // Add to party if there's room
      if (saveData.party.length < 3) {
        saveData.party.push(this.spiritIndex);
      }
      
      GameManager.getInstance().saveSystem.saveGame();
    }

    // Show success message
    const { width, height } = this.cameras.main;
    const successText = this.add.text(width / 2, height / 2, `${SPIRITS_DATA[this.spiritIndex].name} joined your party!`, {
      fontSize: '24px',
      fontFamily: 'monospace',
      color: '#00ff00'
    }).setOrigin(0.5);

    this.time.delayedCall(2000, () => {
      this.scene.start('OverworldScene');
    });
  }

  private onCaptureFailure() {
    // Shake effect
    this.cameras.main.shake(300, 0.02);
    
    // Show failure message
    const { width, height } = this.cameras.main;
    const failText = this.add.text(width / 2, height / 2, 'The spirit escaped!', {
      fontSize: '24px',
      fontFamily: 'monospace',
      color: '#ff0000'
    }).setOrigin(0.5);

    this.time.delayedCall(2000, () => {
      this.scene.start('OverworldScene');
    });
  }
}
