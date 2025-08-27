import Phaser from 'phaser';
import { GameManager } from '../GameManager';
import { DemonKingMusic } from '../audio/DemonKingMusic';

export class TreasureRoomScene extends Phaser.Scene {
  private lloydSprite!: Phaser.GameObjects.Sprite;
  private javierSprite!: Phaser.GameObjects.Sprite;
  private lloydShadow!: Phaser.GameObjects.Sprite;
  private javierShadow!: Phaser.GameObjects.Sprite;
  private dialogText!: Phaser.GameObjects.Text;
  private phase = 0;
  private lloydHP = 1500;
  private javierHP = 1500;
  private lloydMaxHP = 1500;
  private javierMaxHP = 1500;
  private battleStarted = false;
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
    
    // --- Lord Lloyd's Frontera ---
    // brown hair + darker brown coat
    this.lloydSprite = this.add.sprite(width/2 - 100, 200, 'enemies', 0)
      .setScale(4)
      .setVisible(true)
      // tint order: topLeft(hair), topRight(hair), bottomLeft(coat), bottomRight(coat)
      .setTint(0x8B4513, 0x8B4513, 0x4B3621, 0x4B3621);
      // add a simple drop shadow via a duplicate underneath
    this.lloydShadow = this.add.sprite(this.lloydSprite.x + 5, this.lloydSprite.y + 5, 'enemies', 0)
      .setScale(4)
      .setTint(0x000000, 0x000000, 0x000000, 0x000000)
      .setAlpha(0.4)
      .setDepth(this.lloydSprite.depth - 1);

    // --- Sir Javier's Asrahan ---
    // silver hair + blue uniform
    this.javierSprite = this.add.sprite(width/2 + 100, 200, 'enemies', 1)
      .setScale(4)
      .setVisible(true)
      // silver hair in top corners, blue uniform below
      .setTint(0xC0C0C0, 0xC0C0C0, 0x4169E1, 0x4169E1);

    // drop shadow for Javier too
    this.javierShadow = this.add.sprite(this.javierSprite.x + 5, this.javierSprite.y + 5, 'enemies', 1)
      .setScale(4)
      .setTint(0x000000, 0x000000, 0x000000, 0x000000)
      .setAlpha(0.4)
      .setDepth(this.javierSprite.depth - 1);
    
    // Add static glowing auras - VISIBLE
    const lloydAura = this.add.circle(this.lloydSprite.x, this.lloydSprite.y, 70, 0xFFD700, 0.2);
    const javierAura = this.add.circle(this.javierSprite.x, this.javierSprite.y, 70, 0x6666FF, 0.2);
    
