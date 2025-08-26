// Generate warm butterfly-like village sounds
export class VillageAudioGenerator {
  private audioContext: AudioContext;
  private masterGain: GainNode;
  private isPlaying: boolean = false;
  private oscillators: OscillatorNode[] = [];
  private intervals: number[] = [];

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.audioContext.createGain();
    this.masterGain.gain.value = 0.2;
    this.masterGain.connect(this.audioContext.destination);
  }

  start() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    // Create warm, peaceful atmosphere
    this.createWarmAmbience();
    
    // Add gentle wind chimes (the part you liked)
    this.startGentleChimes();
    
    // Add soft breeze sounds
    this.startSoftBreeze();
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

  private createWarmAmbience() {
    // Create simple, clean ambient background
    const createCleanPad = (freq: number, gain: number) => {
      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      osc.frequency.value = freq;
      osc.type = 'sine'; // Pure, clean tone
      
      // Steady volume, no swells
      gainNode.gain.value = gain;
      
      osc.connect(gainNode);
      
      // Warm filter to remove harshness
      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1200;
      filter.Q.value = 0.3;
      
      gainNode.connect(filter);
      filter.connect(this.masterGain);
      osc.start();
      
      this.oscillators.push(osc);
    };

    // Simple, peaceful C major chord
    createCleanPad(130.81, 0.02); // C3
    createCleanPad(164.81, 0.015); // E3
    createCleanPad(196.00, 0.01); // G3
    createCleanPad(261.63, 0.008); // C4
  }

  private startSoftBreeze() {
    // Create gentle breeze sounds using filtered noise
    const createBreeze = () => {
      if (!this.isPlaying) return;
      
      // Create white noise
      const bufferSize = this.audioContext.sampleRate * 3; // 3 seconds
      const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
      const output = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      
      const whiteNoise = this.audioContext.createBufferSource();
      whiteNoise.buffer = buffer;
      whiteNoise.loop = true;
      
      // Filter to make it sound like wind
      const filter1 = this.audioContext.createBiquadFilter();
      filter1.type = 'lowpass';
      filter1.frequency.value = 400;
      filter1.Q.value = 0.5;
      
      const filter2 = this.audioContext.createBiquadFilter();
      filter2.type = 'highpass';
      filter2.frequency.value = 100;
      filter2.Q.value = 0.5;
      
      // Volume control
      const gainNode = this.audioContext.createGain();
      gainNode.gain.value = 0.03;
      
      // Add slight volume modulation for natural wind
      const lfo = this.audioContext.createOscillator();
      lfo.frequency.value = 0.2;
      lfo.type = 'sine';
      const lfoGain = this.audioContext.createGain();
      lfoGain.gain.value = 0.01;
      
      lfo.connect(lfoGain);
      lfoGain.connect(gainNode.gain);
      
      whiteNoise.connect(filter1);
      filter1.connect(filter2);
      filter2.connect(gainNode);
      gainNode.connect(this.masterGain);
      
      whiteNoise.start();
      lfo.start();
      
      // Store for cleanup
      this.oscillators.push(lfo);
      
      // Stop after 30 seconds and restart
      setTimeout(() => {
        try {
          whiteNoise.stop();
          lfo.stop();
        } catch(e) {}
        
        if (this.isPlaying) {
          setTimeout(() => createBreeze(), 5000);
        }
      }, 30000);
    };
    
    // Start breeze
    setTimeout(() => createBreeze(), 500);
  }

  private startGentleChimes() {
    const chime = () => {
      if (!this.isPlaying) return;
      
      // Create soft, warm wind chime sounds
      const notes = [
        440,    // A4
        554.37, // C#5
        659.25, // E5
        880,    // A5
        1108.73 // C#6
      ];
      
      // Play 3-5 random notes
      const numNotes = 3 + Math.floor(Math.random() * 3);
      const usedNotes = [];
      
      for (let i = 0; i < numNotes; i++) {
        setTimeout(() => {
          if (!this.isPlaying) return;
          
          const note = notes[Math.floor(Math.random() * notes.length)];
          usedNotes.push(note);
          
          const osc = this.audioContext.createOscillator();
          const gainNode = this.audioContext.createGain();
          
          // Add slight detuning for warmth
          osc.frequency.value = note * (1 + (Math.random() - 0.5) * 0.01);
          osc.type = 'triangle';
          
          // Soft attack and long decay
          gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.02, this.audioContext.currentTime + 0.05);
          gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 2);
          
          // Add reverb-like echo
          const delay = this.audioContext.createDelay(1);
          delay.delayTime.value = 0.1;
          const feedback = this.audioContext.createGain();
          feedback.gain.value = 0.3;
          
          osc.connect(gainNode);
          gainNode.connect(delay);
          delay.connect(feedback);
          feedback.connect(delay);
          gainNode.connect(this.masterGain);
          delay.connect(this.masterGain);
          
          osc.start();
          osc.stop(this.audioContext.currentTime + 3);
        }, i * 200);
      }
    };

    // Gentle chimes every 6-10 seconds
    const chimeInterval = setInterval(() => {
      if (!this.isPlaying) return;
      if (Math.random() > 0.3) {
        chime();
      }
    }, 6000);
    
    this.intervals.push(chimeInterval as any);
    
    // Initial chime after a moment
    setTimeout(() => chime(), 1500);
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