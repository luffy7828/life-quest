// Domains Page - Overview and management of growth domains

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Target, ChevronRight, Star } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { GlassCard, GlassCardContent } from '../../ui/components/layout/GlassCard';
import { GlassButton } from '../../ui/components/forms/GlassButton';
import { ProgressBar } from '../../ui/components/display/ProgressBar';
import { useStorage } from '../../core/context/StorageContext';
import type { Domain, Skill, SubSkill } from '../../core/types/entities';

export function DomainsPage() {
  const { storage } = useStorage();
  const navigate = useNavigate();
  const [domains, setDomains] = useState<Domain[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!storage) return;
    const loadData = async () => {
      try {
        const [domainsData, skillsData] = await Promise.all([
          storage.getDomains(),
          storage.getSkills(),
        ]);
        setDomains(domainsData);
        setSkills(skillsData);
      } catch (error) {
        console.error('Failed to load domains:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [storage]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh]">Loading...</div>;
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary">Domains</h1>
          <p className="text-text-secondary mt-1">Areas of your personal growth journey</p>
        </div>
        <GlassButton
          variant="primary"
          icon={<Plus size={18} />}
          onClick={() => navigate('/domains/new')}
        >
          Add Domain
        </GlassButton>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {domains.map((domain, index) => {
          const domainSkills = skills.filter(s => s.domainId === domain.id);
          const totalXp = domainSkills.reduce((sum, s) => sum + s.currentXp, 0);

          return (
            <motion.div
              key={domain.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <GlassCard
                hover
                glow="cyan"
                onClick={() => navigate(`/domains/${domain.id}`)}
                className="cursor-pointer"
              >
                <GlassCardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${domain.color}20` }}
                    >
                      <div className="w-5 h-5 rounded-full" style={{ backgroundColor: domain.color }} />
                    </div>
                    <div className="flex items-center gap-1 text-accent-cyan">
                      <Star size={14} />
                      <span className="text-xs font-medium">{domainSkills.length}</span>
                      <span className="text-xs text-text-muted">skills</span>
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-text-primary">{domain.name}</h3>
                  <p className="text-sm text-text-muted mt-1 line-clamp-2">{domain.description}</p>

                  <div className="mt-4 pt-4 border-t border-surface-border">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-text-muted">Domain XP</span>
                      <span className="text-accent-cyan font-medium">{totalXp} XP</span>
                    </div>
                    <ProgressBar value={totalXp % 500} max={500} color="accent-cyan" size="sm" />
                  </div>
                </GlassCardContent>
              </GlassCard>
            </motion.div>
          );
        })}
      </div>

      {domains.length === 0 && (
        <div className="text-center py-16">
          <Target size={48} className="mx-auto text-text-muted mb-4" />
          <h3 className="text-xl font-semibold text-text-primary mb-2">No Domains Yet</h3>
          <p className="text-text-muted mb-6">Start your journey by creating your first domain</p>
          <GlassButton
            variant="primary"
            icon={<Plus size={18} />}
            onClick={() => navigate('/domains/new')}
          >
            Create First Domain
          </GlassButton>
        </div>
      )}
    </div>
  );
}

export function DomainDetailPage() {
  const { id } = useParams();
  const { storage } = useStorage();
  const navigate = useNavigate();
  const [domain, setDomain] = useState<Domain | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!storage || !id) return;
    const loadData = async () => {
      try {
        const [domainData, skillsData] = await Promise.all([
          storage.getDomain(id),
          storage.getSkills(id),
        ]);
        setDomain(domainData);
        setSkills(skillsData);
      } catch (error) {
        console.error('Failed to load domain:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [storage, id]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh]">Loading...</div>;
  }

  if (!domain) {
    return (
      <div className="text-center py-16">
        <h2 className="text-xl font-semibold text-text-primary">Domain not found</h2>
        <GlassButton variant="secondary" className="mt-4" onClick={() => navigate('/domains')}>
          Back to Domains
        </GlassButton>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex items-center gap-2 text-text-muted">
        <button onClick={() => navigate('/domains')} className="hover:text-text-primary">
          Domains
        </button>
        <ChevronRight size={16} />
        <span className="text-text-primary">{domain.name}</span>
      </div>

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center border-2"
            style={{
              backgroundColor: `${domain.color}20`,
              borderColor: domain.color,
            }}
          >
            <div className="w-7 h-7 rounded-full" style={{ backgroundColor: domain.color }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-text-primary">{domain.name}</h1>
            <p className="text-text-secondary mt-1">{domain.description}</p>
          </div>
        </div>
        <GlassButton variant="secondary" onClick={() => navigate(`/domains/${id}/edit`)}>
          Edit
        </GlassButton>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-text-primary">Skills</h2>
        <GlassButton variant="primary" icon={<Plus size={18} />} onClick={() => navigate(`/domains/${id}/skills/new`)}>
          Add Skill
        </GlassButton>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {skills.map((skill, index) => (
          <motion.div
            key={skill.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <GlassCard hover onClick={() => navigate(`/skills/${skill.id}`)} className="cursor-pointer">
              <GlassCardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center relative"
                    style={{ backgroundColor: `${skill.color}20` }}
                  >
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: skill.color }} />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded bg-background-secondary border border-surface-border flex items-center justify-center">
                      <span className="text-xs font-bold">{skill.level}</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-text-primary">{skill.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-accent-cyan">{skill.currentXp} XP</span>
                      <span className="text-xs text-text-muted">Level {skill.level}</span>
                    </div>
                    <ProgressBar value={skill.currentXp % 100} max={100} color="accent-emerald" size="sm" className="mt-2" />
                  </div>
                </div>
              </GlassCardContent>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {skills.length === 0 && (
        <div className="text-center py-12">
          <Star size={40} className="mx-auto text-text-muted mb-4" />
          <h3 className="text-lg font-semibold text-text-primary mb-2">No Skills Yet</h3>
          <p className="text-text-muted mb-4">Add skills to start tracking your progress in this domain</p>
          <GlassButton
            variant="primary"
            icon={<Plus size={18} />}
            onClick={() => navigate(`/domains/${id}/skills/new`)}
          >
            Create First Skill
          </GlassButton>
        </div>
      )}
    </div>
  );
}

export function SkillDetailPage() {
  const { id } = useParams();
  const { storage } = useStorage();
  const navigate = useNavigate();
  const [skill, setSkill] = useState<Skill | null>(null);
  const [domain, setDomain] = useState<Domain | null>(null);
  const [subSkills, setSubSkills] = useState<SubSkill[]>([]);
  const [recentSessions, setRecentSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!storage || !id) return;
    const loadData = async () => {
      try {
        const skillData = await storage.getSkill(id);
        if (!skillData) return;

        const [domainData, subSkillsData, sessionsData] = await Promise.all([
          storage.getDomain(skillData.domainId),
          storage.getSubSkills(id),
          storage.getTrainingSessions(id, { limit: 10 }),
        ]);

        setSkill(skillData);
        setDomain(domainData);
        setSubSkills(subSkillsData);
        setRecentSessions(sessionsData);
      } catch (error) {
        console.error('Failed to load skill:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [storage, id]);

  if (loading || !skill) {
    return <div className="flex items-center justify-center min-h-[50vh]">Loading...</div>;
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex items-center gap-2 text-text-muted">
        <button onClick={() => navigate('/domains')} className="hover:text-text-primary">Domains</button>
        <ChevronRight size={16} />
        {domain && (
          <>
            <button onClick={() => navigate(`/domains/${domain.id}`)} className="hover:text-text-primary">{domain.name}</button>
            <ChevronRight size={16} />
          </>
        )}
        <span className="text-text-primary">{skill.name}</span>
      </div>

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center border-2 relative"
            style={{
              backgroundColor: `${skill.color}20`,
              borderColor: skill.color,
            }}
          >
            <div className="w-8 h-8 rounded-full" style={{ backgroundColor: skill.color }} />
            <div
              className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm"
              style={{ backgroundColor: skill.color }}
            >
              {skill.level}
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-text-primary">{skill.name}</h1>
            <p className="text-text-secondary mt-1">{domain?.name}</p>
            <div className="flex items-center gap-4 mt-2">
              <span className="text-accent-cyan font-medium">{skill.currentXp} XP</span>
              <span className="text-text-muted">Level {skill.level}</span>
            </div>
          </div>
        </div>
        <GlassButton variant="primary" onClick={() => navigate(`/training/new?skillId=${id}`)}>
          <Target size={18} />
          Start Training
        </GlassButton>
      </div>

      <GlassCard>
        <GlassCardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-text-primary">Progress to Level {skill.level + 1}</h2>
            <span className="text-sm text-text-muted">{skill.currentXp % 100} / 100 XP</span>
          </div>
          <ProgressBar value={skill.currentXp % 100} max={100} color="accent-cyan" size="lg" />
        </GlassCardContent>
      </GlassCard>

      <div className="grid md:grid-cols-2 gap-6">
        <GlassCard>
          <GlassCardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-text-primary">Sub-Skills</h2>
              <GlassButton variant="ghost" size="sm" icon={<Plus size={16} />}>
                Add
              </GlassButton>
            </div>
            {subSkills.length > 0 ? (
              <div className="space-y-3">
                {subSkills.map((subSkill) => (
                  <div key={subSkill.id} className="flex items-center gap-3 p-3 rounded-lg bg-surface-hover">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: subSkill.color }} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-text-primary">{subSkill.name}</p>
                      <p className="text-xs text-text-muted">Level {subSkill.level}</p>
                    </div>
                    <span className="text-sm text-accent-cyan">{subSkill.currentXp} XP</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-text-muted py-4">No sub-skills defined yet</p>
            )}
          </GlassCardContent>
        </GlassCard>

        <GlassCard>
          <GlassCardContent className="p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Recent Sessions</h2>
            {recentSessions.length > 0 ? (
              <div className="space-y-3">
                {recentSessions.slice(0, 5).map((session) => (
                  <div key={session.id} className="flex items-center justify-between p-3 rounded-lg bg-surface-hover">
                    <div>
                      <p className="text-sm font-medium text-text-primary">{session.title}</p>
                      <p className="text-xs text-text-muted">{session.durationMinutes} min</p>
                    </div>
                    <span className="text-sm text-accent-cyan">+{session.xpAwarded} XP</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-text-muted py-4">No sessions yet</p>
            )}
          </GlassCardContent>
        </GlassCard>
      </div>
    </div>
  );
}
