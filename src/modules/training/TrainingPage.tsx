// Training Page - Create new training session with XP calculation

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Zap,
  Check,
} from 'lucide-react';
import { GlassCard, GlassCardContent } from '../../ui/components/layout/GlassCard';
import { GlassButton } from '../../ui/components/forms/GlassButton';
import { XPBadge } from '../../ui/components/display/StatBadge';
import { useStorage } from '../../core/context/StorageContext';
import type { Domain, Skill } from '../../core/types/entities';
import { calculateXpBreakdown } from '../../core/utils/helpers';
import { useToast } from '../../ui/components/feedback/Toast';

const ACTIVITY_TYPES = [
  { id: 'reading', label: 'Reading', icon: '📚', color: '#3b82f6' },
  { id: 'exercise', label: 'Exercise', icon: '💪', color: '#22c55e' },
  { id: 'practice', label: 'Practice', icon: '🎯', color: '#f59e0b' },
  { id: 'writing', label: 'Writing', icon: '✍️', color: '#ec4899' },
  { id: 'learning', label: 'Learning', icon: '🧠', color: '#06b6d4' },
  { id: 'meditation', label: 'Meditation', icon: '🧘', color: '#a855f7' },
  { id: 'research', label: 'Research', icon: '🔬', color: '#8b5cf6' },
  { id: 'project', label: 'Project', icon: '🚀', color: '#14b8a6' },
  { id: 'other', label: 'Other', icon: '⭐', color: '#64748b' },
];

