import Phaser from 'phaser';
import { GameManager } from '../GameManager';
import { DemonKingMusic } from '../audio/DemonKingMusic';
import { SPIRITS_DATA } from '../data/GameData';

export class TreasureRoomScene extends Phaser.Scene {
  private waterSprite!: Phaser.GameObjects.Sprite;
  private knightSprite!: Phaser.GameObjects.Sprite;
  private waterShadow!: Phaser.GameObjects.Sprite;
  private knightShadow!: Phaser.GameObjects.Sprite;
  private dialogText!: Phaser.GameObjects.Text;
  private phase = 0;
  private waterHP = 1500;
  private knightHP = 1500;
  private waterMaxHP = 1500;
  private knightMaxHP = 1500;
  private battleStarted = false;
  private heroHealthBar!: Phaser.GameObjects.Rectangle;
  private heroHealthText!: Phaser.GameObjects.Text;
  private inBattle = false;
  private spiritButtons: Phaser.GameObjects.Text[] = [];
  private isPlayerTurn = true;
  private playerSpirits: any[] = [];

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
    
    // --- Water Lord --- Using custom sprite at index 7
    this.waterSprite = this.add.sprite(width/2 - 100, 200, 'enemies', 7)
      .setScale(4)
      .setVisible(true);
      // add a simple drop shadow via a duplicate underneath
    this.waterShadow = this.add.sprite(this.waterSprite.x + 5, this.waterSprite.y + 5, 'enemies', 7)
      .setScale(4)
      .setTint(0x000000, 0x000000, 0x000000, 0x000000)
      .setAlpha(0.4)
      .setDepth(this.waterSprite.depth - 1);

    // --- The Knight --- Using custom sprite at index 6
    this.knightSprite = this.add.sprite(width/2 + 100, 200, 'enemies', 6)
      .setScale(4)
      .setVisible(true);

    // drop shadow for Knight too
    this.knightShadow = this.add.sprite(this.knightSprite.x + 5, this.knightSprite.y + 5, 'enemies', 6)
      .setScale(4)
      .setTint(0x000000, 0x000000, 0x000000, 0x000000)
      .setAlpha(0.4)
      .setDepth(this.knightSprite.depth - 1);
    
    // Add static glowing auras - VISIBLE
    const waterAura = this.add.circle(this.waterSprite.x, this.waterSprite.y, 70, 0xFFD700, 0.2);
    const knightAura = this.add.circle(this.knightSprite.x, this.knightSprite.y, 70, 0x6666FF, 0.2);
    
