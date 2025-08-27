import Phaser from 'phaser';
import { GameManager } from '../GameManager';
import { SPIRITS_DATA } from '../data/GameData';

export class BattleSystem {
  private scene: Phaser.Scene;
  private enemyData: any;
  private enemyMaxHP: number;
  private playerParty: any[] = [];
  private currentTurn = 0; // 0 = player, 1 = enemy
  private battleState = 'active'; // 'active', 'ended'

  constructor(scene: Phaser.Scene, enemyData: any) {
    this.scene = scene;
    this.enemyData = enemyData;
    this.enemyMaxHP = enemyData.hp; // Store max HP for health bar calculation
    this.setupPlayerParty();
  }

  private setupPlayerParty() {
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    const partyIndices = saveData?.party || [];
    
    this.playerParty = partyIndices.map((index: number) => ({
      ...SPIRITS_DATA[index],
      currentHp: SPIRITS_DATA[index].hp,
      spiritIndex: index
    }));
  }

  startBattle() {
    console.log('Battle started!');
    this.currentTurn = 0;
  }

  playerAttack(spiritIndex: number) {
    if (this.battleState !== 'active' || this.currentTurn !== 0) return;
    if (spiritIndex >= this.playerParty.length) return;

    const spirit = this.playerParty[spiritIndex];
    if (!spirit || spirit.currentHp <= 0) return;

    // Immediately set turn to enemy to prevent double attacks
    this.currentTurn = 1;
    // Update UI to show enemy turn
    if ((window as any).battleUI) {
      (window as any).battleUI.setTurn(1);
    }

    // Calculate damage
    const damage = this.calculateDamage(spirit.attack, this.enemyData.defense);
    this.enemyData.hp = Math.max(0, this.enemyData.hp - damage);

    console.log(`${spirit.name} attacks for ${damage} damage! Enemy HP: ${this.enemyData.hp}/${this.enemyMaxHP}`);
    
    // Update the UI with new HP values
    (this.scene as any).updateUI({
      enemyHP: this.enemyData.hp,
      enemyMaxHP: this.enemyMaxHP
    });
    
    // Show damage text
    const { width, height } = this.scene.cameras.main;
    const dmgText = this.scene.add.text(width - 200, height / 2 - 30, `-${damage}`, {
      fontSize: '24px',
      color: '#ffff00'
    }).setOrigin(0.5);
    
    this.scene.tweens.add({
      targets: dmgText,
      y: dmgText.y - 30,
      alpha: 0,
      duration: 1000,
      onComplete: () => dmgText.destroy()
    });

    if (this.enemyData.hp <= 0) {
      console.log('Enemy defeated! Ending battle...');
      // Clear any pending enemy turn UI updates
      if ((window as any).battleUI) {
        (window as any).battleUI.setTurn(-1);  // Clear turn indicator
      }
      
      // DESTROY THE ENEMY SPRITE RIGHT NOW - NO DELAYS!
      const battleScene = this.scene as any;
      if (battleScene.enemySprites && battleScene.enemySprites.length > 0) {
        battleScene.enemySprites.forEach((sprite: any) => {
          // INSTANT DESTRUCTION - NO FADE, NO WAIT
          sprite.setVisible(false);
          sprite.setActive(false);
          sprite.destroy();
        });
        // Clear the array immediately
        battleScene.enemySprites = [];
      }
      
      // Also destroy any enemy HP bars
      const hpBar = this.scene.children.getByName('enemyHPBar');
      if (hpBar) {
        hpBar.destroy();
      }
      
      // End battle immediately
      this.endBattle(true);
      return;
    }

    // Enemy turn after delay
    this.scene.time.delayedCall(1500, () => this.enemyTurn());
  }

  private enemyTurn() {
    if (this.battleState !== 'active') return;
    
    // Ensure we're actually in enemy turn
    if (this.currentTurn !== 1) {
      console.log('enemyTurn called but not enemy turn, fixing...');
      this.currentTurn = 0;
      if ((window as any).battleUI) {
        (window as any).battleUI.setTurn(0);
      }
      return;
    }

    // Only bosses attack the hero directly
    const isBoss = this.enemyData.type === 'demon' || this.enemyData.name?.toLowerCase().includes('king');
    
    if (isBoss) {
      const saveData = GameManager.getInstance().saveSystem.getSaveData();
      if (saveData) {
        // Boss deals damage to hero - demons deal less than Demon King
        const isDemonKing = this.enemyData.name?.toLowerCase().includes('king');
        const heroDamage = isDemonKing ? 
          Math.floor(Math.random() * 10 + 5) : // Demon King: 5-15 damage
          Math.floor(Math.random() * 5 + 3);    // Regular demons: 3-8 damage
        saveData.heroHealth = Math.max(0, saveData.heroHealth - heroDamage);
        GameManager.getInstance().saveSystem.saveGame();
        
        console.log(`Boss attacks Hero for ${heroDamage} damage! Hero health: ${saveData.heroHealth}`);
        
        // Check if hero is defeated
        if (saveData.heroHealth <= 0) {
          this.handleHeroDefeat();
          return;
        }
      }
    }
    
    // Enemy attacks random player spirit
    const aliveSpirits = this.playerParty.filter(s => s.currentHp > 0);
    if (aliveSpirits.length === 0) {
      this.endBattle(false);
      return;
    }

    const target = aliveSpirits[Math.floor(Math.random() * aliveSpirits.length)];
    const damage = this.calculateDamage(this.enemyData.attack, target.defense);
    target.currentHp = Math.max(0, target.currentHp - damage);

    console.log(`Enemy attacks ${target.name} for ${damage} damage!`);

    // Check if all player spirits are defeated
    if (this.playerParty.every(s => s.currentHp <= 0)) {
      this.endBattle(false);
      return;
    }

    // Back to player turn - ensure this happens!
    console.log('Switching back to player turn');
    this.currentTurn = 0;
    // Update UI turn indicator immediately
    if ((window as any).battleUI) {
      (window as any).battleUI.setTurn(0);
    }
  }
  
