// Browser-based Text-to-Speech using Web Speech API (FREE)
// Following React best practices for browser API integration

// Voice configuration type
export interface VoiceConfig {
  rate?: number;
  pitch?: number;
  volume?: number;
  voiceName?: string;
}

// Check if speech synthesis is available
export function isSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window;
}

// Get available voices
export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  return window.speechSynthesis.getVoices();
}

// Get preferred voice for interviews (professional, clear voice)
export function getPreferredVoice(): SpeechSynthesisVoice | null {
  const voices = getAvailableVoices();

  // Prefer these voices in order for interview scenarios
  const preferredNames = [
    'Google US English',
    'Samantha',
    'Alex',
    'Microsoft Aria Online',
    'Google UK English Female',
  ];

  // Try to find preferred voice
  for (const name of preferredNames) {
    const voice = voices.find((v) => v.name.includes(name));
    if (voice) return voice;
  }

  // Fallback: any English voice
  const englishVoice = voices.find((v) => v.lang.startsWith('en'));
  return englishVoice || voices[0] || null;
}

// Speak text with configuration
export function speak(text: string, config: VoiceConfig = {}): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!isSpeechSupported()) {
      reject(new Error('Speech synthesis not supported in this browser'));
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    // Apply configuration with sensible defaults for interviews
    utterance.rate = config.rate ?? 0.95; // Slightly slower for clarity
    utterance.pitch = config.pitch ?? 1.0;
    utterance.volume = config.volume ?? 1.0;

    // Set voice
    if (config.voiceName) {
      const voices = getAvailableVoices();
      const selectedVoice = voices.find((v) => v.name === config.voiceName);
      if (selectedVoice) utterance.voice = selectedVoice;
    } else {
      const preferredVoice = getPreferredVoice();
      if (preferredVoice) utterance.voice = preferredVoice;
    }

    utterance.onend = () => resolve();
    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      reject(new Error(`Speech synthesis error: ${event.error}`));
    };

    window.speechSynthesis.speak(utterance);
  });
}

// Stop current speech
export function stopSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

// Check if currently speaking
export function isSpeaking(): boolean {
  if (!isSpeechSupported()) return false;
  return window.speechSynthesis.speaking;
}

// Pause speech
export function pauseSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.pause();
  }
}

// Resume speech
export function resumeSpeaking(): void {
  if (isSpeechSupported()) {
    window.speechSynthesis.resume();
  }
}

// React hook for speech synthesis - Following React best practices
export function useSpeechSynthesis() {
  const [speaking, setSpeaking] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [supported, setSupported] = React.useState(false);
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);

  React.useEffect(() => {
    // Check support on mount
    setSupported(isSpeechSupported());

    if (!isSpeechSupported()) return;

    // Load voices
    const loadVoices = () => {
      setVoices(getAvailableVoices());
    };

    // Voices might not be loaded immediately
    loadVoices();

    // Some browsers load voices asynchronously
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      // Cleanup on unmount
      stopSpeaking();
    };
  }, []);

  const speakText = React.useCallback(
    async (text: string, config?: VoiceConfig) => {
      try {
        setSpeaking(true);
        setPaused(false);
        await speak(text, config);
      } catch (error) {
        console.error('Speech error:', error);
        throw error;
      } finally {
        setSpeaking(false);
        setPaused(false);
      }
    },
    []
  );

  const stop = React.useCallback(() => {
    stopSpeaking();
    setSpeaking(false);
    setPaused(false);
  }, []);

  const pause = React.useCallback(() => {
    pauseSpeaking();
    setPaused(true);
  }, []);

  const resume = React.useCallback(() => {
    resumeSpeaking();
    setPaused(false);
  }, []);

  return {
    speak: speakText,
    stop,
    pause,
    resume,
    speaking,
    paused,
    supported,
    voices,
  };
}

// For non-React usage, just import the functions directly
export const speech = {
  speak,
  stop: stopSpeaking,
  pause: pauseSpeaking,
  resume: resumeSpeaking,
  isSpeaking,
  isSupported: isSpeechSupported,
  getVoices: getAvailableVoices,
  getPreferredVoice,
};

// Note: This needs React import
import * as React from 'react';
