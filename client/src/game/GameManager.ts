import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { MainMenuScene } from './scenes/MainMenuScene';
import { OverworldScene } from './scenes/OverworldScene';
import { BattleScene } from './scenes/BattleScene';
import { CaptureScene } from './scenes/CaptureScene';
import { DemonKingBattle } from './scenes/DemonKingBattle';
import { TreasureRoomScene } from './scenes/TreasureRoomScene';
import { PartyMenuScene } from './scenes/PartyMenuScene';
import { SaveSystem } from './systems/SaveSystem';

export class GameManager extends Phaser.Events.EventEmitter {
  private static instance: GameManager;
  private game: Phaser.Game | null = null;
  public saveSystem: SaveSystem;

  private constructor() {
    super();
    this.saveSystem = new SaveSystem();
  }

  public static getInstance(): GameManager {
    if (!GameManager.instance) {
      GameManager.instance = new GameManager();
    }
    return GameManager.instance;
  }

  public init(container: HTMLElement): Phaser.Game {
    if (this.game) {
      return this.game;
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: 640,
      height: 640,
      parent: container,
      backgroundColor: '#2c3e50',
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      pixelArt: true,
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false
        }
      },
      scene: [
        BootScene,
        MainMenuScene,
        OverworldScene,
        BattleScene,
        CaptureScene,
        DemonKingBattle,
        TreasureRoomScene,
        PartyMenuScene
      ],
      input: {
        keyboard: true,
        mouse: true,
        touch: true
      }
    };

    this.game = new Phaser.Game(config);
    return this.game;
  }

  public getCurrentGame(): Phaser.Game | null {
    return this.game;
  }

  public changeState(newState: string) {
    this.emit('stateChange', newState);
  }
}