  private handleHeroDefeat() {
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (!saveData) {
      this.endBattle(false);
      return;
    }
    
    // Check if mom's lunch is available
    if (!saveData.momsLunchUsed) {
      // Mom's lunch saves the day!
      this.battleState = 'paused';
      
      // Show defeat message
      const { width, height } = this.scene.cameras.main;
      const overlay = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.9);
      const defeatText = this.scene.add.text(width / 2, height / 2 - 50, 'YOU LOSE!', {
        fontSize: '64px',
        fontFamily: 'monospace',
        color: '#ff0000',
        stroke: '#000000',
        strokeThickness: 4
      }).setOrigin(0.5);
      
      // After a pause, show mom's lunch revival
      this.scene.time.delayedCall(2000, () => {
        defeatText.setText('Just kidding!');
        defeatText.setColor('#ffff00');
        
        const lunchText = this.scene.add.text(width / 2, height / 2 + 20, "Your mom's lunch saved you!", {
          fontSize: '24px',
          fontFamily: 'monospace',
          color: '#90EE90',
          stroke: '#000000',
          strokeThickness: 2
        }).setOrigin(0.5);
        
        const lunchEmoji = this.scene.add.text(width / 2, height / 2 + 60, '🍱', {
          fontSize: '48px'
        }).setOrigin(0.5);
        
        // Restore health and mark lunch as used
        saveData.heroHealth = saveData.maxHealth;
        saveData.momsLunchUsed = true;
        saveData.hasLunchBoost = true; // Add super attack boost!
        GameManager.getInstance().saveSystem.saveGame();
        
        const boostText = this.scene.add.text(width / 2, height / 2 + 100, 
          '💪 Attack power 10x!!!', {
          fontSize: '20px',
          fontFamily: 'monospace',
          color: '#FFD700',
          stroke: '#000000',
          strokeThickness: 3
        }).setOrigin(0.5);
        
        // Continue battle after revival
        this.scene.time.delayedCall(3000, () => {
          overlay.destroy();
          defeatText.destroy();
          lunchText.destroy();
          lunchEmoji.destroy();
          boostText.destroy();
          this.battleState = 'active';
          this.currentTurn = 0;
          if ((window as any).battleUI) {
            (window as any).battleUI.setTurn(0);
          }
        });
      });
    } else {
      // No lunch left, real game over
      this.scene.time.delayedCall(1000, () => {
        this.endBattle(false);
      });
    }
  }

  private calculateDamage(attack: number, defense: number): number {
    // Check if hero has mom's lunch boost
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    const lunchBoost = saveData?.hasLunchBoost ? 10 : 1; // 10x damage with lunch boost!
    
    const baseDamage = Math.max(5, attack - defense + 10); // Minimum 5 damage, +10 bonus
    const variance = Math.random() * 0.4 + 0.8; // 0.8 to 1.2 multiplier
    const finalDamage = Math.floor(baseDamage * variance * lunchBoost);
    
    // Debug log to confirm boost is working
    if (saveData?.hasLunchBoost) {
      console.log(`🍱 LUNCH BOOST ACTIVE! Base: ${baseDamage}, Multiplier: ${lunchBoost}x, Final: ${finalDamage} 🍱`);
    }
    
    return finalDamage;
  }

  private endBattle(victory: boolean) {
    // Prevent multiple calls to endBattle
    if (this.battleState === 'ended') {
      console.log('Battle already ended, skipping duplicate endBattle call');
      return;
    }
    
    this.battleState = 'ended';
    console.log(`Battle ended! Victory: ${victory}`);
    
    // Boss enemies (demon, troll) ALWAYS drop relic shards
    const isBoss = this.enemyData.type === 'demon' || this.enemyData.type === 'troll';
    const rewards = victory ? {
      relicShard: isBoss // Bosses always drop shards
    } : null;

    // Call the scene's endBattle method
    (this.scene as any).endBattle(victory, rewards);
  }

  getCurrentEnemy() {
    return this.enemyData;
  }

  getPlayerParty() {
    return this.playerParty;
  }

  getCurrentTurn() {
    return this.currentTurn;
  }
}
