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
      this.endBattle(true);
      return;
    }

    // Switch to enemy turn
    this.currentTurn = 1;
    // Update UI turn indicator
    if ((window as any).battleUI) {
      (window as any).battleUI.setTurn(1);
    }
    this.scene.time.delayedCall(1500, () => this.enemyTurn());
  }

  private enemyTurn() {
    if (this.battleState !== 'active') return;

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

    // Back to player turn
    this.currentTurn = 0;
    // Update UI turn indicator
    if ((window as any).battleUI) {
      (window as any).battleUI.setTurn(0);
    }
  }

  private calculateDamage(attack: number, defense: number): number {
    const baseDamage = Math.max(1, attack - defense);
    const variance = Math.random() * 0.4 + 0.8; // 0.8 to 1.2 multiplier
    return Math.floor(baseDamage * variance);
  }

  private endBattle(victory: boolean) {
    this.battleState = 'ended';
    
    const rewards = victory ? {
      relicShard: Math.random() < 0.3 // 30% chance for boss battles
    } : null;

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
