// Dashboard Page - Main home screen

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Zap,
  Target,
  Award,
  TrendingUp,
  Dumbbell,
  Plus,
  Flame,
} from 'lucide-react';
import { GlassCard, GlassCardContent } from '../../ui/components/layout/GlassCard';
import { GlassButton } from '../../ui/components/forms/GlassButton';
import { ProgressBar } from '../../ui/components/display/ProgressBar';
import { XPBadge, StatCard } from '../../ui/components/display/StatBadge';
import { Avatar } from '../../ui/components/display/Avatar';
import { useStorage } from '../../core/context/StorageContext';
import type { Profile, Domain, TrainingSession, Achievement, BossBattle } from '../../core/types/entities';
import { StaggeredList } from '../../ui/components/animation/Celebrations';
import { useNavigate } from 'react-router-dom';

export function DashboardPage() {
  const { storage, isLoading } = useStorage();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [recentSessions, setRecentSessions] = useState<TrainingSession[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [bossBattles, setBossBattles] = useState<BossBattle[]>([]);

  useEffect(() => {
    if (!storage) return;
    const loadData = async () => {
      try {
        const profileData = await storage.getProfile();
        if (!profileData) {
          const newProfile = await storage.upsertProfile({
            lifeLevel: 1,
            totalXp: 0,
            currentStreak: 0,
            longestStreak: 0,
            lifeMission: 'Become a better version of myself every day.',
          });
          setProfile(newProfile);
        } else {
          setProfile(profileData);
        }

        const domainsData = await storage.getDomains();
        if (domainsData.length === 0) {
          const defaultDomains = [
            { name: 'Knowledge', description: 'Expand your mind through reading, learning, and intellectual growth.', icon: 'BookOpen', color: '#3b82f6', sortOrder: 0, isCustom: false, config: {} },
            { name: 'Fitness', description: 'Build strength, endurance, and physical capability.', icon: 'Dumbbell', color: '#22c55e', sortOrder: 1, isCustom: false, config: {} },
            { name: 'Military Prep', description: 'Prepare for CDS, SSB, and defence services.', icon: 'Shield', color: '#ef4444', sortOrder: 2, isCustom: false, config: {} },
            { name: 'Writing', description: 'Develop your voice and communication through words.', icon: 'PenTool', color: '#ec4899', sortOrder: 3, isCustom: false, config: {} },
            { name: 'Discipline', description: 'Build habits, routines, and willpower.', icon: 'Target', color: '#06b6d4', sortOrder: 4, isCustom: false, config: {} },
          ];
          for (const domain of defaultDomains) {
            await storage.createDomain(domain);
          }
          setDomains(await storage.getDomains());
        } else {
          setDomains(domainsData);
        }

        setRecentSessions(await storage.getRecentSessions(7, 5));
        setAchievements((await storage.getAchievements(true)).slice(0, 3));
        setBossBattles(await storage.getActiveBosses());
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      }
    };
    loadData();
  }, [storage]);

  if (isLoading || !storage) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <motion.div
          className="w-8 h-8 border-2 border-accent-cyan border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
      </div>
    );
  }

  const todaysXp = recentSessions
    .filter(s => new Date(s.completedAt).toDateString() === new Date().toDateString())
    .reduce((sum, s) => sum + s.xpAwarded, 0);

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-text-primary">
              Welcome back, Seeker
            </h1>
            <p className="text-text-secondary mt-1">
              {profile?.lifeMission || 'Begin your journey of growth.'}
            </p>
          </div>
          <Avatar level={profile?.lifeLevel || 1} size="lg" />
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Life Level"
          value={profile?.lifeLevel || 1}
          icon={<TrendingUp size={20} className="text-accent-cyan" />}
          color="#06b6d4"
        />
        <StatCard
          label="Total XP"
          value={profile?.totalXp || 0}
          icon={<Zap size={20} className="text-accent-gold" />}
          color="#f59e0b"
        />
        <StatCard
          label="Current Streak"
          value={profile?.currentStreak || 0}
          icon={<Flame size={20} className="text-accent-crimson" />}
          color="#ef4444"
        />
        <StatCard
          label="Sessions Today"
          value={recentSessions.filter(s => new Date(s.completedAt).toDateString() === new Date().toDateString()).length}
          icon={<Target size={20} className="text-accent-emerald" />}
          color="#10b981"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <GlassCard hover glow="cyan">
            <GlassCardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-text-primary">Today's Progress</h2>
                <XPBadge xp={todaysXp} />
              </div>
              <ProgressBar
                value={todaysXp}
                max={100}
                color="accent-cyan"
                showGlow
              />
              <p className="text-sm text-text-muted mt-2">
                {100 - todaysXp} XP to daily goal
              </p>
            </GlassCardContent>
          </GlassCard>

          <GlassCard>
            <GlassCardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-text-primary">Domains</h2>
                <GlassButton
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/domains')}
                >
                  View All
                </GlassButton>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {domains.slice(0, 6).map((domain) => (
                  <motion.button
                    key={domain.id}
                    onClick={() => navigate(`/domains/${domain.id}`)}
                    className="p-4 rounded-xl bg-surface-hover border border-surface-border hover:border-surface-border/50 transition-all text-left"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                      style={{ backgroundColor: `${domain.color}20` }}
                    >
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: domain.color }} />
                    </div>
                    <p className="font-medium text-text-primary">{domain.name}</p>
                  </motion.button>
                ))}
              </div>
            </GlassCardContent>
          </GlassCard>

          <GlassCard>
            <GlassCardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-text-primary">Recent Sessions</h2>
                <GlassButton
                  variant="primary"
                  size="sm"
                  icon={<Plus size={16} />}
                  onClick={() => navigate('/training/new')}
                >
                  Add
                </GlassButton>
              </div>
              {recentSessions.length > 0 ? (
                <StaggeredList>
                  {recentSessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-surface-hover"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-accent-cyan/20 flex items-center justify-center">
                          <Target size={18} className="text-accent-cyan" />
                        </div>
                        <div>
                          <p className="font-medium text-text-primary text-sm">{session.title}</p>
                          <p className="text-xs text-text-muted">{session.durationMinutes} min</p>
                        </div>
                      </div>
                      <XPBadge xp={session.xpAwarded} size="sm" />
                    </div>
                  ))}
                </StaggeredList>
              ) : (
                <div className="text-center py-8 text-text-muted">
                  <p>No sessions yet. Start your first training!</p>
                  <GlassButton
                    variant="primary"
                    className="mt-4"
                    onClick={() => navigate('/training/new')}
                  >
                    <Zap size={18} />
                    Start Training
                  </GlassButton>
                </div>
              )}
            </GlassCardContent>
          </GlassCard>
        </div>

        <div className="space-y-6">
          <GlassCard glow="gold">
            <GlassCardContent className="p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <Flame className="text-accent-crimson" size={20} />
                Streak
              </h2>
              <div className="text-center">
                <div className="text-5xl font-bold text-accent-crimson mb-2">
                  {profile?.currentStreak || 0}
                </div>
                <p className="text-text-secondary">days</p>
                <p className="text-xs text-text-muted mt-2">
                  Longest: {profile?.longestStreak || 0} days
                </p>
              </div>
            </GlassCardContent>
          </GlassCard>

          <GlassCard glow="purple">
            <GlassCardContent className="p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <Award className="text-accent-gold" size={20} />
                Recent Achievements
              </h2>
              {achievements.length > 0 ? (
                <div className="space-y-3">
                  {achievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className="flex items-center gap-3 p-2 rounded-lg bg-surface-hover"
                    >
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${getRarityColor(achievement.rarity)}20` }}
                      >
                        <Award size={16} style={{ color: getRarityColor(achievement.rarity) }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary truncate">
                          {achievement.name}
                        </p>
                        <p className="text-xs text-text-muted truncate">
                          {achievement.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-text-muted py-4">
                  Start your journey to unlock achievements
                </p>
              )}
            </GlassCardContent>
          </GlassCard>

          {bossBattles.length > 0 && (
            <GlassCard glow="purple">
              <GlassCardContent className="p-6">
                <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                  <Dumbbell className="text-accent-purple" size={20} />
                  Active Boss
                </h2>
                {bossBattles.slice(0, 1).map((boss) => (
                  <div key={boss.id}>
                    <p className="font-medium text-text-primary">{boss.name}</p>
                    <ProgressBar
                      value={boss.currentProgress}
                      max={boss.targetValue}
                      color="accent-purple"
                      className="mt-3"
                    />
                    <p className="text-sm text-text-muted mt-1">
                      {boss.healthPercent}% health remaining
                    </p>
                  </div>
                ))}
              </GlassCardContent>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}

function getRarityColor(rarity: string): string {
  const colors: Record<string, string> = {
    common: '#94a3b8',
    rare: '#3b82f6',
    epic: '#a855f7',
    legendary: '#f59e0b',
  };
  return colors[rarity] || colors.common;
}
