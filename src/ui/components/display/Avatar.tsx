// Avatar Component - Level-based evolving avatar

import { motion } from 'framer-motion';
import { User, Crown, Star, Sparkles } from 'lucide-react';
import { cn } from '../../../core/utils/helpers';
import type { AvatarData } from '../../../core/types/entities';

interface AvatarProps {
  level: number;
  avatarData?: AvatarData;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  className?: string;
}

const sizeStyles = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

const iconSizes = {
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
};

function getEvolutionStage(level: number) {
  if (level >= 75) return { stage: 5, color: '#ec4899', glow: 'glow-purple' };
  if (level >= 50) return { stage: 4, color: '#f59e0b', glow: 'glow-gold' };
  if (level >= 30) return { stage: 3, color: '#a855f7', glow: 'glow-purple' };
  if (level >= 15) return { stage: 2, color: '#10b981', glow: 'glow-emerald' };
  return { stage: 1, color: '#06b6d4', glow: 'glow-cyan' };
}

export function Avatar({
  level,
  avatarData,
  size = 'md',
  showBadge = true,
  className,
}: AvatarProps) {
  const evolution = getEvolutionStage(level);
  const Icon = evolution.stage >= 4 ? Crown : evolution.stage >= 3 ? Sparkles : evolution.stage >= 2 ? Star : User;

  return (
    <motion.div
      className={cn('relative', sizeStyles[size], className)}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
    >
      <motion.div
        className={cn(
          'w-full h-full rounded-2xl flex items-center justify-center',
          'bg-gradient-to-br from-background-elevated to-background-secondary',
          'border-2 transition-all duration-300',
          evolution.glow
        )}
        style={{
          borderColor: evolution.color,
          backgroundColor: avatarData?.customColors?.primary
            ? `${avatarData.customColors.primary}20`
            : undefined,
        }}
        whileHover={{ scale: 1.05 }}
      >
        <Icon
          size={iconSizes[size]}
          style={{ color: avatarData?.customColors?.primary || evolution.color }}
          fill={evolution.stage >= 2 ? avatarData?.customColors?.primary || evolution.color : 'none'}
        />
      </motion.div>

      {showBadge && (
        <motion.div
          className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-background-secondary border border-surface-border flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <span className="text-xs font-bold text-text-primary">{level}</span>
        </motion.div>
      )}
    </motion.div>
  );
}

interface SkillIconProps {
  icon: string;
  color: string;
  level: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function SkillIcon({ color, level, size = 'md', className }: SkillIconProps) {
  const sizeValues = {
    sm: { container: 'w-8 h-8', icon: 14, badge: 'w-4 h-4 text-2xs' },
    md: { container: 'w-10 h-10', icon: 18, badge: 'w-5 h-5 text-xs' },
    lg: { container: 'w-14 h-14', icon: 24, badge: 'w-6 h-6 text-sm' },
  };

  return (
    <motion.div
      className={cn('relative', sizeValues[size].container, className)}
      whileHover={{ scale: 1.05 }}
    >
      <div
        className="w-full h-full rounded-xl flex items-center justify-center border"
        style={{
          backgroundColor: `${color}15`,
          borderColor: `${color}40`,
        }}
      >
        <div
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
      <div
        className={cn('absolute -bottom-1 -right-1 rounded-md flex items-center justify-center font-semibold border')}
        style={{
          backgroundColor: color,
          borderColor: color,
        }}
      >
        <span className={sizeValues[size].badge}>{level}</span>
      </div>
    </motion.div>
  );
}
