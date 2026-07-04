// Boss Battles Page - Monthly challenges with health bars

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Swords, Plus, Skull, Heart, Trophy } from 'lucide-react';
import { GlassCard, GlassCardContent } from '../../ui/components/layout/GlassCard';
import { GlassButton } from '../../ui/components/forms/GlassButton';
import { ProgressBar } from '../../ui/components/display/ProgressBar';
import { useStorage } from '../../core/context/StorageContext';
import type { BossBattle } from '../../core/types/entities';
import { formatRelativeDate } from '../../core/utils/helpers';

const BOSS_STATUSES = {
  active: { label: 'Active', color: '#22c55e' },
  completed: { label: 'Victory', color: '#f59e0b' },
  failed: { label: 'Defeated', color: '#ef4444' },
  archived: { label: 'Archived', color: '#64748b' },
};

const DEFAULT_BOSS: Omit<BossBattle, 'id' | 'createdAt'> = {
  name: 'Knowledge Guardian',
  description: 'Read 500 pages this month to defeat this boss',
  skillIds: [],
  targetType: 'xp',
  targetValue: 500,
  currentProgress: 0,
  healthPercent: 100,
  startDate: new Date(),
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  status: 'active',
  rewards: { xp: 1000, achievements: [], items: [], customRewards: {} },
  config: {},
};

export function BossBattlesPage() {
  const { storage } = useStorage();
  const [bossBattles, setBossBattles] = useState<BossBattle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    if (!storage) return;
    const loadData = async () => {
      try {
        const bossesData = await storage.getBossBattles();
        if (bossesData.length === 0) {
          const newBoss = await storage.createBossBattle(DEFAULT_BOSS);
          setBossBattles([newBoss]);
        } else {
          setBossBattles(bossesData);
        }
      } catch (error) {
        console.error('Failed to load boss battles:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [storage]);

  const activeBattle = bossBattles.find(b => b.status === 'active');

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
          className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-accent-purple/20 mb-4"
        >
          <Swords size={40} className="text-accent-purple" />
        </motion.div>
        <h1 className="text-3xl font-bold text-text-primary">Boss Battles</h1>
        <p className="text-text-secondary mt-1">Monthly challenges to test your growth</p>
      </div>

      {activeBattle && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard glow="purple" className="overflow-hidden">
            <div className="relative h-2 bg-surface-active">
              <motion.div
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-accent-purple to-accent-pink"
                initial={{ width: 0 }}
                animate={{ width: `${activeBattle.healthPercent}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
              />
            </div>
            <GlassCardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Skull size={20} className="text-accent-purple" />
                    <span className="text-sm text-accent-purple font-medium">Active Boss</span>
                  </div>
                  <h2 className="text-2xl font-bold text-text-primary">{activeBattle.name}</h2>
                  <p className="text-text-secondary mt-1">{activeBattle.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold text-accent-pink">
                    {activeBattle.healthPercent}%
                  </div>
                  <p className="text-sm text-text-muted">health</p>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-xl bg-surface-hover">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-text-muted">Progress</span>
                  <span className="text-sm font-medium text-text-primary">
                    {activeBattle.currentProgress} / {activeBattle.targetValue}
                  </span>
                </div>
                <ProgressBar
                  value={activeBattle.currentProgress}
                  max={activeBattle.targetValue}
                  color="accent-purple"
                  size="lg"
                  showGlow
                />
              </div>

              <div className="flex items-center justify-between mt-6 pt-4 border-t border-surface-border">
                <div className="flex items-center gap-2 text-sm text-text-muted">
                  <Heart size={16} className="text-accent-crimson" />
                  <span>Ends {formatRelativeDate(activeBattle.endDate)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy size={16} className="text-accent-gold" />
                  <span className="text-sm font-medium text-accent-gold">+{activeBattle.rewards.xp} XP</span>
                </div>
              </div>
            </GlassCardContent>
          </GlassCard>
        </motion.div>
      )}

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Past Battles</h2>
        <GlassButton variant="primary" icon={<Plus size={18} />} onClick={() => setShowCreate(!showCreate)}>
          New Boss
        </GlassButton>
      </div>

      {bossBattles.filter(b => b.status !== 'active').length > 0 ? (
        <div className="grid md:grid-cols-2 gap-4">
          {bossBattles.filter(b => b.status !== 'active').map((battle, index) => {
            const status = BOSS_STATUSES[battle.status];
            return (
              <motion.div
                key={battle.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <GlassCard hover>
                  <GlassCardContent className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-text-primary">{battle.name}</h3>
                        <p className="text-xs text-text-muted">{battle.description}</p>
                      </div>
                      <span
                        className="px-2 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: `${status.color}20`, color: status.color }}
                      >
                        {status.label}
                      </span>
                    </div>
                    <div className="mt-3">
                      <ProgressBar
                        value={battle.currentProgress}
                        max={battle.targetValue}
                        color={battle.status === 'completed' ? 'accent-gold' : 'accent-crimson'}
                        size="sm"
                      />
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-text-muted">
                          {Math.round((battle.currentProgress / battle.targetValue) * 100)}%
                        </span>
                        {battle.status === 'completed' && (
                          <span className="text-xs text-accent-gold">+{battle.rewards.xp} XP</span>
                        )}
                      </div>
                    </div>
                  </GlassCardContent>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <GlassCard>
          <GlassCardContent className="p-8 text-center">
            <Skull size={40} className="mx-auto text-text-muted mb-4" />
            <p className="text-text-secondary">No past battles yet. Defeat your first boss!</p>
          </GlassCardContent>
        </GlassCard>
      )}
    </div>
  );
}
