// Achievement Celebration Animation Component

import { motion, AnimatePresence } from 'framer-motion';
import { ReactNode } from 'react';
import { Star, Crown, Sparkles, Trophy, Flame } from 'lucide-react';
import { cn } from '../../../core/utils/helpers';

interface CelebrationProps {
  isActive: boolean;
  type: 'achievement' | 'level-up' | 'streak' | 'boss-victory';
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  children?: ReactNode;
  onComplete?: () => void;
}

const rarityStyles = {
  common: { color: '#94a3b8', glow: 'shadow-glow', particles: 8 },
  rare: { color: '#3b82f6', glow: 'shadow-glow-lg', particles: 12 },
  epic: { color: '#a855f7', glow: 'shadow-glow-purple', particles: 16 },
  legendary: { color: '#f59e0b', glow: 'shadow-glow-gold', particles: 24 },
};

export function Celebration({
  isActive,
  type,
  rarity = 'common',
  children,
  onComplete,
}: CelebrationProps) {
  const style = rarityStyles[rarity];

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {isActive && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop particles */}
          <div className="absolute inset-0 overflow-hidden">
            {Array.from({ length: style.particles }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full"
                style={{ backgroundColor: style.color }}
                initial={{
                  x: '50vw',
                  y: '50vh',
                  scale: 0,
                  opacity: 1,
                }}
                animate={{
                  x: `${Math.random() * 100}vw`,
                  y: `${Math.random() * 100}vh`,
                  scale: [0, 1, 0],
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.05,
                  ease: 'easeOut',
                }}
              />
            ))}
          </div>

          {/* Central content */}
          <motion.div
            className={cn('relative z-10')}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 15,
              delay: 0.1,
            }}
          >
            <motion.div
              className={cn(
                'w-32 h-32 rounded-3xl flex items-center justify-center',
                'bg-background-glass backdrop-blur-md border-2 shadow-glass-lg',
                style.glow
              )}
              style={{ borderColor: style.color }}
              animate={{
                boxShadow: [
                  `0 0 20px ${style.color}40`,
                  `0 0 40px ${style.color}60`,
                  `0 0 20px ${style.color}40`,
                ],
              }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              {type === 'achievement' && <Star size={48} fill={style.color} color={style.color} />}
              {type === 'level-up' && <Crown size={48} fill={style.color} color={style.color} />}
              {type === 'streak' && <Flame size={48} color={style.color} />}
              {type === 'boss-victory' && <Trophy size={48} color={style.color} />}
            </motion.div>

            {children && (
              <motion.div
                className="mt-6 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                {children}
              </motion.div>
            )}
          </motion.div>

          {/* Sparkle effects */}
          {rarity !== 'common' && (
            <div className="absolute inset-0 pointer-events-none">
              {Array.from({ length: rarity === 'legendary' ? 8 : 4 }).map((_, i) => (
                <motion.div
                  key={`sparkle-${i}`}
                  className="absolute"
                  style={{
                    left: `${20 + Math.random() * 60}%`,
                    top: `${20 + Math.random() * 60}%`,
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0],
                    rotate: [0, 180],
                  }}
                  transition={{
                    duration: 0.8,
                    delay: 0.2 + i * 0.1,
                    repeat: 2,
                  }}
                >
                  <Sparkles size={24} color={style.color} />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface StaggeredListProps {
  children: ReactNode[];
  staggerDelay?: number;
  className?: string;
}

export function StaggeredList({ children, staggerDelay = 0.1, className }: StaggeredListProps) {
  return (
    <div className={className}>
      {children.map((child, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.3,
            delay: i * staggerDelay,
          }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
}