    // Static glow effects for the auras
    this.tweens.add({
      targets: [waterAura, knightAura],
      alpha: { from: 0.2, to: 0.4 },
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
    
    // Boss HP Bars - Water
    this.add.text(width / 4, 50, 'WATER', {
      fontSize: '28px',
      fontFamily: 'monospace',
      color: '#000000',
      stroke: '#FFFFFF',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    const waterHpBarBg = this.add.rectangle(width / 4, 80, 300, 25, 0x333333);
    const waterHpBar = this.add.rectangle(width / 4, 80, 290, 20, 0xFF6600);
    waterHpBar.name = 'waterHP';
    
    // Knight HP Bar
    this.add.text(3 * width / 4, 50, 'KNIGHT', {
      fontSize: '22px',
      fontFamily: 'monospace',
      color: '#000000',
      stroke: '#FFFFFF',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    const knightHpBarBg = this.add.rectangle(3 * width / 4, 80, 300, 25, 0x333333);
    const knightHpBar = this.add.rectangle(3 * width / 4, 80, 290, 20, 0x6666FF);
    knightHpBar.name = 'knightHP';
    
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

  private createSpiritUI() {
    const { width, height } = this.cameras.main;
    
    // Clear old buttons
    this.spiritButtons.forEach(btn => btn.destroy());
    this.spiritButtons = [];
    
    // Display all spirits in a row at the bottom
    const uiY = height - 150;
    const spiritsPerRow = 5;
    const spacing = 10;
    
    // Show spirit status
    this.playerSpirits.forEach((spirit, index) => {
      const row = Math.floor(index / spiritsPerRow);
      const col = index % spiritsPerRow;
      const x = 100 + col * 110;
      const y = uiY + row * 50;
      
      // Spirit status text
      const statusText = this.add.text(x, y, 
        `${spirit.name}\nHP: ${spirit.currentHp}/${spirit.hp}`, {
        fontSize: '11px',
        fontFamily: 'monospace',
        color: spirit.currentHp > 0 ? '#90EE90' : '#ff6666',
        align: 'center',
        stroke: '#000000',
        strokeThickness: 1
      }).setOrigin(0.5);
      
      this.spiritButtons.push(statusText);
    });
    
    // Create single ATTACK button that uses all spirits
    const attackBtn = this.add.rectangle(width / 2, height - 40, 200, 50, 0xFF4444, 0.9);
    attackBtn.setStrokeStyle(3, 0xFFFFFF);
    attackBtn.setInteractive();
    
    const attackText = this.add.text(width / 2, height - 40, 'ALL SPIRITS ATTACK!', {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#FFFFFF',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5);
    
    attackBtn.on('pointerdown', () => {
      if (this.isPlayerTurn && this.inBattle) {
        this.performAllSpiritsAttack();
      }
    });
    
    attackBtn.on('pointerover', () => {
      if (this.isPlayerTurn && this.inBattle) {
        attackBtn.setFillStyle(0xFF6666, 1);
        attackBtn.setScale(1.05);
      }
    });
    
    attackBtn.on('pointerout', () => {
      attackBtn.setFillStyle(0xFF4444, 0.9);
      attackBtn.setScale(1);
    });
  }
  
  private updateSpiritUI() {
    // Update spirit button texts with current HP
    this.spiritButtons.forEach((btn, index) => {
      if (index < this.playerSpirits.length) {
        const spirit = this.playerSpirits[index];
        btn.setText(`${spirit.name}\nHP: ${spirit.currentHp}/${spirit.hp}`);
        btn.setColor(spirit.currentHp > 0 ? '#ffffff' : '#888888');
      }
    });
  }
  
  private updateBattleText() {
    if (this.isPlayerTurn) {
      const aliveCount = this.playerSpirits.filter(s => s.currentHp > 0).length;
      this.dialogText.setText(`Press button to unleash all ${aliveCount} spirits at once!`);
    } else {
      this.dialogText.setText('Water and Knight are counterattacking!');
    }
  }

  private startTrueBattle() {
    const dialogs = [
      "WATER: Oh? Someone actually beat my decoy demon king?",
      "WATER: Tsk tsk. Do you know how much I invested in that guy?",
      "KNIGHT: Young Master Water, this is highly inappropriate.",
      "WATER: Quiet, Knight! I'm trying to run a business here!",
      "WATER: Anyway, congratulations on finding my treasure room!",
      "WATER: Too bad it's all mine. I'm Water, the REAL boss!",
      "WATER: Water is good! And so is making money from this dungeon!",
      "KNIGHT: *sighs* Young Master, must you always be so dramatic?",
      "WATER: Knight! Support me properly!",
      "KNIGHT: ...As you wish, Young Master.",
      "WATER: Now then, let me show you my construction skills!"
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
          if (dialogs[dialogIndex].startsWith('WATER')) {
            this.tweens.add({
              targets: this.waterSprite,
              scale: 3.5,
              duration: 200,
              yoyo: true
            });
          } else if (dialogs[dialogIndex].startsWith('KNIGHT')) {
            this.tweens.add({
              targets: this.knightSprite,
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
    this.isPlayerTurn = true;
    
    // Load player's collected spirits
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (saveData?.capturedSpirits) {
      // Use ALL captured spirits, not just party
      this.playerSpirits = saveData.capturedSpirits.map((spiritOrId: any) => {
        // Check if it's already a spirit object (from cheat) or just an ID
        if (typeof spiritOrId === 'object' && spiritOrId.name) {
          // It's already a full spirit object from the cheat
          return {
            ...spiritOrId,
            currentHp: spiritOrId.currentHp || spiritOrId.hp
          };
        } else {
          // It's an ID, need to look up the data
          const spiritData = SPIRITS_DATA[spiritOrId];
          return {
            ...spiritData,
            id: spiritOrId,
            currentHp: spiritData.hp
          };
        }
      });
    }
    
    this.createSpiritUI();
    this.updateBattleText();
    
    // Ultimate cheat: Press L to win instantly (for Water)
    this.input.keyboard?.once('keydown-L', () => {
      this.dialogText.setText('*System Activated: Maximum Water Power!*');
      this.waterHP = 0;
      this.knightHP = 0;
      this.updateBossHP();
      this.cameras.main.flash(1000, 255, 215, 0);
      this.time.delayedCall(1000, () => {
        this.defeatTrueDemonKing();
      });
    });
  }

  private performAllSpiritsAttack() {
    if (!this.isPlayerTurn) return;
    
    const aliveSpirits = this.playerSpirits.filter(s => s.currentHp > 0);
    if (aliveSpirits.length === 0) return;
    
    this.isPlayerTurn = false;
    
    // Calculate combined damage from ALL spirits
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    const lunchBoost = saveData?.hasLunchBoost ? 10 : 1; // 10x DAMAGE WITH LUNCH BOOST!
    
    console.log(`🍱 TREASURE ROOM ATTACK - Lunch Boost Active: ${saveData?.hasLunchBoost}, Multiplier: ${lunchBoost}x`);
    
    let totalWaterDamage = 0;
    let totalKnightDamage = 0;
    
    // Each spirit contributes damage
    aliveSpirits.forEach(spirit => {
      const baseDamage = spirit.attack * 2 * lunchBoost;
      const waterDmg = Math.floor(baseDamage + Math.random() * 20);
      const knightDmg = Math.floor(baseDamage * 0.9 + Math.random() * 15);
      
      console.log(`Spirit ${spirit.name}: Attack=${spirit.attack}, Base=${baseDamage}, Water Dmg=${waterDmg}, Knight Dmg=${knightDmg}`);
      
      totalWaterDamage += waterDmg;
      totalKnightDamage += knightDmg;
    });
    
    console.log(`🎯 TOTAL DAMAGE: Water=${totalWaterDamage}, Knight=${totalKnightDamage}`);
    
    // Apply all damage at once
    this.waterHP -= totalWaterDamage;
    this.knightHP -= totalKnightDamage;
    this.updateBossHP();
    
    // Epic combined attack animation
    this.dialogText.setText(`${aliveSpirits.length} spirits attack together! Massive damage!`);
    
    // Create visual effects for each spirit attacking
    const { width, height } = this.cameras.main;
    aliveSpirits.forEach((spirit, i) => {
      this.time.delayedCall(i * 100, () => {
        // Energy blast from bottom to bosses
        const blast = this.add.circle(
          100 + i * 100, 
          height - 100, 
          10, 
          [0xFF0000, 0x00FF00, 0x0000FF, 0xFFFF00, 0xFF00FF][i % 5]
        );
        
        this.tweens.add({
          targets: blast,
          x: i % 2 === 0 ? this.waterSprite.x : this.knightSprite.x,
          y: i % 2 === 0 ? this.waterSprite.y : this.knightSprite.y,
          scale: 3,
          alpha: 0,
          duration: 600,
          onComplete: () => blast.destroy()
        });
      });
    });
    
    // Epic flash for combined attack
    this.cameras.main.flash(500, 255, 255, 255);
    this.cameras.main.shake(300, 0.02);
    
    // Show damage numbers
    const dmgTextWater = this.add.text(this.waterSprite.x, this.waterSprite.y - 50, 
      `-${totalWaterDamage}`, {
      fontSize: '36px',
      fontFamily: 'monospace',
      color: '#FFFF00',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    const dmgTextKnight = this.add.text(this.knightSprite.x, this.knightSprite.y - 50, 
      `-${totalKnightDamage}`, {
      fontSize: '36px',
      fontFamily: 'monospace',
      color: '#FFFF00',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5);
    
    this.tweens.add({
      targets: [dmgTextWater, dmgTextKnight],
      y: '-=50',
      alpha: 0,
      duration: 1500,
      onComplete: () => {
        dmgTextWater.destroy();
        dmgTextKnight.destroy();
      }
    });
    
    // After attack completes, check boss response
    this.handleBossResponse();
  }
  
  private handleBossResponse() {
    // Check boss status after player attack
    this.time.delayedCall(1500, () => {
      // Water and Knight argue mid-battle!
      if (this.waterHP < 800 && this.knightHP < 800 && this.phase === 0) {
        this.phase = 1;
        this.inBattle = false;
        this.dialogText.setText("WATER: Knight! Why aren't you blocking properly?!");
        
        this.time.delayedCall(1500, () => {
          this.dialogText.setText("KNIGHT: Young Master, you told me to attack!");
        });
        
        this.time.delayedCall(3000, () => {
          this.dialogText.setText("WATER: I said support me! That means do both!");
        });
        
        this.time.delayedCall(4500, () => {
          this.dialogText.setText("KNIGHT: That's physically impossible, Young Master.");
        });
        
        this.time.delayedCall(6000, () => {
          this.dialogText.setText("WATER: Nothing's impossible with the power of water!");
        });
        
        this.time.delayedCall(7500, () => {
          this.dialogText.setText("KNIGHT: *deep sigh* As you wish...");
        });
        
        this.time.delayedCall(9000, () => {
          this.dialogText.setText("WATER: And remember - water is good for concentration!");
          this.inBattle = true;
          this.isPlayerTurn = true;
          this.updateBattleText();
        });
        return;
      }
      
      if (this.waterHP <= 0 && this.knightHP <= 0) {
        this.defeatTrueDemonKing();
      } else if (this.waterHP <= 0 || this.knightHP <= 0) {
        // One boss defeated, show reaction but continue battle
        this.showBossDefeatReaction();
      } else {
        this.bossCounterAttack();
      }
    });
  }

  private bossCounterAttack() {
    this.phase++;
    
    const attacks = [
      "WATER: Behold! Intermediate Construction Skill!",
      "KNIGHT: I will protect Young Master Water... reluctantly.",
      "WATER: Estate Development Technique!",
      "WATER: Tax Collection Ultimate Move!",
      "KNIGHT: Young Master, that's not a real attack!",
      "WATER: Shut up and keep swinging, Knight!",
      "KNIGHT: *sighs deeply* Yes, Young Master.",
      "WATER: Remember, water is good! And so is profit!"
    ];
    
    this.dialogText.setText(attacks[this.phase % attacks.length]);
    
    // Both bosses attack with combo
    const { width, height } = this.cameras.main;
    
    // Water shoots golden coins (his precious money!)
    for (let i = 0; i < 8; i++) {
      this.time.delayedCall(i * 150, () => {
        const coin = this.add.circle(this.waterSprite.x, this.waterSprite.y, 15, 0xFFD700);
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
    
    // Knight's reluctant but deadly slash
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
    
    // Attack random alive spirits
    const aliveSpirits = this.playerSpirits.filter(s => s.currentHp > 0);
    if (aliveSpirits.length > 0) {
      const target = aliveSpirits[Math.floor(Math.random() * aliveSpirits.length)];
      const spiritDamage = 15 + Math.floor(Math.random() * 10);
      target.currentHp = Math.max(0, target.currentHp - spiritDamage);
      
      // Update spirit UI
      this.updateSpiritUI();
      
      // Check if all spirits are defeated
      if (this.playerSpirits.every(s => s.currentHp <= 0)) {
        this.handleHeroDefeat();
        return;
      }
    }
    
    this.time.delayedCall(2000, () => {
      if (this.inBattle) {
        this.isPlayerTurn = true;
        this.updateBattleText();
      }
    });
  }

  private updateBossHP() {
    const waterHpBar = this.children.getByName('waterHP') as Phaser.GameObjects.Rectangle;
    const knightHpBar = this.children.getByName('knightHP') as Phaser.GameObjects.Rectangle;
    
    if (waterHpBar) {
      const waterPercent = Math.max(0, this.waterHP / this.waterMaxHP);
      waterHpBar.width = 290 * waterPercent;
    }
    
    if (knightHpBar) {
      const knightPercent = Math.max(0, this.knightHP / this.knightMaxHP);
      knightHpBar.width = 290 * knightPercent;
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
    if (this.waterHP <= 0 && this.knightHP > 0) {
      this.dialogText.setText("WATER: My construction points! My money! NOOOOO!");
      this.tweens.add({
        targets: this.waterSprite,
        scale: 0,
        rotation: Math.PI * 6,
        alpha: 0,
        duration: 2000
      });
      
      this.time.delayedCall(500, () => {
        this.dialogText.setText("KNIGHT: Young Master Water! I will avenge you!");
        // Knight becomes more powerful when Water falls
        this.knightHP = Math.min(this.knightMaxHP, this.knightHP + 300);
        this.updateBossHP();
      });
    } else if (this.knightHP <= 0 && this.waterHP > 0) {
      this.dialogText.setText("KNIGHT: I have failed... Young Master Water...");
      this.tweens.add({
        targets: this.knightSprite,
        scale: 0,
        rotation: -Math.PI * 6,
        alpha: 0,
        duration: 2000
      });
      
      this.time.delayedCall(500, () => {
        this.dialogText.setText("WATER: KNIGHT! How dare you harm my knight!");
        // Water becomes enraged when Knight falls
        this.waterHP = Math.min(this.waterMaxHP, this.waterHP + 400);
        this.updateBossHP();
      });
    } else {
      // Both defeated at the same time
      this.dialogText.setText("WATER: My construction points! My money! NOOOOO!");
      this.tweens.add({
        targets: this.waterSprite,
        scale: 0,
        rotation: Math.PI * 6,
        alpha: 0,
        duration: 2000
      });
      
      this.time.delayedCall(500, () => {
        this.dialogText.setText("KNIGHT: Young Master Water!");
        this.tweens.add({
          targets: this.knightSprite,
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
    
    this.add.text(width / 2, height / 2 + 40, 'Water and Knight have been vanquished!', {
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
        
        const momText = this.add.text(width / 2, height / 2 + 140, '"Even Water can\'t beat mom\'s cooking!" - Mom', {
          fontSize: '18px',
          fontFamily: 'monospace',
          color: '#ffccff',
          stroke: '#000000',
          strokeThickness: 1
        }).setOrigin(0.5);
        
        const boostText = this.add.text(width / 2, height / 2 + 180, '💪 10x DAMAGE BOOST ACTIVATED! 💪', {
          fontSize: '24px',
          fontFamily: 'monospace',
          color: '#FFD700',
          stroke: '#FF0000',
          strokeThickness: 3
        }).setOrigin(0.5);
        
        // Restore health AND activate 10x damage boost!
        saveData.heroHealth = saveData.maxHealth;
        saveData.momsLunchUsed = true;
        saveData.hasLunchBoost = true;  // THIS IS THE FIX - ACTIVATE THE 10x DAMAGE!
        GameManager.getInstance().saveSystem.saveGame();
        this.updateHeroHealthBar();
        
        // Continue battle
        this.time.delayedCall(4000, () => {
          overlay.destroy();
          defeatText.destroy();
          lunchText.destroy();
          lunchEmoji.destroy();
          momText.destroy();
          boostText.destroy();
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
    if (this.waterHP <= 0 && this.knightHP > 0) {
      this.dialogText.setText("KNIGHT: Young Master Water! I'll make them pay!");
      this.tweens.add({
        targets: this.waterSprite,
        alpha: 0.3,
        tint: 0x666666,
        duration: 1000
      });
      // Knight gets stronger
      this.knightHP = Math.min(this.knightMaxHP, this.knightHP + 200);
    } else if (this.knightHP <= 0 && this.waterHP > 0) {
      this.dialogText.setText("WATER: You hurt my knight! Now I'm REALLY mad!");
      this.tweens.add({
        targets: this.knightSprite,
        alpha: 0.3,
        tint: 0x666666,
        duration: 1000
      });
      // Water gets enraged
      this.waterHP = Math.min(this.waterMaxHP, this.waterHP + 300);
    }
    
    this.updateBossHP();
    this.time.delayedCall(2000, () => {
      this.bossCounterAttack();
    });
  }
}