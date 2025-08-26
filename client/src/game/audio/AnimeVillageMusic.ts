// Generate anime-style village music
export class AnimeVillageMusicGenerator {
  private audioContext: AudioContext;
  private masterGain: GainNode;
  private isPlaying: boolean = false;
  private oscillators: OscillatorNode[] = [];
  private intervals: number[] = [];
  private melodyTimeout: any;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.12;
    this.masterGain.connect(this.audioContext.destination);
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    // Start the anime village music
    this.playAnimeVillageTheme();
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

  private playAnimeVillageTheme() {
    if (!this.isPlaying) return;
    
    // Anime-style peaceful village melody (think Studio Ghibli)
    // In G major for a bright, hopeful feeling
    const melody = [
      // Opening phrase - gentle and nostalgic
      [392.00, 400, 0.12], // G4
      [493.88, 200, 0.12], // B4
      [523.25, 200, 0.12], // C5
      [587.33, 400, 0.12], // D5
      [523.25, 400, 0.12], // C5
      [493.88, 400, 0.12], // B4
      
      [440.00, 400, 0.12], // A4
      [392.00, 200, 0.12], // G4
      [440.00, 200, 0.12], // A4
      [493.88, 600, 0.12], // B4
      
      // Second phrase - uplifting
      [523.25, 400, 0.12], // C5
      [587.33, 200, 0.12], // D5
      [659.25, 200, 0.12], // E5
      [698.46, 400, 0.12], // F5
      [659.25, 400, 0.12], // E5
      [587.33, 400, 0.12], // D5
      
      [523.25, 400, 0.12], // C5
      [493.88, 200, 0.12], // B4
      [440.00, 200, 0.12], // A4
      [392.00, 800, 0.15], // G4 (hold)
      
      // Bridge - emotional swell
      [659.25, 300, 0.10], // E5
      [587.33, 300, 0.10], // D5
      [523.25, 300, 0.10], // C5
      [493.88, 300, 0.10], // B4
      [523.25, 300, 0.10], // C5
      [587.33, 300, 0.10], // D5
      
      // Ending phrase - return home
      [392.00, 300, 0.12], // G4
      [440.00, 300, 0.12], // A4
      [493.88, 300, 0.12], // B4
      [523.25, 300, 0.12], // C5
      [493.88, 300, 0.12], // B4
      [440.00, 300, 0.12], // A4
      [392.00, 800, 0.15], // G4 (final)
    ];
    
    // Gentle arpeggiated accompaniment (harp-like)
    const harpPattern = [
      [196.00, 150, 0.05], // G3
      [246.94, 150, 0.05], // B3
      [293.66, 150, 0.05], // D4
      [392.00, 150, 0.05], // G4
      [293.66, 150, 0.05], // D4
      [246.94, 150, 0.05], // B3
    ];
    
    // Warm bass line
    const bassPattern = [
      [98.00, 1200, 0.06],  // G2
      [87.31, 1200, 0.06],  // F2
      [82.41, 1200, 0.06],  // E2
      [73.42, 1200, 0.06],  // D2
      [98.00, 1200, 0.06],  // G2
    ];
    
    // Play melody with slight reverb
    let melodyTime = 0;
    melody.forEach((note) => {
      setTimeout(() => {
        if (!this.isPlaying) return;
        this.playNoteWithReverb(note[0], note[1], note[2], 'sine');
      }, melodyTime);
      melodyTime += note[1];
    });
    
    // Play bass line
    let bassTime = 0;
    bassPattern.forEach((note) => {
      setTimeout(() => {
        if (!this.isPlaying) return;
        this.playNote(note[0], note[1], note[2], 'triangle');
      }, bassTime);
      bassTime += note[1];
    });
    
    // Play continuous harp arpeggios
    const playHarp = () => {
      if (!this.isPlaying) return;
      
      let harpTime = 0;
      harpPattern.forEach((note) => {
        setTimeout(() => {
          if (!this.isPlaying) return;
          this.playNoteWithReverb(note[0], note[1], note[2], 'sine');
        }, harpTime);
        harpTime += note[1];
      });
      
      setTimeout(() => {
        if (this.isPlaying) playHarp();
      }, 900);
    };
    
    playHarp();
    
    // Add gentle bell chimes occasionally
    const playBells = () => {
      if (!this.isPlaying) return;
      
      const bellNotes = [
        [783.99, 200, 0.04], // G5
        [1046.50, 200, 0.03], // C6
        [1174.66, 200, 0.02], // D6
      ];
      
      bellNotes.forEach((note, i) => {
        setTimeout(() => {
          if (!this.isPlaying) return;
          this.playNoteWithReverb(note[0], note[1], note[2], 'triangle');
        }, i * 250);
      });
    };
    
    // Bells every 8 seconds
    const bellInterval = setInterval(() => {
      if (this.isPlaying && Math.random() > 0.3) {
        playBells();
      }
    }, 8000);
    this.intervals.push(bellInterval as any);
    
    // Loop the entire song
    this.melodyTimeout = setTimeout(() => {
      if (this.isPlaying) {
        this.playAnimeVillageTheme();
      }
    }, melodyTime + 2000);
  }
  
  private playNote(frequency: number, duration: number, volume: number, waveform: OscillatorType) {
    const osc = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    osc.frequency.value = frequency;
    osc.type = waveform;
    
    const now = this.audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.02);
    gainNode.gain.setValueAtTime(volume * 0.9, now + duration/1000 - 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration/1000);
    
    osc.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    osc.start();
    osc.stop(now + duration/1000 + 0.1);
  }
  
  private playNoteWithReverb(frequency: number, duration: number, volume: number, waveform: OscillatorType) {
    const osc = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    const delay = this.audioContext.createDelay(0.5);
    const feedback = this.audioContext.createGain();
    const wetGain = this.audioContext.createGain();
    
    osc.frequency.value = frequency;
    osc.type = waveform;
    
    const now = this.audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.03);
    gainNode.gain.setValueAtTime(volume * 0.9, now + duration/1000 - 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration/1000);
    
    delay.delayTime.value = 0.05;
    feedback.gain.value = 0.3;
    wetGain.gain.value = 0.4;
    
    osc.connect(gainNode);
    gainNode.connect(this.masterGain);
    
    gainNode.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wetGain);
    wetGain.connect(this.masterGain);
    
    osc.start();
    osc.stop(now + duration/1000 + 0.2);
  }
}

// Create singleton instance
let animeVillageMusicInstance: AnimeVillageMusicGenerator | null = null;

export function getAnimeVillageMusic(): AnimeVillageMusicGenerator {
  if (!animeVillageMusicInstance) {
    animeVillageMusicInstance = new AnimeVillageMusicGenerator();
  }
  return animeVillageMusicInstance;
}