import Phaser from 'phaser';

export class Enemy {
  public sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private enemyData: any;
  private moveTimer = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, enemyType: string) {
    this.scene = scene;
    const enemyTypeIndex = ['goblin', 'orc', 'skeleton', 'troll', 'demon'].indexOf(enemyType);
    const frameIndex = enemyTypeIndex >= 0 ? enemyTypeIndex : 0;
    
    this.enemyData = {
      type: enemyType,
      hp: enemyType === 'demon' ? 60 : 30,
      attack: enemyType === 'demon' ? 15 : 8,
      defense: enemyType === 'demon' ? 10 : 5,
      spriteFrame: frameIndex
    };
    
    this.sprite = scene.physics.add.sprite(x, y, 'enemies', frameIndex);
    this.sprite.setScale(0.8);
    this.sprite.setCollideWorldBounds(true);
    
    this.sprite.setData('enemyData', this.enemyData);
    this.sprite.setData('enemyInstance', this);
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
