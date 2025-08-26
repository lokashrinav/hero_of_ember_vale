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

    // Create warm, magical atmosphere
    this.createWarmButterflyAmbience();
    
    // Add butterfly flutter sounds
    this.startButterflyFlutters();
    
    // Add warm sparkle sounds  
    this.startWarmSparkles();
    
    // Add gentle wind chimes
    this.startGentleChimes();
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

  private createWarmButterflyAmbience() {
    // Create warm, dreamy pad sounds like butterflies in sunshine
    const createWarmPad = (freq: number, gain: number) => {
      const osc = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      
      osc.frequency.value = freq;
      osc.type = 'triangle'; // Softer than sine for warmth
      
      // Gentle volume swells like breathing
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(gain, this.audioContext.currentTime + 2);
      
      osc.connect(gainNode);
      
      // Add warm filter
      const filter = this.audioContext.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 800;
      filter.Q.value = 0.5;
      
      gainNode.connect(filter);
      filter.connect(this.masterGain);
      osc.start();
      
      this.oscillators.push(osc);
      
      // Slow, dreamy pitch modulation
      const lfo = this.audioContext.createOscillator();
      lfo.frequency.value = 0.1; // Very slow
      lfo.type = 'sine';
      const lfoGain = this.audioContext.createGain();
      lfoGain.gain.value = freq * 0.02; // Gentle wobble
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();
      this.oscillators.push(lfo);
    };

    // Warm, magical chord (F major 7 - very warm and dreamy)
    createWarmPad(174.61, 0.03); // F3
    createWarmPad(220.00, 0.025); // A3
    createWarmPad(261.63, 0.02); // C4
    createWarmPad(329.63, 0.015); // E4
    createWarmPad(349.23, 0.01); // F4
  }

  private startButterflyFlutters() {
    const flutter = () => {
      if (!this.isPlaying) return;
      
      // Create multiple oscillators for butterfly wing flutter
      for (let i = 0; i < 3; i++) {
        const osc = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        const panner = this.audioContext.createStereoPanner();
        
        // High, soft frequencies that flutter up and down
        const baseFreq = 600 + Math.random() * 400 + i * 200;
        
        // Rapid frequency modulation for flutter effect
        osc.frequency.setValueAtTime(baseFreq, this.audioContext.currentTime);
        for (let j = 0; j < 10; j++) {
          const time = this.audioContext.currentTime + j * 0.05;
          osc.frequency.exponentialRampToValueAtTime(
            baseFreq * (1 + Math.random() * 0.3), 
            time
          );
        }
        
        osc.type = 'triangle'; // Soft waveform
        
        // Flutter envelope - quick and delicate
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.02, this.audioContext.currentTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.5);
        
        // Pan butterflies across stereo field
        panner.pan.value = Math.random() * 2 - 1;
        
        osc.connect(gainNode);
        gainNode.connect(panner);
        panner.connect(this.masterGain);
        
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.6);
      }
    };

    // Butterflies flutter by every few seconds
    const flutterInterval = setInterval(() => {
      if (!this.isPlaying) return;
      if (Math.random() > 0.4) {
        flutter();
      }
    }, 1500);
    
    this.intervals.push(flutterInterval as any);
    
    // Initial flutter
    setTimeout(() => flutter(), 500);
  }

  private startWarmSparkles() {
    const sparkle = () => {
      if (!this.isPlaying) return;
      
      // Create magical sparkle sounds - like fairy dust
      const numSparkles = 5 + Math.floor(Math.random() * 5);
      
      for (let i = 0; i < numSparkles; i++) {
        setTimeout(() => {
          if (!this.isPlaying) return;
          
          const osc = this.audioContext.createOscillator();
          const gainNode = this.audioContext.createGain();
          const filter = this.audioContext.createBiquadFilter();
          
          // Very high frequencies for sparkle effect
          const freq = 2000 + Math.random() * 3000;
          osc.frequency.value = freq;
          osc.type = 'sine';
          
          // Resonant filter for sparkly quality
          filter.type = 'bandpass';
          filter.frequency.value = freq;
          filter.Q.value = 10;
          
          // Very short, bright envelope
          gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
          gainNode.gain.linearRampToValueAtTime(0.03, this.audioContext.currentTime + 0.01);
          gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.2);
          
          osc.connect(filter);
          filter.connect(gainNode);
          gainNode.connect(this.masterGain);
          
          osc.start();
          osc.stop(this.audioContext.currentTime + 0.3);
        }, i * 50);
      }
    };

    // Sparkles happen occasionally
    const sparkleInterval = setInterval(() => {
      if (!this.isPlaying) return;
      if (Math.random() > 0.6) {
        sparkle();
      }
    }, 3000);
    
    this.intervals.push(sparkleInterval as any);
    
    // Initial sparkle
    setTimeout(() => sparkle(), 1000);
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