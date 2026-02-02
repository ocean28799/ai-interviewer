'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Loader2 } from 'lucide-react';
import { speak, stopSpeaking, isSpeechSupported } from '../../lib/speech';

interface SpeakButtonProps {
  text: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'minimal';
}

export default function SpeakButton({
  text,
  className = '',
  size = 'sm',
  variant = 'default',
}: SpeakButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const sizeClasses = {
    sm: 'h-7 w-7',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
  };

  const iconSizes = {
    sm: 'h-3.5 w-3.5',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const handleSpeak = useCallback(async () => {
    if (!isSpeechSupported()) {
      console.warn('Speech synthesis not supported');
      return;
    }

    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    try {
      setIsLoading(true);
      setIsSpeaking(true);
      await speak(text, {
        rate: 0.92,
        pitch: 1.0,
        volume: 1.0,
      });
    } catch (error) {
      console.error('Speech error:', error);
    } finally {
      setIsLoading(false);
      setIsSpeaking(false);
    }
  }, [text, isSpeaking]);

  if (!isSpeechSupported()) {
    return null;
  }

  if (variant === 'minimal') {
    return (
      <motion.button
        onClick={handleSpeak}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={`inline-flex items-center justify-center rounded-full text-slate-400 transition-colors hover:text-indigo-600 ${className}`}
        title={isSpeaking ? 'Stop speaking' : 'Listen to this'}
      >
        {isLoading ? (
          <Loader2 className={`${iconSizes[size]} animate-spin`} />
        ) : isSpeaking ? (
          <VolumeX className={iconSizes[size]} />
        ) : (
          <Volume2 className={iconSizes[size]} />
        )}
      </motion.button>
    );
  }

  return (
    <motion.button
      onClick={handleSpeak}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`inline-flex ${sizeClasses[size]} items-center justify-center rounded-lg transition-all ${
        isSpeaking
          ? 'bg-indigo-100 text-indigo-600 ring-2 ring-indigo-500/30'
          : 'bg-slate-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'
      } ${className}`}
      title={isSpeaking ? 'Stop speaking' : 'Listen to this'}
    >
      {isLoading ? (
        <Loader2 className={`${iconSizes[size]} animate-spin`} />
      ) : isSpeaking ? (
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        >
          <VolumeX className={iconSizes[size]} />
        </motion.div>
      ) : (
        <Volume2 className={iconSizes[size]} />
      )}
    </motion.button>
  );
}
