// Core entity types for LifeQuest

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export type AchievementCategory = 'milestone' | 'streak' | 'skill' | 'domain' | 'boss' | 'special';
export type ActivityType = 'reading' | 'exercise' | 'practice' | 'writing' | 'learning' | 'meditation' | 'teaching' | 'research' | 'project' | 'reflection' | 'other';
export type BossStatus = 'active' | 'completed' | 'failed' | 'archived';
export type ItemType = 'book' | 'course' | 'project' | 'certificate' | 'skill' | 'milestone';
export type Mood = 'excellent' | 'good' | 'neutral' | 'challenged' | 'difficult';
export type EventCategory = 'achievement' | 'milestone' | 'boss' | 'skill' | 'domain' | 'journal' | 'custom';

export interface Profile {
  id: string;
  lifeLevel: number;
  totalXp: number;
  currentStreak: number;
  longestStreak: number;
  avatarData: AvatarData;
  lifeMission: string;
  settings: UserSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface AvatarData {
  baseStyle: string;
  accessories: string[];
  evolutionStage: number;
  customColors: {
    primary?: string;
    secondary?: string;
    accent?: string;
  };
}

export interface UserSettings {
  theme: 'dark' | 'light' | 'system';
  reducedMotion: boolean;
  focusModeDefault: boolean;
  dailyReviewReminder: boolean;
  weeklyReviewDay: number;
  defaultMentorId: string;
  customDomains: boolean;
  showStreak: boolean;
  showXpAnimations: boolean;
}

export interface Domain {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  sortOrder: number;
  config: DomainConfig;
  isCustom: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DomainConfig {
  mentorPersonality?: string;
  preferredActivities?: ActivityType[];
  xpMultiplier?: number;
  customMetrics?: Record<string, unknown>;
}

export interface Skill {
  id: string;
  domainId: string;
  name: string;
  description: string;
  currentXp: number;
  level: number;
  icon: string;
  color: string;
  config: SkillConfig;
  isCustom: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SkillConfig {
  autoCalculateLevel?: boolean;
  levelThresholds?: number[];
  preferredMentorStyle?: 'coach' | 'teacher' | 'sage' | 'warrior';
}

export interface SubSkill {
  id: string;
  skillId: string;
  name: string;
  description: string;
  currentXp: number;
  level: number;
  color: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TrainingSession {
  id: string;
  skillId: string;
  subSkillId?: string;
  activityType: ActivityType;
  title: string;
  description: string;
  durationMinutes: number;
  difficulty: number;
  effortRating: number;
  qualityRating: number;
  reflection: string;
  xpAwarded: number;
  xpBreakdown: XpBreakdown;
  aiFeedback: string;
  mentorId?: string;
  metadata: Record<string, unknown>;
  completedAt: Date;
  createdAt: Date;
}

export interface XpBreakdown {
  baseXp: number;
  difficultyBonus: number;
  effortBonus: number;
  qualityBonus: number;
  consistencyBonus: number;
  reflectionBonus: number;
  streakBonus: number;
  total: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
  icon: string;
  category: AchievementCategory;
  unlockCriteria: UnlockCriteria;
  isCustom: boolean;
  unlockedAt?: Date;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

export interface UnlockCriteria {
  type: 'xp_threshold' | 'streak_days' | 'sessions_count' | 'skill_level' | 'domain_level' | 'boss_completion' | 'custom';
  targetValue: number;
  skillId?: string;
  domainId?: string;
  bossId?: string;
  customCondition?: string;
}

export interface BossBattle {
  id: string;
  name: string;
  description: string;
  skillIds: string[];
  targetType: 'xp' | 'sessions' | 'streak' | 'pages' | 'minutes' | 'custom';
  targetValue: number;
  currentProgress: number;
  healthPercent: number;
  startDate: Date;
  endDate: Date;
  status: BossStatus;
  rewards: BossRewards;
  config: Record<string, unknown>;
  createdAt: Date;
}

export interface BossRewards {
  xp: number;
  achievements: string[];
  items: string[];
  customRewards: Record<string, unknown>;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood?: Mood;
  prompts: string[];
  aiSummary?: string;
  aiInsights: string[];
  linkedSkills: string[];
  metadata: Record<string, unknown>;
  createdAt: Date;
}

export interface LifeTimelineEvent {
  id: string;
  eventType: EventCategory;
  title: string;
  description: string;
  icon: string;
  category: EventCategory;
  importance: number;
  occurredAt: Date;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

export interface InventoryItem {
  id: string;
  itemType: ItemType;
  title: string;
  description: string;
  author?: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'paused';
  progressPercent: number;
  startDate?: Date;
  completionDate?: Date;
  linkedSkills: string[];
  metadata: Record<string, unknown>;
  createdAt: Date;
}

export interface DailyReview {
  id: string;
  date: Date;
  whatWentWell: string;
  whatChallenged: string;
  whatLearned: string;
  tomorrowImprovement: string;
  aiInsights: string[];
  mood?: Mood;
  createdAt: Date;
}

export interface WeeklyReview {
  id: string;
  weekStartDate: Date;
  biggestImprovement: string;
  weakestArea: string;
  strongestArea: string;
  streaksSummary: Record<string, number>;
  xpSummary: Record<string, number>;
  aiCoaching: string;
  createdAt: Date;
}

export interface MentorInteraction {
  id: string;
  mentorId: string;
  skillId?: string;
  query: string;
  response: string;
  context: Record<string, unknown>;
  createdAt: Date;
}

export interface MentorConfig {
  id: string;
  name: string;
  domainId: string;
  personality: string;
  expertise: string[];
  communicationStyle: 'coach' | 'teacher' | 'sage' | 'warrior' | 'scholar' | 'artist';
  promptTemplate: string;
  greetingMessage: string;
  encouragementStyle: string;
  createdAt: Date;
}
