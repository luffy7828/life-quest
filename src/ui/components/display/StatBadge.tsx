// XP Badge and Level Indicator Components

import { motion } from 'framer-motion';
import { Flame, Star, TrendingUp, Zap } from 'lucide-react';
import { cn } from '../../../core/utils/helpers';
import { formatXp } from '../../../core/utils/helpers';

interface XPBadgeProps {
  xp: number;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  animated?: boolean;
  className?: string;
}

const xpSizeStyles = {
  sm: 'text-sm gap-1',
  md: 'text-lg gap-1.5',
  lg: 'text-2xl gap-2',
};

export function XPBadge({ xp, size = 'md', showIcon = true, animated = true, className }: XPBadgeProps) {
  return (
    <motion.div
      className={cn('inline-flex items-center font-semibold text-accent-cyan', xpSizeStyles[size], className)}
      initial={animated ? { scale: 0.8, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
    >
      {showIcon && <Zap size={size === 'lg' ? 24 : size === 'md' ? 18 : 14} className="text-accent-cyan" />}
      <span>{formatXp(xp)}</span>
    </motion.div>
  );
}

interface StreakBadgeProps {
  streak: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function StreakBadge({ streak, size = 'md', className }: StreakBadgeProps) {
  const getColor = () => {
    if (streak >= 30) return 'text-accent-gold';
    if (streak >= 14) return 'text-accent-purple';
    if (streak >= 7) return 'text-accent-emerald';
    return 'text-accent-crimson';
  };

  return (
    <motion.div
      className={cn('inline-flex items-center gap-1.5 font-semibold', getColor(), className)}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
    >
      <Flame size={size === 'lg' ? 24 : size === 'md' ? 18 : 14} className="animate-pulse" />
      <span className={size === 'lg' ? 'text-xl' : size === 'md' ? 'text-base' : 'text-sm'}>
        {streak}
      </span>
    </motion.div>
  );
}

interface LevelIndicatorProps {
  level: number;
  maxXp?: number;
  currentXp?: number;
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
  color?: string;
  className?: string;
}

export function LevelIndicator({
  level,
  maxXp = 100,
  currentXp = 0,
  size = 'md',
  showProgress = false,
  color = '#06b6d4',
  className,
}: LevelIndicatorProps) {
  const sizeStyles = {
    sm: { container: 'gap-2', badge: 'w-8 h-8 text-sm', progress: 'h-1' },
    md: { container: 'gap-3', badge: 'w-12 h-12 text-lg', progress: 'h-2' },
    lg: { container: 'gap-4', badge: 'w-16 h-16 text-2xl', progress: 'h-3' },
  };

  return (
    <div className={cn('flex items-center', sizeStyles[size].container, className)}>
      <motion.div
        className={cn(
          'flex items-center justify-center rounded-xl border-2 bg-background-secondary',
          sizeStyles[size].badge
        )}
        style={{ borderColor: color }}
        whileHover={{ scale: 1.05 }}
      >
        <span className="font-bold text-text-primary">{level}</span>
      </motion.div>

      {showProgress && (
        <div className="flex-1">
          <div className={cn('progress-bar', sizeStyles[size].progress)}>
            <motion.div
              className="progress-bar-fill rounded-full"
              style={{ backgroundColor: color }}
              initial={{ width: 0 }}
              animate={{ width: `${(currentXp / maxXp) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <p className="text-xs text-text-muted mt-1">
            {currentXp} / {maxXp} XP
          </p>
        </div>
      )}
    </div>
  );
}

interface RankTitleProps {
  level: number;
  className?: string;
}

const RANKS = [
  { level: 1, title: 'Novice', color: '#64748b' },
  { level: 5, title: 'Apprentice', color: '#94a3b8' },
  { level: 10, title: 'Adept', color: '#3b82f6' },
  { level: 20, title: 'Expert', color: '#06b6d4' },
  { level: 30, title: 'Master', color: '#10b981' },
  { level: 40, title: 'Grandmaster', color: '#f59e0b' },
  { level: 50, title: 'Sage', color: '#a855f7' },
  { level: 75, title: 'Legend', color: '#ec4899' },
  { level: 100, title: 'Transcendent', color: '#06b6d4' },
];

export function RankTitle({ level, className }: RankTitleProps) {
  let currentRank = RANKS[0];
  for (const rank of RANKS) {
    if (level >= rank.level) {
      currentRank = rank;
    }
  }

  return (
    <motion.div
      className={cn('inline-flex items-center gap-2', className)}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Star size={16} fill={currentRank.color} color={currentRank.color} />
      <span className="font-semibold" style={{ color: currentRank.color }}>
        {currentRank.title}
      </span>
    </motion.div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  color?: string;
  className?: string;
}

export function StatCard({ label, value, icon, trend, trendValue, color, className }: StatCardProps) {
  return (
    <motion.div
      className={cn(
        'glass p-4 rounded-xl flex items-center gap-4',
        className
      )}
      whileHover={{ scale: 1.02 }}
    >
      {icon && (
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}20` }}
        >
          {icon}
        </div>
      )}
      <div className="flex-1">
        <p className="text-xs text-text-muted uppercase tracking-wider">{label}</p>
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-text-primary">{value}</span>
          {trend && (
            <span
              className={cn(
                'flex items-center text-xs',
                trend === 'up' && 'text-accent-emerald',
                trend === 'down' && 'text-accent-crimson',
                trend === 'neutral' && 'text-text-muted'
              )}
            >
              <TrendingUp size={12} />
              {trendValue}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
