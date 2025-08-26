// Generate warm, classic RPG starting village music
export class WarmVillageMusicGenerator {
  private audioContext: AudioContext;
  private masterGain: GainNode;
  private isPlaying: boolean = false;
  private oscillators: OscillatorNode[] = [];
  private intervals: number[] = [];
  private melodyTimeout: any;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.10;
    this.masterGain.connect(this.audioContext.destination);
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.playWarmVillageTheme();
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

  private playWarmVillageTheme() {
    if (!this.isPlaying) return;
    
    // Warm, nostalgic village melody in C major
    // Classic RPG style - simple, memorable, and heartwarming
    const melody = [
      // Opening phrase - gentle and welcoming
      [261.63, 600, 0.10], // C4
      [293.66, 300, 0.10], // D4
      [329.63, 300, 0.10], // E4
      [349.23, 600, 0.10], // F4
      [329.63, 600, 0.10], // E4
      [293.66, 600, 0.10], // D4
      
      [261.63, 300, 0.10], // C4
      [329.63, 300, 0.10], // E4
      [392.00, 900, 0.12], // G4
      [329.63, 300, 0.10], // E4
      
      // Second phrase - uplifting
      [349.23, 600, 0.10], // F4
      [392.00, 300, 0.10], // G4
      [440.00, 300, 0.10], // A4
      [392.00, 600, 0.10], // G4
      [349.23, 600, 0.10], // F4
      [329.63, 600, 0.10], // E4
      
      [293.66, 600, 0.10], // D4
      [329.63, 300, 0.10], // E4
      [349.23, 300, 0.10], // F4
      [329.63, 600, 0.10], // E4
      [293.66, 300, 0.10], // D4
      [261.63, 900, 0.12], // C4
      
      // Bridge - emotional
      [392.00, 400, 0.10], // G4
      [440.00, 400, 0.10], // A4
      [523.25, 400, 0.10], // C5
      [493.88, 400, 0.10], // B4
      [440.00, 400, 0.10], // A4
      [392.00, 400, 0.10], // G4
      
      // Ending - return home
      [329.63, 600, 0.10], // E4
      [349.23, 300, 0.10], // F4
      [329.63, 300, 0.10], // E4
      [293.66, 600, 0.10], // D4
      [261.63, 1200, 0.12], // C4 (hold)
    ];
    
    // Warm bass line
    const bassPattern = [
      [130.81, 1800, 0.08], // C3
      [174.61, 1800, 0.08], // F3
      [146.83, 1800, 0.08], // D3
      [196.00, 1800, 0.08], // G3
      [130.81, 1800, 0.08], // C3
    ];
    
    // Gentle accompaniment pattern
    const accompPattern = [
      [261.63, 200, 0.04], // C4
      [329.63, 200, 0.04], // E4
      [392.00, 200, 0.04], // G4
      [329.63, 200, 0.04], // E4
    ];
    
    // Play melody
    let melodyTime = 0;
    melody.forEach((note) => {
      setTimeout(() => {
        if (!this.isPlaying) return;
        this.playNote(note[0], note[1], note[2], 'sine');
      }, melodyTime);
      melodyTime += note[1];
    });
    
    // Play bass
    let bassTime = 0;
    bassPattern.forEach((note) => {
      setTimeout(() => {
        if (!this.isPlaying) return;
        this.playNote(note[0], note[1], note[2], 'triangle');
      }, bassTime);
      bassTime += note[1];
    });
    
    // Play continuous gentle accompaniment
    const playAccomp = () => {
      if (!this.isPlaying) return;
      
      let accompTime = 0;
      accompPattern.forEach((note) => {
        setTimeout(() => {
          if (!this.isPlaying) return;
          this.playNote(note[0], note[1], note[2], 'sine');
        }, accompTime);
        accompTime += note[1];
      });
      
      setTimeout(() => {
        if (this.isPlaying) playAccomp();
      }, 800);
    };
    
    playAccomp();
    
    // Add occasional flute-like high notes
    const playFlute = () => {
      if (!this.isPlaying) return;
      
      const fluteNotes = [
        [523.25, 300, 0.03], // C5
        [659.25, 300, 0.03], // E5
        [784.00, 400, 0.03], // G5
      ];
      
      fluteNotes.forEach((note, i) => {
        setTimeout(() => {
          if (!this.isPlaying) return;
          this.playNote(note[0], note[1], note[2], 'sine');
        }, i * 350);
      });
    };
    
    // Flute every 12 seconds
    const fluteInterval = setInterval(() => {
      if (this.isPlaying && Math.random() > 0.4) {
        playFlute();
      }
    }, 12000);
    this.intervals.push(fluteInterval as any);
    
    // Loop the entire song
    this.melodyTimeout = setTimeout(() => {
      if (this.isPlaying) {
        this.playWarmVillageTheme();
      }
    }, melodyTime + 3000);
  }
  
  private playNote(frequency: number, duration: number, volume: number, waveform: OscillatorType) {
    const osc = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    osc.frequency.value = frequency;
    osc.type = waveform;
    
    const now = this.audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.05);
    gainNode.gain.setValueAtTime(volume * 0.9, now + duration/1000 - 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration/1000);
    
    osc.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    osc.start();
    osc.stop(now + duration/1000 + 0.1);
  }
}

// Create singleton instance
let warmVillageMusicInstance: WarmVillageMusicGenerator | null = null;

export function getWarmVillageMusic(): WarmVillageMusicGenerator {
  if (!warmVillageMusicInstance) {
    warmVillageMusicInstance = new WarmVillageMusicGenerator();
  }
  return warmVillageMusicInstance;
}