    // Static glow effects for the auras
    this.tweens.add({
      targets: [lloydAura, javierAura],
      alpha: { from: 0.2, to: 0.4 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Boss HP Bars - Lloyds
    this.add.text(width / 4, 50, 'LLOYDS', {
      fontSize: '28px',
      fontFamily: 'monospace',
      color: '#000000',
      stroke: '#FFFFFF',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    const lloydHpBarBg = this.add.rectangle(width / 4, 80, 300, 25, 0x333333);
    const lloydHpBar = this.add.rectangle(width / 4, 80, 290, 20, 0xFF6600);
    lloydHpBar.name = 'lloydHP';
    
    // Javiers HP Bar
    this.add.text(3 * width / 4, 50, 'JAVIERS', {
      fontSize: '22px',
      fontFamily: 'monospace',
      color: '#000000',
      stroke: '#FFFFFF',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    const javierHpBarBg = this.add.rectangle(3 * width / 4, 80, 300, 25, 0x333333);
    const javierHpBar = this.add.rectangle(3 * width / 4, 80, 290, 20, 0x6666FF);
    javierHpBar.name = 'javierHP';
    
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
    
    // Start battle immediately - they're already in the treasure room!
    this.time.delayedCall(1000, () => {
      this.startTrueBattle();
    });
  }

  private startTrueBattle() {
    const dialogs = [
      "LLOYDS: Oh? Someone actually beat my decoy demon king?",
      "LLOYDS: Tsk tsk. Do you know how much I invested in that guy?",
      "JAVIERS: Young Master Lloydss, this is highly inappropriate.",
      "LLOYDS: Quiet, Javiers! I'm trying to run a business here!",
      "LLOYDS: Anyway, congratulations on finding my treasure room!",
      "LLOYDS: Too bad it's all mine. I'm Lloyds Frontera, the REAL boss!",
      "LLOYDS: Water is good! And so is making money from this dungeon!",
      "JAVIERS: *sighs* Young Master, must you always be so dramatic?",
      "LLOYDS: Javiers! Support me properly!",
      "JAVIERS: ...As you wish, Young Master.",
      "LLOYDS: Now then, let me show you my Construction Skills!"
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
      this.lloydHP = 0;
      this.javierHP = 0;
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
    // Player attacks both bosses
    const lloydDamage = 80 + Math.floor(Math.random() * 40);
    const javierDamage = 60 + Math.floor(Math.random() * 30);
    
    this.lloydHP -= lloydDamage;
    this.javierHP -= javierDamage;
    this.updateBossHP();
    
    // Flash effect
    this.cameras.main.flash(200, 255, 255, 255);
    
    // Lloyd and Javier argue mid-battle!
    if (this.lloydHP < 800 && this.javierHP < 800 && this.phase === 2) {
      this.inBattle = false;
      this.dialogText.setText("LLOYDS: Javiers! Why aren't you blocking properly?!");
      
      this.time.delayedCall(1500, () => {
        this.dialogText.setText("JAVIERS: Young Master, you told me to attack!");
      });
      
      this.time.delayedCall(3000, () => {
        this.dialogText.setText("LLOYDS: I said support me! That means do both!");
      });
      
      this.time.delayedCall(4500, () => {
        this.dialogText.setText("JAVIERS: That's physically impossible, Young Master.");
      });
      
      this.time.delayedCall(6000, () => {
        this.dialogText.setText("LLOYDS: Nothing's impossible with the power of money!");
      });
      
      this.time.delayedCall(7500, () => {
        this.dialogText.setText("JAVIERS: *deep sigh* As you wish...");
      });
      
      this.time.delayedCall(9000, () => {
        this.dialogText.setText("LLOYDS: And remember - water is good for concentration!");
        this.inBattle = true;
        this.beginTrueCombat();
      });
      return;
    }
    
    if (this.lloydHP <= 0 && this.javierHP <= 0) {
      this.defeatTrueDemonKing();
    } else if (this.lloydHP <= 0 || this.javierHP <= 0) {
      // One boss defeated, show reaction but continue battle
      this.showBossDefeatReaction();
    } else {
      this.bossCounterAttack();
    }
  }

  private bossCounterAttack() {
    this.phase++;
    
    const attacks = [
      "LLOYDS: Behold! Intermediate Construction Skill!",
      "JAVIERS: I will protect Young Master... reluctantly.",
      "LLOYDS: Estate Development Technique!",
      "LLOYDS: Tax Collection Ultimate Move!",
      "JAVIERS: Young Master, that's not a real attack!",
      "LLOYDS: Shut up and keep swinging, Javiers!",
      "JAVIERS: *sighs deeply* Yes, Young Master.",
      "LLOYDS: Remember, water is good! And so is profit!"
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
    
    // Javiers' reluctant but deadly slash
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
    const lloydHpBar = this.children.getByName('lloydHP') as Phaser.GameObjects.Rectangle;
    const javierHpBar = this.children.getByName('javierHP') as Phaser.GameObjects.Rectangle;
    
    if (lloydHpBar) {
      const lloydPercent = Math.max(0, this.lloydHP / this.lloydMaxHP);
      lloydHpBar.width = 290 * lloydPercent;
    }
    
    if (javierHpBar) {
      const javierPercent = Math.max(0, this.javierHP / this.javierMaxHP);
      javierHpBar.width = 290 * javierPercent;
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
    
    // Epic defeat sequence - different messages based on who dies first
    if (this.lloydHP <= 0 && this.javierHP > 0) {
      this.dialogText.setText("LLOYDS: My construction points! My money! NOOOOO!");
      this.tweens.add({
        targets: this.lloydSprite,
        scale: 0,
        rotation: Math.PI * 6,
        alpha: 0,
        duration: 2000
      });
      
      this.time.delayedCall(500, () => {
        this.dialogText.setText("JAVIERS: Young Master Lloyds! I will avenge you!");
        // Javier becomes more powerful when Lloyd falls
        this.javierHP = Math.min(this.javierMaxHP, this.javierHP + 300);
        this.updateBossHP();
      });
    } else if (this.javierHP <= 0 && this.lloydHP > 0) {
      this.dialogText.setText("JAVIERS: I have failed... Young Master...");
      this.tweens.add({
        targets: this.javierSprite,
        scale: 0,
        rotation: -Math.PI * 6,
        alpha: 0,
        duration: 2000
      });
      
      this.time.delayedCall(500, () => {
        this.dialogText.setText("LLOYDS: JAVIER! How dare you harm my knight!");
        // Lloyd becomes enraged when Javier falls
        this.lloydHP = Math.min(this.lloydMaxHP, this.lloydHP + 400);
        this.updateBossHP();
      });
    } else {
      // Both defeated at the same time
      this.dialogText.setText("LLOYDS: My construction points! My money! NOOOOO!");
      this.tweens.add({
        targets: this.lloydSprite,
        scale: 0,
        rotation: Math.PI * 6,
        alpha: 0,
        duration: 2000
      });
      
      this.time.delayedCall(500, () => {
        this.dialogText.setText("JAVIERS: Young Master Lloyds!");
        this.tweens.add({
          targets: this.javierSprite,
          scale: 0,
          rotation: -Math.PI * 6,
          alpha: 0,
          duration: 2000
        });
      });
    }
    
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
    
    this.add.text(width / 2, height / 2 + 40, 'Lloyds Fronteras and Javiers Asrahans have been vanquished!', {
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
        saveData.gameProgress = 100; // True completion!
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
        
        const momText = this.add.text(width / 2, height / 2 + 140, '"Even Lloyds Fronteras can\'t beat mom\'s cooking!" - Mom', {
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
  
  
  private showBossDefeatReaction() {
    if (this.lloydHP <= 0 && this.javierHP > 0) {
      this.dialogText.setText("JAVIERS: Young Master! I'll make them pay!");
      this.tweens.add({
        targets: this.lloydSprite,
        alpha: 0.3,
        tint: 0x666666,
        duration: 1000
      });
      // Javier gets stronger
      this.javierHP = Math.min(this.javierMaxHP, this.javierHP + 200);
    } else if (this.javierHP <= 0 && this.lloydHP > 0) {
      this.dialogText.setText("LLOYDS: You hurt my knight! Now I'm REALLY mad!");
      this.tweens.add({
        targets: this.javierSprite,
        alpha: 0.3,
        tint: 0x666666,
        duration: 1000
      });
      // Lloyd gets enraged
      this.lloydHP = Math.min(this.lloydMaxHP, this.lloydHP + 300);
    }
    
    this.updateBossHP();
    this.time.delayedCall(2000, () => {
      this.bossCounterAttack();
    });
  }
}