export function NewTrainingPage() {
  const navigate = useNavigate();
  const searchParams = useSearchParams()[0];
  const { storage } = useStorage();
  const { addToast } = useToast();

  const [step, setStep] = useState(1);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);

  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [activityType, setActivityType] = useState<'reading' | 'exercise' | 'practice' | 'writing' | 'learning' | 'meditation' | 'teaching' | 'research' | 'project' | 'reflection' | 'other'>('practice');
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(30);
  const [difficulty, setDifficulty] = useState(5);
  const [effort, setEffort] = useState(5);
  const [quality, setQuality] = useState(5);
  const [reflection, setReflection] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!storage) return;
    const loadData = async () => {
      const [domainsData, skillsData] = await Promise.all([
        storage.getDomains(),
        storage.getSkills(),
      ]);
      setDomains(domainsData);
      setSkills(skillsData);

      const preselectedSkillId = searchParams.get('skillId');
      if (preselectedSkillId) {
        const skill = skillsData.find(s => s.id === preselectedSkillId);
        if (skill) {
          setSelectedSkill(skill);
          const domain = domainsData.find(d => d.id === skill.domainId);
          if (domain) setSelectedDomain(domain);
        }
      }
    };
    loadData();
  }, [storage, searchParams]);

  const xpBreakdown = calculateXpBreakdown({
    baseXp: 10,
    difficulty,
    effort,
    quality,
    reflection,
    currentStreak: 0,
  });

  const handleSubmit = async () => {
    if (!storage || !selectedSkill) return;

    setIsSubmitting(true);
    try {
      await storage.createTrainingSession({
        skillId: selectedSkill.id,
        activityType,
        title,
        description: '',
        durationMinutes: duration,
        difficulty,
        effortRating: effort,
        qualityRating: quality,
        reflection,
        xpAwarded: xpBreakdown.total,
        xpBreakdown,
        aiFeedback: '',
        metadata: {},
        completedAt: new Date(),
      });

      await storage.updateSkill(selectedSkill.id, {
        currentXp: selectedSkill.currentXp + xpBreakdown.total,
        level: Math.floor((selectedSkill.currentXp + xpBreakdown.total) / 100) + 1,
      });

      const profile = await storage.getProfile();
      if (profile) {
        await storage.upsertProfile({
          totalXp: profile.totalXp + xpBreakdown.total,
        });
      }

      addToast({
        type: 'xp',
        title: `+${xpBreakdown.total} XP Earned!`,
        message: title,
        duration: 5000,
      });

      navigate('/');
    } catch (error) {
      console.error('Failed to save session:', error);
      addToast({
        type: 'error',
        title: 'Failed to save session',
        duration: 5000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20 lg:pb-0">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent-cyan/20 mb-4">
          <Zap size={32} className="text-accent-cyan" />
        </div>
        <h1 className="text-2xl font-bold text-text-primary">New Training Session</h1>
        <p className="text-text-secondary mt-1">Record your progress and earn XP</p>
      </div>

      <div className="flex justify-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`h-2 rounded-full transition-all duration-300 ${
              s <= step ? 'bg-accent-cyan w-8' : 'bg-surface-active w-2'
            }`}
          />
        ))}
      </div>

      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <GlassCard>
            <GlassCardContent className="p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-4">Select Domain & Skill</h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-text-secondary mb-2 block">Domain</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {domains.map((domain) => (
                      <button
                        key={domain.id}
                        onClick={() => {
                          setSelectedDomain(domain);
                          setSelectedSkill(null);
                        }}
                        className={`p-3 rounded-xl border transition-all ${
                          selectedDomain?.id === domain.id
                            ? 'border-accent-cyan bg-accent-cyan/10'
                            : 'border-surface-border bg-surface-hover hover:border-surface-border/50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: domain.color }} />
                          <span className="text-sm text-text-primary">{domain.name}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedDomain && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <label className="text-sm text-text-secondary mb-2 block">Skill</label>
                    <div className="grid grid-cols-2 gap-2">
                      {skills.filter(s => s.domainId === selectedDomain.id).map((skill) => (
                        <button
                          key={skill.id}
                          onClick={() => setSelectedSkill(skill)}
                          className={`p-3 rounded-xl border transition-all ${
                            selectedSkill?.id === skill.id
                              ? 'border-accent-cyan bg-accent-cyan/10'
                              : 'border-surface-border bg-surface-hover hover:border-surface-border/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-text-primary">{skill.name}</span>
                            <span className="text-xs text-text-muted">Lv.{skill.level}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <GlassButton
                  variant="primary"
                  disabled={!selectedSkill}
                  onClick={() => setStep(2)}
                >
                  Continue
                </GlassButton>
              </div>
            </GlassCardContent>
          </GlassCard>
        </motion.div>
      )}

      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <GlassCard>
            <GlassCardContent className="p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-4">Session Details</h2>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-text-secondary mb-2 block">Activity Type</label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {ACTIVITY_TYPES.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setActivityType(type.id as typeof activityType)}
                        className={`p-3 rounded-xl border transition-all text-center ${
                          activityType === type.id
                            ? 'border-accent-cyan bg-accent-cyan/10'
                            : 'border-surface-border bg-surface-hover hover:border-surface-border/50'
                        }`}
                      >
                        <span className="text-2xl">{type.icon}</span>
                        <p className="text-xs text-text-primary mt-1">{type.label}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-text-secondary mb-2 block">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="What did you work on?"
                    className="w-full px-4 py-3 rounded-xl bg-surface-hover border border-surface-border text-text-primary placeholder:text-text-muted focus:border-accent-cyan focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="text-sm text-text-secondary mb-2 block">Duration (minutes)</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-3 rounded-xl bg-surface-hover border border-surface-border text-text-primary focus:border-accent-cyan focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-between">
                <GlassButton variant="ghost" onClick={() => setStep(1)}>Back</GlassButton>
                <GlassButton variant="primary" disabled={!title} onClick={() => setStep(3)}>Continue</GlassButton>
              </div>
            </GlassCardContent>
          </GlassCard>
        </motion.div>
      )}

      {step === 3 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <GlassCard>
            <GlassCardContent className="p-6">
              <h2 className="text-lg font-semibold text-text-primary mb-4">Rate Your Session</h2>

              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-text-secondary">Difficulty</label>
                    <span className="text-sm font-medium text-accent-cyan">{difficulty}/10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={difficulty}
                    onChange={(e) => setDifficulty(parseInt(e.target.value))}
                    className="w-full accent-accent-cyan"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-text-secondary">Effort Level</label>
                    <span className="text-sm font-medium text-accent-emerald">{effort}/10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={effort}
                    onChange={(e) => setEffort(parseInt(e.target.value))}
                    className="w-full accent-accent-emerald"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm text-text-secondary">Quality</label>
                    <span className="text-sm font-medium text-accent-gold">{quality}/10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={quality}
                    onChange={(e) => setQuality(parseInt(e.target.value))}
                    className="w-full accent-accent-gold"
                  />
                </div>

                <div>
                  <label className="text-sm text-text-secondary mb-2 block">Reflection (optional)</label>
                  <textarea
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder="What did you learn? What would you do differently?"
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl bg-surface-hover border border-surface-border text-text-primary placeholder:text-text-muted focus:border-accent-cyan focus:outline-none transition-colors resize-none"
                  />
                </div>
              </div>

              <div className="mt-6 p-4 rounded-xl bg-accent-cyan/10 border border-accent-cyan/30">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-text-secondary">Potential XP</span>
                  <XPBadge xp={xpBreakdown.total} size="lg" />
                </div>
                <div className="mt-2 text-xs text-text-muted">
                  Base: {xpBreakdown.baseXp}
                  {xpBreakdown.difficultyBonus > 0 && ` + ${xpBreakdown.difficultyBonus} difficulty`}
                  {xpBreakdown.effortBonus > 0 && ` + ${xpBreakdown.effortBonus} effort`}
                  {xpBreakdown.qualityBonus > 0 && ` + ${xpBreakdown.qualityBonus} quality`}
                  {xpBreakdown.reflectionBonus > 0 && ` + ${xpBreakdown.reflectionBonus} reflection`}
                </div>
              </div>

              <div className="mt-6 flex justify-between">
                <GlassButton variant="ghost" onClick={() => setStep(2)}>Back</GlassButton>
                <GlassButton
                  variant="primary"
                  loading={isSubmitting}
                  onClick={handleSubmit}
                  icon={<Check size={18} />}
                >
                  Complete Session
                </GlassButton>
              </div>
            </GlassCardContent>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}
