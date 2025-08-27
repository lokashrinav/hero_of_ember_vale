import Phaser from 'phaser';
import { GameManager } from '../GameManager';
import { SPIRITS_DATA } from '../data/GameData';
import { DemonKingMusic } from '../audio/DemonKingMusic';

export class DemonKingBattle extends Phaser.Scene {
  private demonKingSprite!: Phaser.GameObjects.Sprite;
  private playerSprites: Phaser.GameObjects.Sprite[] = [];
  private dialogText!: Phaser.GameObjects.Text;
  private phase = 0;
  private demonKingHP = 100;
  private maxHP = 100;
  private heroHealthBar!: Phaser.GameObjects.Rectangle;
  private heroHealthText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'DemonKingBattle' });
  }

  create() {
    const { width, height } = this.cameras.main;
    
    // Epic battle background
    this.cameras.main.setBackgroundColor('#1a0033');
    
    // Play epic demon king battle music
    DemonKingMusic.play(0.5);
    
    // Add some particle effects for atmosphere
    const particles = this.add.particles(0, 0, 'enemies', {
      frame: 4,
      x: { min: 0, max: width },
      y: { min: 0, max: height },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.6, end: 0 },
      speed: 20,
      lifespan: 3000,
      frequency: 500,
      tint: 0xff0000
    });

    // Create Demon King sprite (large and menacing)
    this.demonKingSprite = this.add.sprite(width / 2, 150, 'enemies', 5);
    this.demonKingSprite.setScale(4);
    
    // Add pulsing effect to Demon King
    this.tweens.add({
      targets: this.demonKingSprite,
      scaleX: 4.5,
      scaleY: 4.5,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Create player party
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    const party = saveData?.party || [];
    
    for (let i = 0; i < Math.min(3, party.length); i++) {
      const x = 200 + (i * 150);
      const y = height - 150;
      const spiritIndex = party[i];
      
      const sprite = this.add.sprite(x, y, 'spirits', spiritIndex);
      sprite.setScale(1.5);
      this.playerSprites.push(sprite);
    }

    // HP Bar for Demon King
    this.add.text(width / 2, 50, 'DEMON KING', {
      fontSize: '32px',
      fontFamily: 'monospace',
      color: '#ff0000',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);

    const hpBarBg = this.add.rectangle(width / 2, 80, 300, 20, 0x333333);
    const hpBar = this.add.rectangle(width / 2, 80, 290, 15, 0xff0000);
    hpBar.name = 'demonKingHP';

    // Dialog box for epic battle dialog
    const dialogBg = this.add.rectangle(width / 2, height - 100, width - 40, 120, 0x000000, 0.9);
    dialogBg.setStrokeStyle(2, 0xffffff);
    
    this.dialogText = this.add.text(width / 2, height - 100, '', {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: width - 100 }
    }).setOrigin(0.5);
    
    // Add Hero Health Bar (reuse saveData from above)
    const heroHealth = saveData?.heroHealth || 100;
    const heroMaxHealth = saveData?.maxHealth || 100;
    
    this.add.text(16, 16, 'HERO HEALTH', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2
    });
    
    const heroHealthBg = this.add.rectangle(16, 40, 200, 20, 0x333333).setOrigin(0, 0.5);
    this.heroHealthBar = this.add.rectangle(18, 40, (196 * heroHealth / heroMaxHealth), 16, 0xff3333).setOrigin(0, 0.5);
    this.heroHealthText = this.add.text(120, 40, `${heroHealth}/${heroMaxHealth}`, {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 1
    }).setOrigin(0.5);

    // Start the battle sequence
    this.startEpicBattle();
  }

  private startEpicBattle() {
    const dialogs = [
      "DEMON KING: You dare challenge me directly?!",
      "DEMON KING: I have ruled these lands for a thousand years!",
      "DEMON KING: Your spirits are mere insects before my power!",
      "DEMON KING: FACE THE WRATH OF THE DEMON KING!"
    ];

    let dialogIndex = 0;
    this.dialogText.setText(dialogs[dialogIndex]);

    // Show dialog sequence
    const timer = this.time.addEvent({
      delay: 2500,
      callback: () => {
        dialogIndex++;
        if (dialogIndex < dialogs.length) {
          this.dialogText.setText(dialogs[dialogIndex]);
        } else {
          timer.destroy();
          this.beginCombat();
        }
      },
      repeat: dialogs.length - 1
    });
  }

  private beginCombat() {
    this.dialogText.setText('Use all your spirits to attack! Press SPACE to unleash their combined power!');
    
    // Secret cheat: Press K to instantly defeat the demon king
    this.input.keyboard?.once('keydown-K', () => {
      this.dialogText.setText('*Secret technique activated!*');
      this.demonKingHP = 0;
      this.updateHPBar();
      this.cameras.main.flash(500, 255, 0, 0);
      this.time.delayedCall(500, () => {
        this.defeatDemonKing();
      });
    });
    
    // Treasure room cheat: Press T to go directly to treasure room
    this.input.keyboard?.once('keydown-T', () => {
      this.dialogText.setText('*Portal to treasure room opened!*');
      this.cameras.main.flash(500, 255, 215, 0);
      this.time.delayedCall(500, () => {
        DemonKingMusic.stop();
        this.scene.start('TreasureRoomScene');
      });
    });
    
    this.input.keyboard?.once('keydown-SPACE', () => {
      this.performCombinedAttack();
    });
  }

  private performCombinedAttack() {
    // All spirits attack at once
    this.playerSprites.forEach((sprite, i) => {
      this.time.delayedCall(i * 200, () => {
        // Move sprite forward
        this.tweens.add({
          targets: sprite,
          y: sprite.y - 100,
          duration: 300,
          yoyo: true,
          ease: 'Power2'
        });

        // Create energy effect
        const effect = this.add.circle(sprite.x, sprite.y - 50, 20, 0xffff00, 0.8);
        this.tweens.add({
          targets: effect,
          x: this.demonKingSprite.x,
          y: this.demonKingSprite.y,
          scale: 0.1,
          alpha: 0,
          duration: 500,
          onComplete: () => effect.destroy()
        });
      });
    });

    // Damage the Demon King
    this.time.delayedCall(1000, () => {
      const damage = this.playerSprites.length * 15;
      this.demonKingHP -= damage;
      this.updateHPBar();
      
      // Flash effect
      this.cameras.main.flash(200, 255, 255, 255);
      this.cameras.main.shake(300, 0.05);
      
      if (this.demonKingHP <= 0) {
        this.defeatDemonKing();
      } else {
        this.demonKingCounterAttack();
      }
    });
  }

  private demonKingCounterAttack() {
    this.phase++;
    
    const attacks = [
      "DEMON KING: Darkness Blast!",
      "DEMON KING: Shadow Storm!",
      "DEMON KING: Infernal Rage!"
    ];
    
    this.dialogText.setText(attacks[Math.min(this.phase - 1, attacks.length - 1)]);
    
    // Damage the hero!
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (saveData) {
      const damage = 20 + Math.floor(Math.random() * 15); // 20-35 damage
      saveData.heroHealth = Math.max(0, saveData.heroHealth - damage);
      GameManager.getInstance().saveSystem.saveGame();
      
      // Update health display
      this.updateHeroHealthBar();
      
      // Check if hero is defeated
      if (saveData.heroHealth <= 0) {
        this.handleHeroDefeat();
        return;
      }
    }
    
    // Create attack effect
    const { width, height } = this.cameras.main;
    for (let i = 0; i < 10; i++) {
      this.time.delayedCall(i * 100, () => {
        const x = Math.random() * width;
        const y = height - 200 + Math.random() * 150;
        const blast = this.add.circle(x, y, 30, 0x8B0000, 0.8);
        this.tweens.add({
          targets: blast,
          scale: 2,
          alpha: 0,
          duration: 500,
          onComplete: () => blast.destroy()
        });
      });
    }
    
    this.cameras.main.shake(500, 0.02);
    
    // Continue battle after attack (only end when health is depleted)
    this.time.delayedCall(2000, () => {
      this.beginCombat();
    });
  }

  private updateHPBar() {
    const hpBar = this.children.getByName('demonKingHP') as Phaser.GameObjects.Rectangle;
    if (hpBar) {
      const hpPercent = Math.max(0, this.demonKingHP / this.maxHP);
      hpBar.width = 290 * hpPercent;
    }
  }

  private defeatDemonKing() {
    // Epic defeat sequence
    this.dialogText.setText("DEMON KING: NOOOOOO!");
    
    // Defeat animation
    this.tweens.add({
      targets: this.demonKingSprite,
      scale: 0,
      rotation: Math.PI * 4,
      alpha: 0,
      duration: 2000,
      ease: 'Power2'
    });
    
    // Victory effects
    this.cameras.main.flash(1000, 255, 255, 255);
    
    this.time.delayedCall(2500, () => {
      this.showVictory();
    });
  }

  private showVictory() {
    const { width, height } = this.cameras.main;
    
    // Keep demon king music playing during victory sequence
    
    // Clear screen
    this.cameras.main.setBackgroundColor('#4B0082');
    this.children.removeAll();
    
    // Victory message
    const victoryText = this.add.text(width / 2, height / 3, 'DEMON KING DEFEATED!', {
      fontSize: '48px',
      fontFamily: 'monospace',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
    
    this.add.text(width / 2, height / 2 - 40, 'Wait... what\'s that sound?', {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#ffffff'
    }).setOrigin(0.5);
    
    // Add mysterious text with delay
    this.time.delayedCall(2000, () => {
      const mysteryText = this.add.text(width / 2, height / 2 + 20, 'A hidden door opens...', {
        fontSize: '24px',
        fontFamily: 'monospace',
        color: '#FFD700'
      }).setOrigin(0.5);
      
      this.tweens.add({
        targets: mysteryText,
        alpha: { from: 0, to: 1 },
        duration: 1000
      });
    });
    
    this.time.delayedCall(3500, () => {
      const treasureText = this.add.text(width / 2, height / 2 + 80, 'TREASURE ROOM DISCOVERED!', {
        fontSize: '32px',
        fontFamily: 'monospace',
        color: '#FFD700',
        stroke: '#000000',
        strokeThickness: 2
      }).setOrigin(0.5);
      
      this.tweens.add({
        targets: treasureText,
        scale: { from: 0, to: 1.2 },
        duration: 500,
        ease: 'Bounce.easeOut'
      });
      
      // Flash golden
      this.cameras.main.flash(500, 255, 215, 0);
    });
    
    this.time.delayedCall(5000, () => {
      const spacePrompt = this.add.text(width / 2, height - 50, 'Press SPACE to enter the Treasure Room', {
        fontSize: '18px',
        fontFamily: 'monospace',
        color: '#ffffff'
      }).setOrigin(0.5);
      
      // Add blinking effect to make it clear it's interactive
      this.tweens.add({
        targets: spacePrompt,
        alpha: { from: 1, to: 0.3 },
        duration: 800,
        yoyo: true,
        repeat: -1
      });
      
      // SPACE listener active immediately when text appears
      const spaceKey = this.input.keyboard?.addKey('SPACE');
      spaceKey?.once('down', () => {
        // Save progress
        const saveData = GameManager.getInstance().saveSystem.getSaveData();
        if (saveData) {
          saveData.gameProgress = 90; // Not quite 100% yet!
          GameManager.getInstance().saveSystem.saveGame();
        }
        
        // Stop music and enter the treasure room with the TRUE demon king!
        DemonKingMusic.stop();
        this.scene.start('TreasureRoomScene');
      });
    });
  }
  
  private updateHeroHealthBar() {
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (saveData) {
      const hpPercent = Math.max(0, saveData.heroHealth / saveData.maxHealth);
      this.heroHealthBar.width = 196 * hpPercent;
      this.heroHealthText.setText(`${saveData.heroHealth}/${saveData.maxHealth}`);
    }
  }
  
  private handleHeroDefeat() {
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (!saveData) return;
    
    const { width, height } = this.cameras.main;
    
    if (!saveData.momsLunchUsed) {
      // Mom's lunch saves the day! (Keep music playing)
      
      const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.95);
      const defeatText = this.add.text(width / 2, height / 2 - 50, 'YOU LOSE!', {
        fontSize: '72px',
        fontFamily: 'monospace',
        color: '#ff0000',
        stroke: '#000000',
        strokeThickness: 4
      }).setOrigin(0.5);
      
      this.cameras.main.shake(500, 0.03);
      
      this.time.delayedCall(5000, () => {
        defeatText.setText('Just kidding!');
        defeatText.setColor('#ffff00');
        defeatText.setFontSize('48px');
        
        const lunchText = this.add.text(width / 2, height / 2 + 30, "Your mom's lunch saved you!", {
          fontSize: '28px',
          fontFamily: 'monospace',
          color: '#90EE90',
          stroke: '#000000',
          strokeThickness: 2
        }).setOrigin(0.5);
        
        const lunchEmoji = this.add.text(width / 2, height / 2 + 80, '🍱', {
          fontSize: '64px'
        }).setOrigin(0.5);
        
        const momText = this.add.text(width / 2, height / 2 + 140, '"I knew you\'d need this!" - Mom', {
          fontSize: '18px',
          fontFamily: 'monospace',
          color: '#ffccff',
          stroke: '#000000',
          strokeThickness: 1
        }).setOrigin(0.5);
        
        // Restore health
        saveData.heroHealth = saveData.maxHealth;
        saveData.momsLunchUsed = true;
        GameManager.getInstance().saveSystem.saveGame();
        this.updateHeroHealthBar();
        
        // Continue battle
        this.time.delayedCall(4000, () => {
          overlay.destroy();
          defeatText.destroy();
          lunchText.destroy();
          lunchEmoji.destroy();
          momText.destroy();
          // Music already playing, just continue combat
          this.beginCombat();
        });
      });
    } else {
      // Real defeat - only stop music on actual game over
      DemonKingMusic.stop();
      this.add.text(width / 2, height / 2, 'GAME OVER', {
        fontSize: '72px',
        fontFamily: 'monospace',
        color: '#ff0000',
        stroke: '#000000',
        strokeThickness: 4
      }).setOrigin(0.5);
      
      this.add.text(width / 2, height / 2 + 60, 'The Demon King has won...', {
        fontSize: '24px',
        fontFamily: 'monospace',
        color: '#aaaaaa'
      }).setOrigin(0.5);
      
      this.time.delayedCall(3000, () => {
        this.scene.start('MainMenuScene');
      });
    }
  }
}