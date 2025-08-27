import Phaser from 'phaser';

export class DialogSystem {
  private scene: Phaser.Scene;
  private dialogBox!: Phaser.GameObjects.Rectangle;
  private dialogText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private currentDialog: string[] = [];
  private currentIndex = 0;
  private isActive = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.createDialogUI();
  }

  private createDialogUI() {
    const { width, height } = this.scene.cameras.main;
    
    // Dialog box
    this.dialogBox = this.scene.add.rectangle(
      width / 2, 
      height - 100, 
      width - 40, 
      120, 
      0x000000, 
      0.9
    );
    this.dialogBox.setStrokeStyle(2, 0xffffff);
    this.dialogBox.setVisible(false);
    this.dialogBox.setScrollFactor(0);

    // Dialog text
    this.dialogText = this.scene.add.text(
      50, 
      height - 150, 
      '', 
      {
        fontSize: '18px',
        fontFamily: 'monospace',
        color: '#ffffff',
        wordWrap: { width: width - 100 }
      }
    );
    this.dialogText.setVisible(false);
    this.dialogText.setScrollFactor(0);
    
    // Hint text (Press SPACE to continue)
    this.hintText = this.scene.add.text(
      width - 200, 
      height - 60, 
      '[Press SPACE to continue]', 
      {
        fontSize: '14px',
        fontFamily: 'monospace',
        color: '#ffcc00'
      }
    );
    this.hintText.setVisible(false);
    this.hintText.setScrollFactor(0);
  }

  startDialog(dialog: string[]) {
    if (this.isActive) return;
    
    this.currentDialog = dialog;
    this.currentIndex = 0;
    this.isActive = true;
    
    this.showDialog();
    
    // Setup input
    this.scene.input.keyboard?.on('keydown-SPACE', this.nextDialog, this);
  }

  private showDialog() {
    this.dialogBox.setVisible(true);
    this.dialogText.setVisible(true);
    this.hintText.setVisible(true);
    this.dialogText.setText(this.currentDialog[this.currentIndex]);
  }

  private nextDialog = () => {
    if (!this.isActive) return;
    
    this.currentIndex++;
    
    if (this.currentIndex >= this.currentDialog.length) {
      this.endDialog();
    } else {
      this.dialogText.setText(this.currentDialog[this.currentIndex]);
    }
  }

  private endDialog() {
    this.isActive = false;
    this.dialogBox.setVisible(false);
    this.dialogText.setVisible(false);
    this.hintText.setVisible(false);
    
    // Remove input listener
    this.scene.input.keyboard?.off('keydown-SPACE', this.nextDialog, this);
  }
}
