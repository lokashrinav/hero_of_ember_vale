export interface SaveData {
  playerX: number;
  playerY: number;
  party: number[];
  capturedSpirits: number[];
  relicShards: number;
  currentZone: string;
  gameProgress: number; // 0-100
  heroHealth: number;
  maxHealth: number;
  momsLunchUsed: boolean; // Track if mom's lunch revival has been used
  hasLunchBoost?: boolean; // Track if hero has attack boost from mom's lunch
  trueDemonKingDefeated?: boolean;
}

export class SaveSystem {
  private saveKey = 'ember-vale-save';
  private currentSave: SaveData | null = null;

  newGame(): SaveData {
    this.currentSave = {
      playerX: 480,
      playerY: 320,
      party: [0], // Start with Fire Spirit as starter
      capturedSpirits: [0], // Fire Spirit is already captured
      relicShards: 0,
      currentZone: 'town',
      gameProgress: 0,
      heroHealth: 100,
      maxHealth: 100,
      momsLunchUsed: false,
      hasLunchBoost: false
    };
    this.saveGame();
    return this.currentSave;
  }

  loadGame(): SaveData | null {
    try {
      const saveString = localStorage.getItem(this.saveKey);
      if (saveString) {
        this.currentSave = JSON.parse(saveString);
        return this.currentSave;
      }
    } catch (error) {
      console.error('Failed to load save:', error);
    }
    return null;
  }

  saveGame(): boolean {
    if (!this.currentSave) return false;
    
    try {
      localStorage.setItem(this.saveKey, JSON.stringify(this.currentSave));
      return true;
    } catch (error) {
      console.error('Failed to save game:', error);
      return false;
    }
  }

  getSaveData(): SaveData | null {
    return this.currentSave;
  }

  updateSave(updates: Partial<SaveData>) {
    if (this.currentSave) {
      Object.assign(this.currentSave, updates);
    }
  }

  deleteSave() {
    localStorage.removeItem(this.saveKey);
    this.currentSave = null;
  }
}
