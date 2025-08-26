import Phaser from 'phaser';

export class Spirit {
  public sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private spiritIndex: number;

  constructor(scene: Phaser.Scene, x: number, y: number, spiritIndex: number) {
    this.scene = scene;
    this.spiritIndex = spiritIndex;
    
    // Create a simple colored rectangle for spirits
    this.sprite = scene.physics.add.sprite(x, y, '');
    this.sprite.setSize(16, 16);
    this.sprite.setDisplaySize(16, 16);
    
    // Draw a colored rectangle for spirit (different colors for different spirits)
    const graphics = scene.add.graphics();
    const colors = [0xffa500, 0x00bfff, 0xffff00, 0x8b4513, 0x00ff7f, 0x9370db, 0x32cd32, 0x2f4f4f, 0xffd700];
    graphics.fillStyle(colors[spiritIndex % colors.length]);
    graphics.fillRect(-8, -8, 16, 16);
    graphics.generateTexture(`spirit-texture-${spiritIndex}`, 16, 16);
    this.sprite.setTexture(`spirit-texture-${spiritIndex}`);
    graphics.destroy();
    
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
