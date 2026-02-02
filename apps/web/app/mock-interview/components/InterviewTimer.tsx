import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, AlertTriangle } from 'lucide-react';

interface InterviewTimerProps {
  expiresAt: Date;
  onTimeUp: () => void;
}

export default function InterviewTimer({
  expiresAt,
  onTimeUp,
}: InterviewTimerProps) {
  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    const now = new Date();
    return Math.max(
      0,
      Math.floor((expiresAt.getTime() - now.getTime()) / 1000)
    );
  });
  const [hasCalledTimeUp, setHasCalledTimeUp] = useState(false);

  // Update timer every second
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const remaining = Math.max(
        0,
        Math.floor((expiresAt.getTime() - now.getTime()) / 1000)
      );
      setRemainingSeconds(remaining);

      if (remaining <= 0 && !hasCalledTimeUp) {
        setHasCalledTimeUp(true);
        onTimeUp();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, onTimeUp, hasCalledTimeUp]);

  // Format time as MM:SS
  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Determine warning state
  const isUrgent = remainingSeconds <= 30;
  const isWarning = remainingSeconds <= 120 && !isUrgent;
  const isExpired = remainingSeconds <= 0;

  // Get colors based on state
  const getColors = () => {
    if (isExpired || isUrgent) {
      return {
        bg: 'bg-red-50',
        text: 'text-red-700',
        ring: 'ring-red-200',
        icon: 'text-red-500',
        pulse: true,
      };
    }
    if (isWarning) {
      return {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        ring: 'ring-amber-200',
        icon: 'text-amber-500',
        pulse: false,
      };
    }
    return {
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      ring: 'ring-slate-200',
      icon: 'text-slate-500',
      pulse: false,
    };
  };

  const colors = getColors();

  return (
    <div className="flex items-center gap-2">
      <motion.div
        className={`flex items-center gap-2 rounded-lg px-3 py-1.5 ${colors.bg} ring-1 ${colors.ring}`}
        animate={colors.pulse ? { scale: [1, 1.02, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1 }}
      >
        {isUrgent || isWarning ? (
          <AlertTriangle className={`h-4 w-4 ${colors.icon}`} />
        ) : (
          <Clock className={`h-4 w-4 ${colors.icon}`} />
        )}
        <span className={`font-mono text-sm font-semibold ${colors.text}`}>
          {formatTime(remainingSeconds)}
        </span>
      </motion.div>

      {/* Time Running Out Warning */}
      <AnimatePresence>
        {isWarning && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="text-xs text-amber-600"
          >
            Running low!
          </motion.span>
        )}
        {isUrgent && !isExpired && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="text-xs font-medium text-red-600"
          >
            Almost out of time!
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
