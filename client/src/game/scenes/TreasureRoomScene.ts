import Phaser from 'phaser';
import { GameManager } from '../GameManager';
import { DemonKingMusic } from '../audio/DemonKingMusic';

export class TreasureRoomScene extends Phaser.Scene {
  private lordFrontiusSprite!: Phaser.GameObjects.Sprite;
  private sirJavianSprite!: Phaser.GameObjects.Sprite;
  private dialogText!: Phaser.GameObjects.Text;
  private phase = 0;
  private bossHP = 2000;
  private maxHP = 2000;
  private heroHealthBar!: Phaser.GameObjects.Rectangle;
  private heroHealthText!: Phaser.GameObjects.Text;
  private inBattle = false;

  constructor() {
    super({ key: 'TreasureRoomScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    
    // Golden treasure room background
    this.cameras.main.setBackgroundColor('#FFD700');
    
    // Add treasure piles
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      const coin = this.add.circle(x, y, 8, 0xFFFF00, 1);
      coin.setStrokeStyle(2, 0xFF8800);
      this.tweens.add({
        targets: coin,
        scale: { from: 1, to: 1.2 },
        duration: 1000 + Math.random() * 1000,
        yoyo: true,
        repeat: -1
      });
    }
    
    // Create Lord Frontius (blonde hair, white suit, calculating smile)
    this.lordFrontiusSprite = this.add.sprite(width / 2 - 50, 180, 'enemies', 0);
    this.lordFrontiusSprite.setScale(3);
    this.lordFrontiusSprite.setTint(0xFFFFAA); // Blonde tint
    
    // Create Sir Javian (dark-haired knight)
    this.sirJavianSprite = this.add.sprite(width / 2 + 50, 180, 'enemies', 1);
    this.sirJavianSprite.setScale(3);
    this.sirJavianSprite.setTint(0x333366); // Dark blue knight
    
    // Add floating effect to both
    this.tweens.add({
      targets: [this.lordFrontiusSprite, this.sirJavianSprite],
      y: '+=10',
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Boss HP Bar
    this.add.text(width / 2, 50, 'LORD FRONTIUS', {
      fontSize: '28px',
      fontFamily: 'monospace',
      color: '#000000',
      stroke: '#FFFFFF',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    const hpBarBg = this.add.rectangle(width / 2, 80, 400, 25, 0x333333);
    const hpBar = this.add.rectangle(width / 2, 80, 390, 20, 0xFF00FF);
    hpBar.name = 'bossHP';
    
    // Hero Health Bar
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    const heroHealth = saveData?.heroHealth || 100;
    const heroMaxHealth = saveData?.maxHealth || 100;
    
    this.add.text(16, 16, 'HERO HEALTH', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#000000',
      stroke: '#FFFFFF',
      strokeThickness: 2
    });
    
    const heroHealthBg = this.add.rectangle(16, 40, 200, 20, 0x333333).setOrigin(0, 0.5);
    this.heroHealthBar = this.add.rectangle(18, 40, (196 * heroHealth / heroMaxHealth), 16, 0xff3333).setOrigin(0, 0.5);
    this.heroHealthText = this.add.text(120, 40, `${heroHealth}/${heroMaxHealth}`, {
      fontSize: '14px',
      fontFamily: 'monospace',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 1
    }).setOrigin(0.5);
    
    // Dialog box
    const dialogBg = this.add.rectangle(width / 2, height - 100, width - 40, 120, 0x000000, 0.9);
    dialogBg.setStrokeStyle(2, 0xFFD700);
    
    this.dialogText = this.add.text(width / 2, height - 100, '', {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#FFFFFF',
      align: 'center',
      wordWrap: { width: width - 100 }
    }).setOrigin(0.5);
    
    // Start the true battle sequence
    this.startTrueBattle();
  }

  private startTrueBattle() {
    const dialogs = [
      "LORD FRONTIUS: Oh? You defeated that amateur demon king?",
      "LORD FRONTIUS: How amusing! That was merely my estate's security guard.",
      "SIR JAVIAN: My lord, shall I dispose of this intruder?",
      "LORD FRONTIUS: No, Javian. I'll handle this personally.",
      "LORD FRONTIUS: I am the TRUE Demon King - Lord Frontius, Master of Estates!",
      "LORD FRONTIUS: I've developed this entire demon realm into prime real estate!",
      "SIR JAVIAN: My lord's business acumen is unmatched!",
      "LORD FRONTIUS: Now, let's negotiate... with VIOLENCE!"
    ];

    let dialogIndex = 0;
    this.dialogText.setText(dialogs[dialogIndex]);
    
    // Play epic music
    DemonKingMusic.play(0.7);
    
    const timer = this.time.addEvent({
      delay: 2500,
      callback: () => {
        dialogIndex++;
        if (dialogIndex < dialogs.length) {
          this.dialogText.setText(dialogs[dialogIndex]);
          
          // Make the speaker bounce
          if (dialogs[dialogIndex].startsWith('LORD')) {
            this.tweens.add({
              targets: this.lordFrontiusSprite,
              scale: 3.5,
              duration: 200,
              yoyo: true
            });
          } else if (dialogs[dialogIndex].startsWith('SIR')) {
            this.tweens.add({
              targets: this.sirJavianSprite,
              scale: 3.5,
              duration: 200,
              yoyo: true
            });
          }
        } else {
          timer.destroy();
          this.beginTrueCombat();
        }
      },
      repeat: dialogs.length - 1
    });
  }

  private beginTrueCombat() {
    this.inBattle = true;
    this.dialogText.setText('The TRUE final battle begins! Press SPACE to attack!');
    
    // Ultimate cheat: Press L to win instantly (for Lloyd)
    this.input.keyboard?.once('keydown-L', () => {
      this.dialogText.setText('*Estate Development Reversal Technique!*');
      this.bossHP = 0;
      this.updateBossHP();
      this.cameras.main.flash(1000, 255, 215, 0);
      this.time.delayedCall(1000, () => {
        this.defeatTrueDemonKing();
      });
    });
    
    this.input.keyboard?.once('keydown-SPACE', () => {
      this.performAttack();
    });
  }

  private performAttack() {
    // Player attacks
    const damage = 100 + Math.floor(Math.random() * 50);
    this.bossHP -= damage;
    this.updateBossHP();
    
    // Flash effect
    this.cameras.main.flash(200, 255, 255, 255);
    
    if (this.bossHP <= 0) {
      this.defeatTrueDemonKing();
    } else {
      this.bossCounterAttack();
    }
  }

  private bossCounterAttack() {
    this.phase++;
    
    const attacks = [
      "LORD FRONTIUS: Behold my Construction Magic!",
      "SIR JAVIAN: My blade protects Lord Frontius!",
      "LORD FRONTIUS: Estate Expansion Technique!",
      "LORD FRONTIUS: Compound Interest Attack!"
    ];
    
    this.dialogText.setText(attacks[this.phase % attacks.length]);
    
    // Both bosses attack with combo
    const { width, height } = this.cameras.main;
    
    // Lord Frontius shoots golden coins
    for (let i = 0; i < 8; i++) {
      this.time.delayedCall(i * 150, () => {
        const coin = this.add.circle(this.lordFrontiusSprite.x, this.lordFrontiusSprite.y, 15, 0xFFD700);
        this.tweens.add({
          targets: coin,
          x: Math.random() * width,
          y: height - 200 + Math.random() * 150,
          scale: 2,
          alpha: 0,
          duration: 800,
          onComplete: () => coin.destroy()
        });
      });
    }
    
    // Sir Javian slashes
    const slash = this.add.rectangle(width / 2, height - 200, width, 5, 0x6666FF, 0.8);
    this.tweens.add({
      targets: slash,
      scaleY: 20,
      alpha: 0,
      duration: 300,
      onComplete: () => slash.destroy()
    });
    
    // Damage hero
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (saveData) {
      const damage = 30 + Math.floor(Math.random() * 20);
      saveData.heroHealth = Math.max(0, saveData.heroHealth - damage);
      GameManager.getInstance().saveSystem.saveGame();
      this.updateHeroHealthBar();
      
      if (saveData.heroHealth <= 0) {
        this.handleHeroDefeat();
        return;
      }
    }
    
    this.cameras.main.shake(500, 0.03);
    
    this.time.delayedCall(2000, () => {
      if (this.inBattle) {
        this.beginTrueCombat();
      }
    });
  }

  private updateBossHP() {
    const hpBar = this.children.getByName('bossHP') as Phaser.GameObjects.Rectangle;
    if (hpBar) {
      const hpPercent = Math.max(0, this.bossHP / this.maxHP);
      hpBar.width = 390 * hpPercent;
    }
  }

  private updateHeroHealthBar() {
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (saveData) {
      const hpPercent = Math.max(0, saveData.heroHealth / saveData.maxHealth);
      this.heroHealthBar.width = 196 * hpPercent;
      this.heroHealthText.setText(`${saveData.heroHealth}/${saveData.maxHealth}`);
    }
  }

  private defeatTrueDemonKing() {
    this.inBattle = false;
    DemonKingMusic.stop();
    
    // Epic defeat sequence
    this.dialogText.setText("LORD FRONTIUS: Impossible! My real estate empire!");
    
    this.tweens.add({
      targets: this.lordFrontiusSprite,
      scale: 0,
      rotation: Math.PI * 6,
      alpha: 0,
      duration: 2000
    });
    
    this.time.delayedCall(500, () => {
      this.dialogText.setText("SIR JAVIAN: My lord! Noooo!");
      this.tweens.add({
        targets: this.sirJavianSprite,
        scale: 0,
        rotation: -Math.PI * 6,
        alpha: 0,
        duration: 2000
      });
    });
    
    this.cameras.main.flash(2000, 255, 255, 255);
    
    this.time.delayedCall(3000, () => {
      this.showTrueVictory();
    });
  }

  private showTrueVictory() {
    const { width, height } = this.cameras.main;
    
    // Clear everything
    this.children.removeAll();
    this.cameras.main.setBackgroundColor('#87CEEB');
    
    // Confetti effect
    for (let i = 0; i < 50; i++) {
      this.time.delayedCall(i * 50, () => {
        const colors = [0xFF0000, 0x00FF00, 0x0000FF, 0xFFFF00, 0xFF00FF];
        const confetti = this.add.circle(
          Math.random() * width,
          -20,
          5,
          colors[Math.floor(Math.random() * colors.length)]
        );
        this.tweens.add({
          targets: confetti,
          y: height + 20,
          x: confetti.x + (Math.random() - 0.5) * 100,
          rotation: Math.PI * 4,
          duration: 2000 + Math.random() * 1000,
          onComplete: () => confetti.destroy()
        });
      });
    }
    
    const victoryText = this.add.text(width / 2, height / 2 - 100, 'TRUE VICTORY!', {
      fontSize: '64px',
      fontFamily: 'monospace',
      color: '#FFD700',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);
    
    this.add.text(width / 2, height / 2, 'You defeated the TRUE Demon King!', {
      fontSize: '24px',
      fontFamily: 'monospace',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);
    
    this.add.text(width / 2, height / 2 + 40, 'Lord Frontius and Sir Javian have been vanquished!', {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    
    this.add.text(width / 2, height / 2 + 80, 'Ember Vale is truly saved!', {
      fontSize: '24px',
      fontFamily: 'monospace',
      color: '#90EE90',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);
    
    this.add.text(width / 2, height - 50, 'Press SPACE to return home as a true hero', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#FFFFFF'
    }).setOrigin(0.5);
    
    // Pulse the victory text
    this.tweens.add({
      targets: victoryText,
      scale: 1.2,
      duration: 1000,
      yoyo: true,
      repeat: -1
    });
    
    this.input.keyboard?.once('keydown-SPACE', () => {
      // Return to overworld as the ultimate hero
      const saveData = GameManager.getInstance().saveSystem.getSaveData();
      if (saveData) {
        saveData.trueDemonKingDefeated = true;
        GameManager.getInstance().saveSystem.saveGame();
      }
      this.scene.start('OverworldScene');
    });
  }

  private handleHeroDefeat() {
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (!saveData) return;
    
    const { width, height } = this.cameras.main;
    
    if (!saveData.momsLunchUsed) {
      // Mom's lunch still works here!
      this.inBattle = false;
      DemonKingMusic.stop();
      
      const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.95);
      const defeatText = this.add.text(width / 2, height / 2 - 50, 'YOU LOSE!', {
        fontSize: '72px',
        fontFamily: 'monospace',
        color: '#ff0000',
        stroke: '#000000',
        strokeThickness: 4
      }).setOrigin(0.5);
      
      this.cameras.main.shake(500, 0.03);
      
      this.time.delayedCall(2500, () => {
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
        
        const momText = this.add.text(width / 2, height / 2 + 140, '"Even against the TRUE demon king!" - Mom', {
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
          DemonKingMusic.play(0.7);
          this.inBattle = true;
          this.beginTrueCombat();
        });
      });
    } else {
      // Real game over
      this.inBattle = false;
      DemonKingMusic.stop();
      this.add.text(width / 2, height / 2, 'GAME OVER', {
        fontSize: '72px',
        fontFamily: 'monospace',
        color: '#ff0000',
        stroke: '#000000',
        strokeThickness: 4
      }).setOrigin(0.5);
      
      this.add.text(width / 2, height / 2 + 60, 'The TRUE Demon King wins...', {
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