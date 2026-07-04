// Achievements Page - View all achievements

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Award, Lock, Star, Sparkles, Crown, Trophy } from 'lucide-react';
import { GlassCard, GlassCardContent } from '../../ui/components/layout/GlassCard';
import { GlassButton } from '../../ui/components/forms/GlassButton';
import { useStorage } from '../../core/context/StorageContext';
import type { Achievement } from '../../core/types/entities';
import { formatRelativeDate } from '../../core/utils/helpers';

const RARITY_STYLES = {
  common: { color: '#94a3b8', glow: '', icon: Award },
  rare: { color: '#3b82f6', glow: 'shadow-glow', icon: Star },
  epic: { color: '#a855f7', glow: 'shadow-glow-purple', icon: Sparkles },
  legendary: { color: '#f59e0b', glow: 'shadow-glow-gold', icon: Crown },
};

const DEFAULT_ACHIEVEMENTS: Omit<Achievement, 'id' | 'createdAt'>[] = [
  { name: 'First Steps', description: 'Complete your first training session', rarity: 'common', icon: 'Award', category: 'milestone', unlockCriteria: { type: 'sessions_count', targetValue: 1 }, isCustom: false, unlockedAt: undefined, metadata: {} },
  { name: 'Week Warrior', description: 'Maintain a 7-day streak', rarity: 'rare', icon: 'Flame', category: 'streak', unlockCriteria: { type: 'streak_days', targetValue: 7 }, isCustom: false, unlockedAt: undefined, metadata: {} },
  { name: 'Month Master', description: 'Maintain a 30-day streak', rarity: 'epic', icon: 'Star', category: 'streak', unlockCriteria: { type: 'streak_days', targetValue: 30 }, isCustom: false, unlockedAt: undefined, metadata: {} },
  { name: 'Legend', description: 'Reach level 50', rarity: 'legendary', icon: 'Crown', category: 'milestone', unlockCriteria: { type: 'xp_threshold', targetValue: 5000 }, isCustom: false, unlockedAt: undefined, metadata: {} },
  { name: 'Skill Master', description: 'Reach level 20 in any skill', rarity: 'epic', icon: 'Star', category: 'skill', unlockCriteria: { type: 'skill_level', targetValue: 20 }, isCustom: false, unlockedAt: undefined, metadata: {} },
  { name: 'Boss Slayer', description: 'Defeat your first boss battle', rarity: 'rare', icon: 'Trophy', category: 'boss', unlockCriteria: { type: 'boss_completion', targetValue: 1 }, isCustom: false, unlockedAt: undefined, metadata: {} },
  { name: 'Century', description: 'Complete 100 training sessions', rarity: 'epic', icon: 'Award', category: 'milestone', unlockCriteria: { type: 'sessions_count', targetValue: 100 }, isCustom: false, unlockedAt: undefined, metadata: {} },
  { name: 'Transcendent', description: 'Reach level 100', rarity: 'legendary', icon: 'Crown', category: 'milestone', unlockCriteria: { type: 'xp_threshold', targetValue: 100000 }, isCustom: false, unlockedAt: undefined, metadata: {} },
];

export function AchievementsPage() {
  const { storage } = useStorage();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  useEffect(() => {
    if (!storage) return;
    const loadData = async () => {
      try {
        let data = await storage.getAchievements();
        if (data.length === 0) {
          for (const achievement of DEFAULT_ACHIEVEMENTS) {
            await storage.createAchievement(achievement);
          }
          data = await storage.getAchievements();
        }
        setAchievements(data);
      } catch (error) {
        console.error('Failed to load achievements:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [storage]);

  const filteredAchievements = achievements.filter(a => {
    if (filter === 'unlocked') return a.unlockedAt;
    if (filter === 'locked') return !a.unlockedAt;
    return true;
  });

  const unlockedCount = achievements.filter(a => a.unlockedAt).length;

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh]">Loading...</div>;
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-accent-gold/20 mb-4"
        >
          <Trophy size={40} className="text-accent-gold" />
        </motion.div>
        <h1 className="text-3xl font-bold text-text-primary">Achievements</h1>
        <p className="text-text-secondary mt-1">
          {unlockedCount} of {achievements.length} unlocked
        </p>
      </div>

      <div className="flex justify-center gap-2">
        {(['all', 'unlocked', 'locked'] as const).map((f) => (
          <GlassButton
            key={f}
            variant={filter === f ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </GlassButton>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAchievements.map((achievement, index) => {
          const style = RARITY_STYLES[achievement.rarity];
          const Icon = style.icon;
          const isUnlocked = !!achievement.unlockedAt;

          return (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <GlassCard
                className={isUnlocked ? style.glow : 'opacity-60'}
                glow={isUnlocked ? achievement.rarity === 'legendary' ? 'gold' : achievement.rarity === 'epic' ? 'purple' : 'cyan' : 'none'}
              >
                <GlassCardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        isUnlocked ? '' : 'grayscale'
                      }`}
                      style={{
                        backgroundColor: `${style.color}20`,
                        border: `2px solid ${style.color}${isUnlocked ? '' : '40'}`
                      }}
                    >
                      {isUnlocked ? (
                        <Icon size={28} style={{ color: style.color }} />
                      ) : (
                        <Lock size={24} className="text-text-muted" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-text-primary">{achievement.name}</h3>
                        <span
                          className="px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: `${style.color}20`,
                            color: style.color
                          }}
                        >
                          {achievement.rarity}
                        </span>
                      </div>
                      <p className="text-sm text-text-muted mt-1">{achievement.description}</p>
                      {isUnlocked && (
                        <p className="text-xs text-text-muted mt-2">
                          Unlocked {formatRelativeDate(achievement.unlockedAt!)}
                        </p>
                      )}
                    </div>
                  </div>
                </GlassCardContent>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
