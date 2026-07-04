// ProgressBar Component - Animated progress bar with glow

import { motion } from 'framer-motion';
import { cn } from '../../../core/utils/helpers';

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  showGlow?: boolean;
  animated?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeStyles = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export function ProgressBar({
  value,
  max = 100,
  color = 'accent-cyan',
  showGlow = true,
  animated = true,
  size = 'md',
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className={cn('progress-bar', sizeStyles[size], className)}>
      <motion.div
        className={cn(
          'progress-bar-fill',
          `bg-gradient-to-r from-${color} to-${color}`,
          color === 'accent-cyan' && 'bg-gradient-to-r from-accent-cyan to-cyan-400',
          color === 'accent-emerald' && 'bg-gradient-to-r from-accent-emerald to-emerald-400',
          color === 'accent-gold' && 'bg-gradient-to-r from-accent-gold to-amber-400',
          color === 'accent-purple' && 'bg-gradient-to-r from-accent-purple to-purple-400',
          color === 'accent-crimson' && 'bg-gradient-to-r from-accent-crimson to-red-400',
          color === 'accent-silver' && 'bg-gradient-to-r from-accent-silver to-gray-400',
          showGlow && 'shadow-sm'
        )}
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: animated ? 0.7 : 0, ease: 'easeOut' }}
      />
      {showGlow && (
        <div
          className={cn(
            'progress-bar-glow bg-accent-cyan',
            color === 'accent-cyan' && 'bg-accent-cyan',
            color === 'accent-emerald' && 'bg-accent-emerald',
            color === 'accent-gold' && 'bg-accent-gold',
            color === 'accent-purple' && 'bg-accent-purple',
            color === 'accent-crimson' && 'bg-accent-crimson',
            color === 'accent-silver' && 'bg-accent-silver'
          )}
          style={{ width: `${percentage}%` }}
        />
      )}
    </div>
  );
}

interface CircularProgressProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  showText?: boolean;
  className?: string;
}

export function CircularProgress({
  value,
  max = 100,
  size = 80,
  strokeWidth = 6,
  color = '#06b6d4',
  showText = true,
  className,
}: CircularProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      {showText && (
        <span className="absolute text-sm font-medium text-text-primary">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}
