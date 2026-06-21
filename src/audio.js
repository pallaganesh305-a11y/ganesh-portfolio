export class AmbientSynth {
  constructor() {
    this.audioCtx = null;
    this.osc1 = null;
    this.osc2 = null;
    this.filter = null;
    this.gainNode = null;
    this.isPlaying = false;
  }
  
  initAudio() {
    // Create Audio Context
    this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Lowpass filter for deep spacey tone
    this.filter = this.audioCtx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(140, this.audioCtx.currentTime);
    this.filter.Q.setValueAtTime(5, this.audioCtx.currentTime);
    
    // Gain node to control volumes and handle fades
    this.gainNode = this.audioCtx.createGain();
    this.gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
    
    // First Oscillator (Deep base drone)
    this.osc1 = this.audioCtx.createOscillator();
    this.osc1.type = 'sawtooth';
    this.osc1.frequency.setValueAtTime(55, this.audioCtx.currentTime); // A1 note
    
    // Second Oscillator (Fifth harmonic note harmony)
    this.osc2 = this.audioCtx.createOscillator();
    this.osc2.type = 'triangle';
    this.osc2.frequency.setValueAtTime(82.4, this.audioCtx.currentTime); // E2 note
    
    // LFO to modulate filter cutoff for pulsing movement
    this.lfo = this.audioCtx.createOscillator();
    this.lfo.type = 'sine';
    this.lfo.frequency.setValueAtTime(0.1, this.audioCtx.currentTime); // Slow sweep
    
    this.lfoGain = this.audioCtx.createGain();
    this.lfoGain.gain.setValueAtTime(40, this.audioCtx.currentTime); // Cutoff sweep range
    
    // Connections
    this.osc1.connect(this.filter);
    this.osc2.connect(this.filter);
    this.filter.connect(this.gainNode);
    this.gainNode.connect(this.audioCtx.destination);
    
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.filter.frequency); // Modulate cutoff frequency
    
    // Start oscillators
    this.osc1.start();
    this.osc2.start();
    this.lfo.start();
  }
  
  toggle() {
    if (!this.audioCtx) {
      this.initAudio();
    }
    
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    
    if (this.isPlaying) {
      // Fade out to avoid clicks
      this.gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 1.5);
      setTimeout(() => {
        if (!this.isPlaying) this.audioCtx.suspend();
      }, 1500);
      this.isPlaying = false;
    } else {
      this.isPlaying = true;
      // Fade in to deep drone
      this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, this.audioCtx.currentTime);
      this.gainNode.gain.linearRampToValueAtTime(0.12, this.audioCtx.currentTime + 2.0);
    }
    
    return this.isPlaying;
  }
}
