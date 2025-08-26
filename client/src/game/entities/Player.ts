import Phaser from 'phaser';

export class Player {
  public sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private speed = 100;
  private lastDirection = 'down';

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    // Create a simple colored rectangle for the player
    this.sprite = scene.physics.add.sprite(x, y, '');
    this.sprite.setSize(16, 16);
    this.sprite.setDisplaySize(16, 16);
    // Draw a blue rectangle for player
    const graphics = scene.add.graphics();
    graphics.fillStyle(0x4169E1); // Blue color
    graphics.fillRect(-8, -8, 16, 16);
    graphics.generateTexture('player-texture', 16, 16);
    this.sprite.setTexture('player-texture');
    this.sprite.setCollideWorldBounds(true);
    graphics.destroy();
  }

  update(cursors: Phaser.Types.Input.Keyboard.CursorKeys, wasd: any) {
    let moving = false;
    let newDirection = this.lastDirection;

    // Reset velocity
    this.sprite.setVelocity(0);

    // Movement input
    if (cursors.left.isDown || wasd.A.isDown) {
      this.sprite.setVelocityX(-this.speed);
      newDirection = 'left';
      moving = true;
    } else if (cursors.right.isDown || wasd.D.isDown) {
      this.sprite.setVelocityX(this.speed);
      newDirection = 'right';
      moving = true;
    }

    if (cursors.up.isDown || wasd.W.isDown) {
      this.sprite.setVelocityY(-this.speed);
      newDirection = 'up';
      moving = true;
    } else if (cursors.down.isDown || wasd.S.isDown) {
      this.sprite.setVelocityY(this.speed);
      newDirection = 'down';
      moving = true;
    }

    // Simple visual feedback for movement
    if (moving) {
      this.sprite.setTint(0x90EE90); // Light green when moving
      this.lastDirection = newDirection;
    } else {
      this.sprite.setTint(0x4169E1); // Blue when idle
    }
  }

  // Removed getIdleFrame since we're using simple graphics

  setPosition(x: number, y: number) {
    this.sprite.setPosition(x, y);
  }
}
