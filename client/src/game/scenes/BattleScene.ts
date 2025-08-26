import Phaser from 'phaser';
import { GameManager } from '../GameManager';
import { BattleSystem } from '../systems/BattleSystem';
import { SPIRITS_DATA } from '../data/GameData';

export class BattleScene extends Phaser.Scene {
  public battleSystem!: BattleSystem;
  private playerSprites: Phaser.GameObjects.Sprite[] = [];
  private enemySprites: Phaser.GameObjects.Sprite[] = [];
  private uiElements: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super({ key: 'BattleScene' });
  }

  create(data: any) {
    GameManager.getInstance().changeState('battle');

    // Check if player has any spirits
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (!saveData?.party || saveData.party.length === 0) {
      // No spirits to battle with - show message and flee
      this.showNoSpiritsMessage();
      return;
    }

    // Setup battle background
    this.cameras.main.setBackgroundColor('#1a1a2e');
    
    // Create battle system
    this.battleSystem = new BattleSystem(this, data.enemyData);
    
    // Setup battle music
    if (this.sound.get('overworld-music')?.isPlaying) {
      this.sound.get('overworld-music')?.stop();
    }
    this.sound.play('battle-music', { loop: true, volume: 0.4 });

    // Create battle UI
    this.createBattleUI();
    
    // Setup input
    this.setupBattleInput();

    // Start battle
    this.battleSystem.startBattle();
  }

  private createBattleUI() {
    const { width, height } = this.cameras.main;

    // Player party area
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    const playerParty = saveData?.party || [];
    
    for (let i = 0; i < 3; i++) {
      const x = 150 + (i * 100);
      const y = height - 150;
      
      if (i < playerParty.length) {
        const spiritIndex = playerParty[i];
        // Create simple colored rectangle for spirit in battle
        const graphics = this.add.graphics();
        const colors = [0xffa500, 0x00bfff, 0xffff00, 0x8b4513, 0x00ff7f, 0x9370db, 0x32cd32, 0x2f4f4f, 0xffd700];
        graphics.fillStyle(colors[spiritIndex % colors.length]);
        graphics.fillRect(0, 0, 48, 48);
        graphics.generateTexture(`battle-spirit-${spiritIndex}`, 48, 48);
        const sprite = this.add.sprite(x, y, `battle-spirit-${spiritIndex}`);
        graphics.destroy();
        this.playerSprites.push(sprite);
        
        // HP bar
        const hpBg = this.add.rectangle(x, y + 40, 80, 8, 0x333333);
        const hpBar = this.add.rectangle(x - 35, y + 40, 70, 6, 0x00ff00);
        this.uiElements.push(hpBg, hpBar);
      }
    }

    // Enemy area
    const enemyData = this.battleSystem.getCurrentEnemy();
    if (enemyData) {
      // Create simple colored rectangle for enemy in battle
      const graphics = this.add.graphics();
      graphics.fillStyle(0xff4444); // Red color
      graphics.fillRect(0, 0, 64, 64);
      graphics.generateTexture('battle-enemy', 64, 64);
      const sprite = this.add.sprite(width - 200, height / 2, 'battle-enemy');
      graphics.destroy();
      this.enemySprites.push(sprite);
      
      // Enemy HP bar
      const hpBg = this.add.rectangle(width - 200, height / 2 - 60, 120, 12, 0x333333);
      const hpBar = this.add.rectangle(width - 200, height / 2 - 60, 110, 8, 0xff0000);
      hpBar.name = 'enemyHPBar';
      (hpBar as any).maxWidth = 110;
      this.uiElements.push(hpBg, hpBar);
    }

    // Battle menu (will be controlled by React UI)
    const menuBg = this.add.rectangle(width / 2, height - 80, width - 40, 140, 0x000000, 0.8);
    this.uiElements.push(menuBg);
  }

  private setupBattleInput() {
    // Battle input is primarily handled by React UI
    // Keep keyboard shortcuts as backup
    this.input.keyboard?.on('keydown-ONE', () => {
      this.battleSystem.playerAttack(0); // First spirit attacks
    });

    this.input.keyboard?.on('keydown-TWO', () => {
      this.battleSystem.playerAttack(1); // Second spirit attacks
    });

    this.input.keyboard?.on('keydown-THREE', () => {
      this.battleSystem.playerAttack(2); // Third spirit attacks
    });

    this.input.keyboard?.on('keydown-R', () => {
      this.fleeBattle();
    });
  }

  public updateUI(battleData: any) {
    // Update enemy HP bar
    const hpBar = this.children.getByName('enemyHPBar') as Phaser.GameObjects.Rectangle;
    if (hpBar && battleData.enemyHP !== undefined && battleData.enemyMaxHP !== undefined) {
      const hpPercent = Math.max(0, battleData.enemyHP / battleData.enemyMaxHP);
      const maxWidth = (hpBar as any).maxWidth || 110;
      hpBar.width = maxWidth * hpPercent;
    }
    
    // Update player spirit HP bars if needed
    if (battleData.playerSpirits) {
      battleData.playerSpirits.forEach((spirit: any, index: number) => {
        // Update player HP bars here if needed
      });
    }
  }

  public endBattle(victory: boolean, rewards?: any) {
    // Stop battle music
    this.sound.get('battle-music')?.stop();
    
    // Clean up all sprites and UI elements
    this.enemySprites.forEach(sprite => sprite.destroy());
    this.playerSprites.forEach(sprite => sprite.destroy());
    this.uiElements.forEach(el => el.destroy());
    this.enemySprites = [];
    this.playerSprites = [];
    this.uiElements = [];
    
    if (victory) {
      this.sound.play('victory-music', { volume: 0.5 });
      
      // Apply rewards
      if (rewards) {
        const saveData = GameManager.getInstance().saveSystem.getSaveData();
        if (saveData && rewards.relicShard) {
          saveData.relicShards = (saveData.relicShards || 0) + 1;
          GameManager.getInstance().saveSystem.saveGame();
        }
      }
      
      // Show victory message
      this.showVictoryMessage(() => {
        this.scene.start('OverworldScene');
      });
    } else {
      // Game over
      this.scene.start('MainMenuScene');
    }
  }

  private showVictoryMessage(callback: () => void) {
    const { width, height } = this.cameras.main;
    
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);
    const text = this.add.text(width / 2, height / 2, 'VICTORY!', {
      fontSize: '48px',
      fontFamily: 'monospace',
      color: '#ffff00'
    }).setOrigin(0.5);

    this.time.delayedCall(2000, callback);
  }

  private showNoSpiritsMessage() {
    const { width, height } = this.cameras.main;
    
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.9);
    const text = this.add.text(width / 2, height / 2 - 30, 'You have no spirits to battle with!', {
      fontSize: '24px',
      fontFamily: 'monospace',
      color: '#ff6666'
    }).setOrigin(0.5);
    
    const subtext = this.add.text(width / 2, height / 2 + 30, 'Fleeing to safety...', {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#aaaaaa'
    }).setOrigin(0.5);

    this.time.delayedCall(2000, () => {
      this.scene.start('OverworldScene');
    });
  }

  public fleeBattle() {
    // Stop battle music
    this.sound.get('battle-music')?.stop();
    
    const { width, height } = this.cameras.main;
    const text = this.add.text(width / 2, height / 2, 'You fled from battle!', {
      fontSize: '32px',
      fontFamily: 'monospace',
      color: '#ffff00'
    }).setOrigin(0.5);
    
    this.time.delayedCall(1000, () => {
      this.scene.start('OverworldScene');
    });
  }
}
