// Storage Provider abstraction layer interface

import type {
  Profile,
  Domain,
  Skill,
  SubSkill,
  TrainingSession,
  Achievement,
  BossBattle,
  JournalEntry,
  LifeTimelineEvent,
  InventoryItem,
  DailyReview,
  WeeklyReview,
  MentorInteraction,
  MentorConfig,
} from '../types/entities';

export interface QueryOptions {
  limit?: number;
  offset?: number;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
}

export interface StorageProviderConfig {
  url: string;
  anonKey: string;
}

export interface IStorageProvider {
  id: string;
  name: string;
  initialize(config: StorageProviderConfig): Promise<void>;
  isInitialized(): boolean;
  healthCheck(): Promise<boolean>;

  // Profile operations
  getProfile(): Promise<Profile | null>;
  upsertProfile(profile: Partial<Profile>): Promise<Profile>;

  // Domain operations
  getDomains(options?: QueryOptions): Promise<Domain[]>;
  getDomain(id: string): Promise<Domain | null>;
  createDomain(domain: Omit<Domain, 'id' | 'createdAt' | 'updatedAt'>): Promise<Domain>;
  updateDomain(id: string, updates: Partial<Domain>): Promise<Domain>;
  deleteDomain(id: string): Promise<void>;

  // Skill operations
  getSkills(domainId?: string, options?: QueryOptions): Promise<Skill[]>;
  getSkill(id: string): Promise<Skill | null>;
  createSkill(skill: Omit<Skill, 'id' | 'createdAt' | 'updatedAt'>): Promise<Skill>;
  updateSkill(id: string, updates: Partial<Skill>): Promise<Skill>;
  deleteSkill(id: string): Promise<void>;

  // SubSkill operations
  getSubSkills(skillId: string): Promise<SubSkill[]>;
  getSubSkill(id: string): Promise<SubSkill | null>;
  createSubSkill(subSkill: Omit<SubSkill, 'id' | 'createdAt' | 'updatedAt'>): Promise<SubSkill>;
  updateSubSkill(id: string, updates: Partial<SubSkill>): Promise<SubSkill>;
  deleteSubSkill(id: string): Promise<void>;

  // Training Session operations
  getTrainingSessions(skillId?: string, options?: QueryOptions): Promise<TrainingSession[]>;
  getTrainingSession(id: string): Promise<TrainingSession | null>;
  getRecentSessions(days: number, limit?: number): Promise<TrainingSession[]>;
  createTrainingSession(session: Omit<TrainingSession, 'id' | 'createdAt'>): Promise<TrainingSession>;
  updateTrainingSession(id: string, updates: Partial<TrainingSession>): Promise<TrainingSession>;
  deleteTrainingSession(id: string): Promise<void>;

  // Achievement operations
  getAchievements(unlocked?: boolean, options?: QueryOptions): Promise<Achievement[]>;
  getAchievement(id: string): Promise<Achievement | null>;
  createAchievement(achievement: Omit<Achievement, 'id' | 'createdAt'>): Promise<Achievement>;
  updateAchievement(id: string, updates: Partial<Achievement>): Promise<Achievement>;
  deleteAchievement(id: string): Promise<void>;
  unlockAchievement(id: string): Promise<Achievement>;

  // Boss Battle operations
  getBossBattles(status?: string, options?: QueryOptions): Promise<BossBattle[]>;
  getBossBattle(id: string): Promise<BossBattle | null>;
  getActiveBosses(): Promise<BossBattle[]>;
  createBossBattle(boss: Omit<BossBattle, 'id' | 'createdAt'>): Promise<BossBattle>;
  updateBossBattle(id: string, updates: Partial<BossBattle>): Promise<BossBattle>;
  deleteBossBattle(id: string): Promise<void>;

  // Journal operations
  getJournalEntries(options?: QueryOptions): Promise<JournalEntry[]>;
  getJournalEntry(id: string): Promise<JournalEntry | null>;
  searchJournalEntries(query: string): Promise<JournalEntry[]>;
  createJournalEntry(entry: Omit<JournalEntry, 'id' | 'createdAt'>): Promise<JournalEntry>;
  updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry>;
  deleteJournalEntry(id: string): Promise<void>;

  // Timeline operations
  getTimelineEvents(limit?: number, offset?: number): Promise<LifeTimelineEvent[]>;
  createTimelineEvent(event: Omit<LifeTimelineEvent, 'id' | 'createdAt'>): Promise<LifeTimelineEvent>;
  deleteTimelineEvent(id: string): Promise<void>;

  // Inventory operations
  getInventoryItems(type?: string, status?: string): Promise<InventoryItem[]>;
  getInventoryItem(id: string): Promise<InventoryItem | null>;
  createInventoryItem(item: Omit<InventoryItem, 'id' | 'createdAt'>): Promise<InventoryItem>;
  updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<InventoryItem>;
  deleteInventoryItem(id: string): Promise<void>;

  // Review operations
  getDailyReviews(days: number): Promise<DailyReview[]>;
  getDailyReview(date: Date): Promise<DailyReview | null>;
  createDailyReview(review: Omit<DailyReview, 'id' | 'createdAt'>): Promise<DailyReview>;
  updateDailyReview(id: string, updates: Partial<DailyReview>): Promise<DailyReview>;

  getWeeklyReviews(weeks: number): Promise<WeeklyReview[]>;
  getWeeklyReview(weekStartDate: Date): Promise<WeeklyReview | null>;
  createWeeklyReview(review: Omit<WeeklyReview, 'id' | 'createdAt'>): Promise<WeeklyReview>;
  updateWeeklyReview(id: string, updates: Partial<WeeklyReview>): Promise<WeeklyReview>;

  // Mentor interactions
  getMentorInteractions(mentorId?: string, limit?: number): Promise<MentorInteraction[]>;
  createMentorInteraction(interaction: Omit<MentorInteraction, 'id' | 'createdAt'>): Promise<MentorInteraction>;

  // Mentor configurations
  getMentorConfigs(domainId?: string): Promise<MentorConfig[]>;
  getMentorConfig(id: string): Promise<MentorConfig | null>;
  createMentorConfig(config: Omit<MentorConfig, 'id' | 'createdAt'>): Promise<MentorConfig>;
  updateMentorConfig(id: string, updates: Partial<MentorConfig>): Promise<MentorConfig>;
  deleteMentorConfig(id: string): Promise<void>;

  // Statistics
  getSessionCount(days: number, skillId?: string, domainId?: string): Promise<number>;
  getTotalXp(days: number, skillId?: string, domainId?: string): Promise<number>;
  getSkillProgress(skillId: string): Promise<{ sessions: number; totalXp: number; avgDifficulty: number; avgEffort: number; avgQuality: number }>;
}
