import Phaser from 'phaser';

export class Enemy {
  public sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private enemyData: any;
  private moveTimer = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, enemyType: string) {
    this.scene = scene;
    this.enemyData = {
      type: enemyType,
      hp: 30,
      attack: 8,
      defense: 5,
      spriteFrame: 0
    };
    
    // Create a simple colored rectangle for enemies
    this.sprite = scene.physics.add.sprite(x, y, '');
    this.sprite.setSize(16, 16);
    this.sprite.setDisplaySize(16, 16);
    
    // Draw a red rectangle for enemy
    const graphics = scene.add.graphics();
    graphics.fillStyle(0xff4444); // Red color
    graphics.fillRect(-8, -8, 16, 16);
    graphics.generateTexture('enemy-texture', 16, 16);
    this.sprite.setTexture('enemy-texture');
    this.sprite.setCollideWorldBounds(true);
    graphics.destroy();
    
    this.sprite.setData('enemyData', this.enemyData);
    this.sprite.setData('enemyInstance', this);
    
    // Set random tint for variety
    const tints = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0xf9ca24, 0xf0932b];
    this.sprite.setTint(tints[Math.floor(Math.random() * tints.length)]);
  }

  update() {
    this.moveTimer += 16; // Rough frame time
    
    // Simple patrol behavior
    if (this.moveTimer > 2000) {
      const direction = Math.random() * Math.PI * 2;
      const distance = 30 + Math.random() * 50;
      
      this.scene.tweens.add({
        targets: this.sprite,
        x: this.sprite.x + Math.cos(direction) * distance,
        y: this.sprite.y + Math.sin(direction) * distance,
        duration: 1500,
        ease: 'Power2'
      });
      
      this.moveTimer = 0;
    }
  }
}
