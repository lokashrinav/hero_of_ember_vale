import Phaser from 'phaser';
import { GameManager } from '../GameManager';
import { DemonKingMusic } from '../audio/DemonKingMusic';

export class TreasureRoomScene extends Phaser.Scene {
  private lloydSprite!: Phaser.GameObjects.Sprite;
  private javierSprite!: Phaser.GameObjects.Sprite;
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
    
    // Create Lloyd Frontera (blonde hair, calculating smile)
    this.lloydSprite = this.add.sprite(width / 2 - 50, 180, 'enemies', 0);
    this.lloydSprite.setScale(3);
    this.lloydSprite.setTint(0xFFFFAA); // Blonde tint
    
    // Create Javier Asrahan (silver-haired knight)
    this.javierSprite = this.add.sprite(width / 2 + 50, 180, 'enemies', 1);
    this.javierSprite.setScale(3);
    this.javierSprite.setTint(0xC0C0C0); // Silver hair
    
    // Add floating effect to both
    this.tweens.add({
      targets: [this.lloydSprite, this.javierSprite],
      y: '+=10',
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Boss HP Bar
    this.add.text(width / 2, 50, 'LLOYD FRONTERA', {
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
      "LLOYD: Oh? Someone actually beat my decoy demon king?",
      "LLOYD: Tsk tsk. Do you know how much I invested in that guy?",
      "JAVIER: Young Master Lloyd, this is highly inappropriate.",
      "LLOYD: Quiet, Javier! I'm trying to run a business here!",
      "LLOYD: Anyway, congratulations on finding my treasure room!",
      "LLOYD: Too bad it's all mine. I'm Lloyd Frontera, the REAL boss!",
      "LLOYD: Water is good! And so is making money from this dungeon!",
      "JAVIER: *sighs* Young Master, must you always be so dramatic?",
      "LLOYD: Javier! Support me properly!",
      "JAVIER: ...As you wish, Young Master.",
      "LLOYD: Now then, let me show you my Construction Skills!"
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
          if (dialogs[dialogIndex].startsWith('LLOYD')) {
            this.tweens.add({
              targets: this.lloydSprite,
              scale: 3.5,
              duration: 200,
              yoyo: true
            });
          } else if (dialogs[dialogIndex].startsWith('JAVIER')) {
            this.tweens.add({
              targets: this.javierSprite,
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
      this.dialogText.setText('*RP System Activated: Maximum Construction Points!*');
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
    
    // Lloyd and Javier argue mid-battle!
    if (this.bossHP < 1000 && this.bossHP > 800 && this.phase === 2) {
      this.inBattle = false;
      this.dialogText.setText("LLOYD: Javier! Why aren't you blocking properly?!");
      
      this.time.delayedCall(1500, () => {
        this.dialogText.setText("JAVIER: Young Master, you told me to attack!");
      });
      
      this.time.delayedCall(3000, () => {
        this.dialogText.setText("LLOYD: I said support me! That means do both!");
      });
      
      this.time.delayedCall(4500, () => {
        this.dialogText.setText("JAVIER: That's physically impossible, Young Master.");
      });
      
      this.time.delayedCall(6000, () => {
        this.dialogText.setText("LLOYD: Nothing's impossible with the power of money!");
      });
      
      this.time.delayedCall(7500, () => {
        this.dialogText.setText("JAVIER: *deep sigh* As you wish...");
      });
      
      this.time.delayedCall(9000, () => {
        this.dialogText.setText("LLOYD: And remember - water is good for concentration!");
        this.inBattle = true;
        this.beginTrueCombat();
      });
      return;
    }
    
    if (this.bossHP <= 0) {
      this.defeatTrueDemonKing();
    } else {
      this.bossCounterAttack();
    }
  }

  private bossCounterAttack() {
    this.phase++;
    
    const attacks = [
      "LLOYD: Behold! Intermediate Construction Skill!",
      "JAVIER: I will protect Young Master... reluctantly.",
      "LLOYD: Estate Development Technique!",
      "LLOYD: Tax Collection Ultimate Move!",
      "JAVIER: Young Master, that's not a real attack!",
      "LLOYD: Shut up and keep swinging, Javier!",
      "JAVIER: *sighs deeply* Yes, Young Master.",
      "LLOYD: Remember, water is good! And so is profit!"
    ];
    
    this.dialogText.setText(attacks[this.phase % attacks.length]);
    
    // Both bosses attack with combo
    const { width, height } = this.cameras.main;
    
    // Lloyd shoots golden coins (his precious money!)
    for (let i = 0; i < 8; i++) {
      this.time.delayedCall(i * 150, () => {
        const coin = this.add.circle(this.lloydSprite.x, this.lloydSprite.y, 15, 0xFFD700);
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
    
    // Javier's reluctant but deadly slash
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
    this.dialogText.setText("LLOYD: My construction points! My money! NOOOOO!");
    
    this.tweens.add({
      targets: this.lloydSprite,
      scale: 0,
      rotation: Math.PI * 6,
      alpha: 0,
      duration: 2000
    });
    
    this.time.delayedCall(500, () => {
      this.dialogText.setText("JAVIER: Young Master Lloyd!");
      this.tweens.add({
        targets: this.javierSprite,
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
    
    this.add.text(width / 2, height / 2 + 40, 'Lloyd Frontera and Javier Asrahan have been vanquished!', {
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
        
        const momText = this.add.text(width / 2, height / 2 + 140, '"Even Lloyd Frontera can\'t beat mom\'s cooking!" - Mom', {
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