export class DemonKingMusic {
  private static audioContext: AudioContext | null = null;
  private static gainNode: GainNode | null = null;
  private static oscillators: OscillatorNode[] = [];
  private static isPlaying = false;
  private static animationId: number | null = null;

  static play(volume: number = 0.3) {
    if (this.isPlaying) return;
    
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.gainNode = this.audioContext.createGain();
    this.gainNode.connect(this.audioContext.destination);
    this.gainNode.gain.value = volume;
    this.isPlaying = true;
    
    this.playDarkOrganChords();
    this.playEvilBassline();
    this.playOminousDrums();
    this.playDemonicMelody();
  }

  private static playDarkOrganChords() {
    if (!this.audioContext || !this.gainNode) return;
    
    const playChord = () => {
      if (!this.isPlaying || !this.audioContext || !this.gainNode) return;
      
      // Dark minor chord progressions
      const chords = [
        [65.41, 77.78, 98.00],  // C minor
        [73.42, 87.31, 110.00], // D# minor
        [58.27, 69.30, 87.31],  // Bb minor
        [61.74, 73.42, 92.50]   // B minor
      ];
      
      const currentChord = chords[Math.floor(Math.random() * chords.length)];
      
      currentChord.forEach((freq, index) => {
        const osc = this.audioContext!.createOscillator();
        const chordGain = this.audioContext!.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.value = freq;
        
        chordGain.gain.setValueAtTime(0, this.audioContext!.currentTime);
        chordGain.gain.linearRampToValueAtTime(0.15, this.audioContext!.currentTime + 0.1);
        chordGain.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 4);
        
        // Add distortion for evil sound
        const distortion = this.audioContext!.createWaveShaper();
        distortion.curve = this.makeDistortionCurve(100);
        
        osc.connect(distortion);
        distortion.connect(chordGain);
        chordGain.connect(this.gainNode!);
        
        osc.start();
        osc.stop(this.audioContext!.currentTime + 4);
        this.oscillators.push(osc);
      });
      
      setTimeout(() => playChord(), 3500);
    };
    
    playChord();
  }

  private static playEvilBassline() {
    if (!this.audioContext || !this.gainNode) return;
    
    const playBass = () => {
      if (!this.isPlaying || !this.audioContext || !this.gainNode) return;
      
      const bassNotes = [32.70, 29.14, 27.50, 30.87]; // C1, A#0, A0, B0
      let noteIndex = 0;
      
      const playNote = () => {
        if (!this.isPlaying || !this.audioContext || !this.gainNode) return;
        
        const osc = this.audioContext!.createOscillator();
        const bassGain = this.audioContext!.createGain();
        
        osc.type = 'square';
        osc.frequency.value = bassNotes[noteIndex];
        
        bassGain.gain.setValueAtTime(0.3, this.audioContext!.currentTime);
        bassGain.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.5);
        
        osc.connect(bassGain);
        bassGain.connect(this.gainNode!);
        
        osc.start();
        osc.stop(this.audioContext!.currentTime + 0.5);
        this.oscillators.push(osc);
        
        noteIndex = (noteIndex + 1) % bassNotes.length;
        setTimeout(playNote, 500);
      };
      
      playNote();
    };
    
    playBass();
  }

  private static playOminousDrums() {
    if (!this.audioContext || !this.gainNode) return;
    
    const playDrum = () => {
      if (!this.isPlaying || !this.audioContext || !this.gainNode) return;
      
      // Deep boom sound
      const osc = this.audioContext!.createOscillator();
      const drumGain = this.audioContext!.createGain();
      const filter = this.audioContext!.createBiquadFilter();
      
      osc.type = 'sine';
      osc.frequency.value = 50;
      osc.frequency.exponentialRampToValueAtTime(20, this.audioContext!.currentTime + 0.2);
      
      filter.type = 'lowpass';
      filter.frequency.value = 100;
      
      drumGain.gain.setValueAtTime(0.5, this.audioContext!.currentTime);
      drumGain.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.3);
      
      osc.connect(filter);
      filter.connect(drumGain);
      drumGain.connect(this.gainNode!);
      
      osc.start();
      osc.stop(this.audioContext!.currentTime + 0.3);
      this.oscillators.push(osc);
      
      // Repeat pattern
      setTimeout(playDrum, 1000);
    };
    
    // Start with double hit pattern
    playDrum();
    setTimeout(playDrum, 150);
  }

  private static playDemonicMelody() {
    if (!this.audioContext || !this.gainNode) return;
    
    const playMelody = () => {
      if (!this.isPlaying || !this.audioContext || !this.gainNode) return;
      
      // Tritone (devil's interval) based melody
      const melody = [
        261.63, 369.99, 261.63, 246.94,  // C4, F#4, C4, B3
        233.08, 329.63, 233.08, 207.65   // Bb3, E4, Bb3, Ab3
      ];
      
      melody.forEach((freq, index) => {
        if (!this.audioContext || !this.gainNode) return;
        
        setTimeout(() => {
          if (!this.isPlaying || !this.audioContext || !this.gainNode) return;
          
          const osc = this.audioContext!.createOscillator();
          const melodyGain = this.audioContext!.createGain();
          const vibrato = this.audioContext!.createOscillator();
          const vibratoGain = this.audioContext!.createGain();
          
          // Main oscillator
          osc.type = 'triangle';
          osc.frequency.value = freq;
          
          // Add vibrato for eerie effect
          vibrato.frequency.value = 6;
          vibratoGain.gain.value = 5;
          vibrato.connect(vibratoGain);
          vibratoGain.connect(osc.frequency);
          
          melodyGain.gain.setValueAtTime(0, this.audioContext!.currentTime);
          melodyGain.gain.linearRampToValueAtTime(0.1, this.audioContext!.currentTime + 0.05);
          melodyGain.gain.exponentialRampToValueAtTime(0.01, this.audioContext!.currentTime + 0.4);
          
          osc.connect(melodyGain);
          melodyGain.connect(this.gainNode!);
          
          vibrato.start();
          osc.start();
          osc.stop(this.audioContext!.currentTime + 0.4);
          vibrato.stop(this.audioContext!.currentTime + 0.4);
          
          this.oscillators.push(osc);
          this.oscillators.push(vibrato);
        }, index * 400);
      });
      
      setTimeout(() => playMelody(), 4000);
    };
    
    setTimeout(() => playMelody(), 2000);
  }

  private static makeDistortionCurve(amount: number) {
    const samples = 44100;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;
    
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    
    return curve;
  }

  static stop() {
    this.isPlaying = false;
    
    this.oscillators.forEach(osc => {
      try {
        osc.stop();
      } catch (e) {
        // Already stopped
      }
    });
    
    this.oscillators = [];
    
    if (this.gainNode) {
      this.gainNode.gain.exponentialRampToValueAtTime(0.001, 
        this.audioContext?.currentTime ? this.audioContext.currentTime + 0.5 : 0.5);
    }
    
    setTimeout(() => {
      if (this.audioContext && this.audioContext.state !== 'closed') {
        this.audioContext.close();
      }
      this.audioContext = null;
      this.gainNode = null;
    }, 600);
  }
}