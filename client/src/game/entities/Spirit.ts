import Phaser from 'phaser';

export class Spirit {
  public sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private spiritIndex: number;

  constructor(scene: Phaser.Scene, x: number, y: number, spiritIndex: number) {
    this.scene = scene;
    this.spiritIndex = spiritIndex;
    
    this.sprite = scene.physics.add.sprite(x, y, 'spirits', spiritIndex);
    this.sprite.setScale(0.7);
    this.sprite.play(`spirit-${spiritIndex}`);
    this.sprite.setData('spiritIndex', spiritIndex);

    // Add floating effect
    scene.tweens.add({
      targets: this.sprite,
      y: y - 10,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Add glowing effect
    scene.tweens.add({
      targets: this.sprite,
      alpha: 0.7,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }
}
