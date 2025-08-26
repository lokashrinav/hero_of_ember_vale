import Phaser from 'phaser';

export class Player {
  public sprite: Phaser.Physics.Arcade.Sprite;
  private scene: Phaser.Scene;
  private speed = 100;
  private lastDirection = 'down';

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.scene = scene;
    this.sprite = scene.physics.add.sprite(x, y, 'player', 0);
    this.sprite.setScale(1.0); // Show at full size to see all the cool details
    this.sprite.setCollideWorldBounds(true);
    this.sprite.setSize(24, 24);
    this.sprite.setOffset(20, 30);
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

    // Play animations
    if (moving) {
      this.sprite.play(`player-walk-${newDirection}`, true);
      this.lastDirection = newDirection;
    } else {
      this.sprite.play(`player-idle-${this.lastDirection}`, true);
    }
  }


  setPosition(x: number, y: number) {
    this.sprite.setPosition(x, y);
  }
}
