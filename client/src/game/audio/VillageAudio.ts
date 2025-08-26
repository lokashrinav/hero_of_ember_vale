// Generate actual village ambient sounds programmatically
export class VillageAudioGenerator {
  private audioContext: AudioContext;
  private masterGain: GainNode;
  private isPlaying: boolean = false;
  private oscillators: OscillatorNode[] = [];
  private intervals: number[] = [];

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.15;
    this.masterGain.connect(this.audioContext.destination);
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    // Create warm village ambient drone
    this.createAmbientDrone();
    
    // Add bird chirping
    this.startBirdSounds();
    
    // Add village bell chimes
    this.startBellChimes();
    
    // Add footstep/activity sounds
    this.startActivitySounds();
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
    
    // Clear all intervals
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals = [];
  }

  private createAmbientDrone() {
    // Create a warm, low frequency drone for village atmosphere
    const createDroneOsc = (freq: number, gain: number) => {
      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      osc.frequency.value = freq;
      osc.type = 'sine';
      gainNode.gain.value = gain;
      
      osc.connect(gainNode);
      gainNode.connect(this.masterGain);
      osc.start();
      
      this.oscillators.push(osc);
      
      // Slight frequency modulation for warmth
      const lfo = this.audioContext.createOscillator();
      lfo.frequency.value = 0.2;
      lfo.type = 'sine';
      const lfoGain = this.audioContext.createGain();
      lfoGain.gain.value = freq * 0.01;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();
      this.oscillators.push(lfo);
    };

    // Warm drone frequencies (C major chord)
    createDroneOsc(65.41, 0.05);  // C2
    createDroneOsc(82.41, 0.04);  // E2
    createDroneOsc(98.00, 0.03);  // G2
    createDroneOsc(130.81, 0.02); // C3
  }

  private startBirdSounds() {
    const chirp = () => {
      if (!this.isPlaying) return;
      
      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      // Random bird frequency
      const baseFreq = 1200 + Math.random() * 800;
      osc.frequency.setValueAtTime(baseFreq, this.audioContext.currentTime);
      osc.frequency.exponentialRampToValueAtTime(
        baseFreq * 1.2, 
        this.audioContext.currentTime + 0.05
      );
      osc.frequency.exponentialRampToValueAtTime(
        baseFreq * 0.8, 
        this.audioContext.currentTime + 0.1
      );
      
      osc.type = 'sine';
      
      // Quick chirp envelope
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);
      
      osc.connect(gainNode);
      gainNode.connect(this.masterGain);
      
      osc.start();
      osc.stop(this.audioContext.currentTime + 0.15);
      
      // Double chirp sometimes
      if (Math.random() > 0.5) {
        setTimeout(() => {
          if (!this.isPlaying) return;
          const osc2 = this.audioContext.createOscillator();
          const gainNode2 = this.audioContext.createGain();
          
          osc2.frequency.setValueAtTime(baseFreq * 1.1, this.audioContext.currentTime);
          osc2.frequency.exponentialRampToValueAtTime(
            baseFreq * 1.3, 
            this.audioContext.currentTime + 0.05
          );
          
          osc2.type = 'sine';
          
          gainNode2.gain.setValueAtTime(0, this.audioContext.currentTime);
          gainNode2.gain.linearRampToValueAtTime(0.08, this.audioContext.currentTime + 0.01);
          gainNode2.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.08);
          
          osc2.connect(gainNode2);
          gainNode2.connect(this.masterGain);
          
          osc2.start();
          osc2.stop(this.audioContext.currentTime + 0.1);
        }, 120);
      }
    };

    // Random bird chirps
    const birdInterval = setInterval(() => {
      if (!this.isPlaying) return;
      if (Math.random() > 0.7) {
        chirp();
      }
    }, 2000);
    
    this.intervals.push(birdInterval as any);
  }

  private startBellChimes() {
    const chime = () => {
      if (!this.isPlaying) return;
      
      // Bell fundamental and harmonics
      const fundamentals = [523.25, 659.25, 783.99]; // C5, E5, G5
      
      fundamentals.forEach((freq, i) => {
        setTimeout(() => {
          if (!this.isPlaying) return;
          
          // Create multiple harmonics for bell sound
          [1, 2, 2.7, 3.4, 4.2].forEach((harmonic, h) => {
            const osc = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            osc.frequency.value = freq * harmonic;
            osc.type = 'sine';
            
            // Bell envelope with longer decay
            const attackTime = 0.005;
            const decayTime = 2.5 - h * 0.3;
            const gain = 0.05 / (h + 1);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(gain, this.audioContext.currentTime + attackTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + decayTime);
            
            osc.connect(gainNode);
            gainNode.connect(this.masterGain);
            
            osc.start();
            osc.stop(this.audioContext.currentTime + decayTime + 0.1);
          });
        }, i * 300);
      });
    };

    // Bell chimes every 10-15 seconds
    const bellInterval = setInterval(() => {
      if (!this.isPlaying) return;
      chime();
    }, 10000 + Math.random() * 5000);
    
    this.intervals.push(bellInterval as any);
    
    // Initial chime
    setTimeout(() => chime(), 2000);
  }

  private startActivitySounds() {
    const footstep = () => {
      if (!this.isPlaying) return;
      
      // Create noise buffer for footstep
      const bufferSize = this.audioContext.sampleRate * 0.05;
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = this.audioContext.createBufferSource();
      noise.buffer = buffer;
      
      // Filter for thud sound
      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 100 + Math.random() * 50;
      filter.Q.value = 10;
      
      const gainNode = this.audioContext.createGain();
      gainNode.gain.setValueAtTime(0.15, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.05);
      
      noise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.masterGain);
      
      noise.start();
    };

    const hammerSound = () => {
      if (!this.isPlaying) return;
      
      // Metallic hammer strike
      const osc = this.audioContext.createOscillator();
      const osc2 = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      osc.frequency.value = 200 + Math.random() * 100;
      osc2.frequency.value = 350 + Math.random() * 150;
      osc.type = 'square';
      osc2.type = 'sawtooth';
      
      gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);
      
      osc.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.masterGain);
      
      osc.start();
      osc2.start();
      osc.stop(this.audioContext.currentTime + 0.1);
      osc2.stop(this.audioContext.currentTime + 0.1);
    };

    // Random activity sounds
    const activityInterval = setInterval(() => {
      if (!this.isPlaying) return;
      
      const chance = Math.random();
      if (chance > 0.8) {
        footstep();
        // Double footstep for walking
        if (Math.random() > 0.5) {
          setTimeout(() => footstep(), 300);
        }
      } else if (chance > 0.95) {
        hammerSound();
        // Multiple hammer strikes
        setTimeout(() => hammerSound(), 250);
        setTimeout(() => hammerSound(), 500);
      }
    }, 1500);
    
    this.intervals.push(activityInterval as any);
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