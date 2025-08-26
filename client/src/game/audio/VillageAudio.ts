// Generate classic RPG village music
export class VillageAudioGenerator {
  private audioContext: AudioContext;
  private masterGain: GainNode;
  private isPlaying: boolean = false;
  private oscillators: OscillatorNode[] = [];
  private intervals: number[] = [];
  private melodyTimeout: any;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.15;
    this.masterGain.connect(this.audioContext.destination);
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    // Start the village music
    this.playVillageMelody();
  }

  stop() {
    this.isPlaying = false;
    
    // Stop all oscillators
    this.oscillators.forEach(osc => {
      try {
        osc.stop();
      } catch(e) {}
    });
    this.oscillators = [];
    
    // Clear all intervals and timeouts
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals = [];
    
    if (this.melodyTimeout) {
      clearTimeout(this.melodyTimeout);
    }
  }

  private playVillageMelody() {
    if (!this.isPlaying) return;
    
    // Classic village melody in C major
    // Format: [note frequency, duration in ms, volume]
    const melody = [
      // Opening phrase - cheerful and bouncy
      [523.25, 200, 0.15], // C5
      [523.25, 200, 0.15], // C5
      [587.33, 200, 0.15], // D5
      [659.25, 200, 0.15], // E5
      [523.25, 400, 0.15], // C5
      
      [659.25, 200, 0.15], // E5
      [659.25, 200, 0.15], // E5
      [698.46, 200, 0.15], // F5
      [783.99, 200, 0.15], // G5
      [659.25, 400, 0.15], // E5
      
      // Second phrase
      [783.99, 200, 0.15], // G5
      [783.99, 200, 0.15], // G5
      [880.00, 200, 0.15], // A5
      [783.99, 200, 0.15], // G5
      [698.46, 200, 0.15], // F5
      [659.25, 200, 0.15], // E5
      [587.33, 200, 0.15], // D5
      [523.25, 600, 0.15], // C5
      
      // Bridge part
      [392.00, 200, 0.12], // G4
      [440.00, 200, 0.12], // A4
      [493.88, 200, 0.12], // B4
      [523.25, 200, 0.12], // C5
      [493.88, 200, 0.12], // B4
      [440.00, 200, 0.12], // A4
      [392.00, 400, 0.12], // G4
      
      // Ending phrase
      [523.25, 200, 0.15], // C5
      [659.25, 200, 0.15], // E5
      [783.99, 200, 0.15], // G5
      [523.25, 600, 0.18], // C5 (end strong)
    ];
    
    // Bass line pattern (simple root notes)
    const bassPattern = [
      [130.81, 800, 0.08], // C3
      [130.81, 800, 0.08], // C3
      [98.00, 800, 0.08],  // G2
      [130.81, 800, 0.08], // C3
      [87.31, 800, 0.08],  // F2
      [130.81, 800, 0.08], // C3
      [98.00, 800, 0.08],  // G2
      [130.81, 1600, 0.08], // C3
    ];
    
    // Harmony accompaniment (alberti bass style)
    const harmonyPattern = [
      // C major arpeggio
      [261.63, 150, 0.06], // C4
      [329.63, 150, 0.06], // E4
      [392.00, 150, 0.06], // G4
      [329.63, 150, 0.06], // E4
    ];
    
    // Play melody
    let melodyTime = 0;
    melody.forEach((note, index) => {
      setTimeout(() => {
        if (!this.isPlaying) return;
        this.playNote(note[0], note[1], note[2], 'square'); // Square wave for retro feel
      }, melodyTime);
      melodyTime += note[1];
    });
    
    // Play bass line
    let bassTime = 0;
    bassPattern.forEach((note, index) => {
      setTimeout(() => {
        if (!this.isPlaying) return;
        this.playNote(note[0], note[1], note[2], 'triangle');
      }, bassTime);
      bassTime += note[1];
    });
    
    // Play continuous harmony pattern
    const playHarmony = () => {
      if (!this.isPlaying) return;
      
      let harmonyTime = 0;
      harmonyPattern.forEach((note) => {
        setTimeout(() => {
          if (!this.isPlaying) return;
          this.playNote(note[0], note[1], note[2] * 0.7, 'sine');
        }, harmonyTime);
        harmonyTime += note[1];
      });
      
      // Repeat harmony pattern
      setTimeout(() => {
        if (this.isPlaying) playHarmony();
      }, 600);
    };
    
    playHarmony();
    
    // Loop the entire song
    this.melodyTimeout = setTimeout(() => {
      if (this.isPlaying) {
        this.playVillageMelody();
      }
    }, melodyTime + 1000); // Add small pause before loop
  }
  
  private playNote(frequency: number, duration: number, volume: number, waveform: OscillatorType) {
    const osc = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    osc.frequency.value = frequency;
    osc.type = waveform;
    
    // ADSR envelope for more musical notes
    const now = this.audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.01); // Attack
    gainNode.gain.linearRampToValueAtTime(volume * 0.8, now + 0.05); // Decay
    gainNode.gain.setValueAtTime(volume * 0.8, now + duration/1000 - 0.05); // Sustain
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration/1000); // Release
    
    // Add slight reverb effect
    const convolver = this.audioContext.createConvolver();
    const delay = this.audioContext.createDelay(0.5);
    const feedback = this.audioContext.createGain();
    const wetGain = this.audioContext.createGain();
    
    delay.delayTime.value = 0.03;
    feedback.gain.value = 0.2;
    wetGain.gain.value = 0.3;
    
    osc.connect(gainNode);
    gainNode.connect(this.masterGain); // Dry signal
    
    gainNode.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wetGain);
    wetGain.connect(this.masterGain); // Wet signal
    
    osc.start();
    osc.stop(now + duration/1000 + 0.1);
  }
}

// Create singleton instance
let villageAudioInstance: VillageAudioGenerator | null = null;

export function getVillageAudio(): VillageAudioGenerator {
  if (!villageAudioInstance) {
    villageAudioInstance = new VillageAudioGenerator();
  }
  return villageAudioInstance;
}