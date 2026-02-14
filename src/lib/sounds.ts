'use client';

import { Howl } from 'howler';

// Sound URLs - Using free retro sound effects
// You can replace these with your own sound files in /public/sounds/
const SOUND_URLS = {
  // Correct guess - happy beep
  correct: 'data:audio/wav;base64,UklGRl9vT19teleporated',
  // Wrong guess - error buzz
  wrong: 'data:audio/wav;base64,UklGRl9vT19teleporated',
  // Win - victory fanfare
  win: 'data:audio/wav;base64,UklGRl9vT19teleporated',
  // Lose - game over
  lose: 'data:audio/wav;base64,UklGRl9vT19teleporated',
  // Button click
  click: 'data:audio/wav;base64,UklGRl9vT19teleporated',
  // Start game
  start: 'data:audio/wav;base64,UklGRl9vT19teleporated',
};

// Web Audio API based sound synthesis for retro arcade sounds
class ArcadeSounds {
  private audioContext: AudioContext | null = null;
  private enabled: boolean = true;

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return this.audioContext;
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  // Generate retro beep sound
  private playTone(frequency: number, duration: number, type: OscillatorType = 'square', volume: number = 0.3) {
    if (!this.enabled) return;
    
    try {
      const ctx = this.getContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch (error) {
      console.log('Audio not available:', error);
    }
  }

  // Correct guess - happy ascending beeps
  playCorrect() {
    if (!this.enabled) return;
    this.playTone(523, 0.1, 'square', 0.2); // C5
    setTimeout(() => this.playTone(659, 0.1, 'square', 0.2), 100); // E5
    setTimeout(() => this.playTone(784, 0.15, 'square', 0.2), 200); // G5
  }

  // Wrong guess - descending buzz
  playWrong() {
    if (!this.enabled) return;
    this.playTone(200, 0.15, 'sawtooth', 0.15);
    setTimeout(() => this.playTone(150, 0.2, 'sawtooth', 0.15), 150);
  }

  // Win - victory fanfare
  playWin() {
    if (!this.enabled) return;
    const notes = [523, 659, 784, 1047, 784, 659, 784, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.15, 'square', 0.2), i * 100);
    });
  }

  // Lose - sad descending
  playLose() {
    if (!this.enabled) return;
    const notes = [392, 349, 330, 294, 262];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.2, 'triangle', 0.2), i * 150);
    });
  }

  // Button click
  playClick() {
    if (!this.enabled) return;
    this.playTone(800, 0.05, 'square', 0.1);
  }

  // Start game
  playStart() {
    if (!this.enabled) return;
    this.playTone(262, 0.1, 'square', 0.15); // C4
    setTimeout(() => this.playTone(330, 0.1, 'square', 0.15), 100); // E4
    setTimeout(() => this.playTone(392, 0.1, 'square', 0.15), 200); // G4
    setTimeout(() => this.playTone(523, 0.2, 'square', 0.2), 300); // C5
  }

  // Key press
  playKeyPress() {
    if (!this.enabled) return;
    this.playTone(440, 0.03, 'square', 0.08);
  }

  // Hover sound
  playHover() {
    if (!this.enabled) return;
    this.playTone(600, 0.02, 'sine', 0.05);
  }
}

// Singleton instance
export const arcadeSounds = new ArcadeSounds();

// React hook for sound effects
import { useCallback, useState } from 'react';

export function useSounds() {
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleSound = useCallback(() => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    arcadeSounds.setEnabled(newState);
  }, [soundEnabled]);

  return {
    soundEnabled,
    toggleSound,
    playCorrect: () => arcadeSounds.playCorrect(),
    playWrong: () => arcadeSounds.playWrong(),
    playWin: () => arcadeSounds.playWin(),
    playLose: () => arcadeSounds.playLose(),
    playClick: () => arcadeSounds.playClick(),
    playStart: () => arcadeSounds.playStart(),
    playKeyPress: () => arcadeSounds.playKeyPress(),
    playHover: () => arcadeSounds.playHover(),
  };
}
