import Phaser from 'phaser';
import { GameManager } from '../GameManager';
import { SPIRITS_DATA } from '../data/GameData';

export class PartyMenuScene extends Phaser.Scene {
  private selectedSlot: number = -1;
  private spiritButtons: Phaser.GameObjects.Rectangle[] = [];
  private partyButtons: Phaser.GameObjects.Rectangle[] = [];
  
  constructor() {
    super({ key: 'PartyMenuScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    
    if (!saveData) return;
    
    // Background
    this.add.rectangle(width/2, height/2, width, height, 0x000000, 0.9);
    
    // Title
    this.add.text(width/2, 40, 'SPIRIT PARTY MANAGER', {
      fontSize: '32px',
      fontFamily: 'monospace',
      color: '#ffff00'
    }).setOrigin(0.5);
    
    this.add.text(width/2, 80, 'Press TAB to close', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#aaaaaa'
    }).setOrigin(0.5);
    
    // Current Party (Top)
    this.add.text(100, 120, 'ACTIVE PARTY (Max 3):', {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#00ff00'
    });
    
    const party = saveData.party || [];
    for (let i = 0; i < 3; i++) {
      const x = 150 + i * 200;
      const y = 180;
      
      const bg = this.add.rectangle(x, y, 160, 80, i < party.length ? 0x004400 : 0x333333, 1);
      bg.setStrokeStyle(2, 0xffffff);
      this.partyButtons.push(bg);
      
      if (i < party.length) {
        const spiritData = SPIRITS_DATA[party[i]];
        this.add.sprite(x - 40, y, 'spirits', party[i]).setScale(2);
        this.add.text(x + 10, y - 20, spiritData.name, {
          fontSize: '14px',
          fontFamily: 'monospace',
          color: '#ffffff'
        });
        this.add.text(x + 10, y, `HP: ${spiritData.hp}`, {
          fontSize: '12px',
          fontFamily: 'monospace',
          color: '#90EE90'
        });
        this.add.text(x + 10, y + 15, `ATK: ${spiritData.attack}`, {
          fontSize: '12px',
          fontFamily: 'monospace',
          color: '#ff9999'
        });
      } else {
        this.add.text(x, y, 'EMPTY', {
          fontSize: '16px',
          fontFamily: 'monospace',
          color: '#666666'
        }).setOrigin(0.5);
      }
      
      // Make clickable
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerdown', () => this.handlePartyClick(i));
    }
    
    // Captured Spirits (Bottom)
    this.add.text(100, 300, 'CAPTURED SPIRITS:', {
      fontSize: '20px',
      fontFamily: 'monospace',
      color: '#ffff00'
    });
    
    const captured = saveData.capturedSpirits || [];
    const notInParty = captured.filter(s => !party.includes(s));
    
    for (let i = 0; i < notInParty.length; i++) {
      const x = 150 + (i % 4) * 150;
      const y = 360 + Math.floor(i / 4) * 100;
      
      const bg = this.add.rectangle(x, y, 130, 80, 0x222266, 1);
      bg.setStrokeStyle(2, 0x9999ff);
      this.spiritButtons.push(bg);
      
      const spiritData = SPIRITS_DATA[notInParty[i]];
      this.add.sprite(x - 35, y, 'spirits', notInParty[i]).setScale(1.5);
      this.add.text(x, y - 20, spiritData.name, {
        fontSize: '12px',
        fontFamily: 'monospace',
        color: '#ffffff'
      });
      this.add.text(x, y, `HP: ${spiritData.hp}`, {
        fontSize: '10px',
        fontFamily: 'monospace',
        color: '#90EE90'
      });
      this.add.text(x, y + 15, `ATK: ${spiritData.attack}`, {
        fontSize: '10px',
        fontFamily: 'monospace',
        color: '#ff9999'
      });
      
      // Make clickable
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerdown', () => this.handleSpiritClick(notInParty[i]));
    }
    
    // Instructions
    this.add.text(width/2, height - 50, 'Click a party slot, then click a spirit to swap', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#ffff00'
    }).setOrigin(0.5);
    
    // Close on TAB or ESC
    this.input.keyboard?.on('keydown-TAB', () => this.closeMenu());
    this.input.keyboard?.on('keydown-ESC', () => this.closeMenu());
  }
  
  private handlePartyClick(slot: number) {
    this.selectedSlot = slot;
    // Highlight selected slot
    this.partyButtons.forEach((btn, i) => {
      if (i === slot) {
        btn.setStrokeStyle(4, 0x00ff00);
      } else {
        btn.setStrokeStyle(2, 0xffffff);
      }
    });
  }
  
  private handleSpiritClick(spiritIndex: number) {
    if (this.selectedSlot === -1) {
      // Show message to select a slot first
      const msg = this.add.text(this.cameras.main.width/2, 250, 'Select a party slot first!', {
        fontSize: '20px',
        fontFamily: 'monospace',
        color: '#ff0000'
      }).setOrigin(0.5);
      
      this.time.delayedCall(1500, () => msg.destroy());
      return;
    }
    
    const saveData = GameManager.getInstance().saveSystem.getSaveData();
    if (!saveData) return;
    
    const party = [...(saveData.party || [])];
    
    // Swap spirit into selected slot
    if (this.selectedSlot < party.length) {
      // Replace existing spirit
      const oldSpirit = party[this.selectedSlot];
      party[this.selectedSlot] = spiritIndex;
      
      // Put old spirit back in captured list if not already there
      if (!saveData.capturedSpirits.includes(oldSpirit)) {
        saveData.capturedSpirits.push(oldSpirit);
      }
    } else {
      // Add to empty slot
      party[this.selectedSlot] = spiritIndex;
    }
    
    // Update save data
    saveData.party = party;
    GameManager.getInstance().saveSystem.saveGame();
    
    // Refresh the scene
    this.scene.restart();
  }
  
  private closeMenu() {
    this.scene.stop();
    this.scene.resume('OverworldScene');
  }
}