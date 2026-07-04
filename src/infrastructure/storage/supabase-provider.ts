// Supabase Storage Provider implementation

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { IStorageProvider, StorageProviderConfig, QueryOptions } from '../../core/interfaces';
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
} from '../../core/types/entities';

export class SupabaseStorageProvider implements IStorageProvider {
  id = 'supabase';
  name = 'Supabase Storage Provider';
  private client: SupabaseClient | null = null;
  private initialized = false;

  async initialize(config: StorageProviderConfig): Promise<void> {
    this.client = createClient(config.url, config.anonKey);
    this.initialized = true;
  }

  isInitialized(): boolean {
    return this.initialized;
  }

  async healthCheck(): Promise<boolean> {
    if (!this.client) return false;
    try {
      const { error } = await this.client.from('profiles').select('id').limit(1);
      return !error;
    } catch {
      return false;
    }
  }

  private getClient(): SupabaseClient {
    if (!this.client) {
      throw new Error('Storage provider not initialized');
    }
    return this.client;
  }

  // Profile operations
  async getProfile(): Promise<Profile | null> {
    const { data, error } = await this.getClient()
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformProfile(data) : null;
  }

  async upsertProfile(profile: Partial<Profile>): Promise<Profile> {
    const client = this.getClient();

    const existing = await this.getProfile();

    if (existing) {
      const { data, error } = await client
        .from('profiles')
        .update({
          life_level: profile.lifeLevel,
          total_xp: profile.totalXp,
          current_streak: profile.currentStreak,
          longest_streak: profile.longestStreak,
          avatar_data: profile.avatarData,
          life_mission: profile.lifeMission,
          settings: profile.settings,
        })
        .eq('id', existing.id)
        .select()
        .single();

      if (error) throw error;
      return this.transformProfile(data);
    }

    const { data, error } = await client
      .from('profiles')
      .insert({
        life_level: profile.lifeLevel ?? 1,
        total_xp: profile.totalXp ?? 0,
        current_streak: profile.currentStreak ?? 0,
        longest_streak: profile.longestStreak ?? 0,
        avatar_data: profile.avatarData ?? { baseStyle: 'default', accessories: [], evolutionStage: 1, customColors: {} },
        life_mission: profile.lifeMission,
        settings: profile.settings,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformProfile(data);
  }

  // Domain operations
  async getDomains(options?: QueryOptions): Promise<Domain[]> {
    let query = this.getClient()
      .from('domains')
      .select('*')
      .order('sort_order', { ascending: true });

    if (options?.limit) query = query.limit(options.limit);
    if (options?.offset) query = query.range(options.offset, options.offset + (options.limit || 10) - 1);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(this.transformDomain);
  }

  async getDomain(id: string): Promise<Domain | null> {
    const { data, error } = await this.getClient()
      .from('domains')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformDomain(data) : null;
  }

  async createDomain(domain: Omit<Domain, 'id' | 'createdAt' | 'updatedAt'>): Promise<Domain> {
    const { data, error } = await this.getClient()
      .from('domains')
      .insert({
        name: domain.name,
        description: domain.description,
        icon: domain.icon,
        color: domain.color,
        sort_order: domain.sortOrder,
        config: domain.config,
        is_custom: domain.isCustom,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformDomain(data);
  }

  async updateDomain(id: string, updates: Partial<Domain>): Promise<Domain> {
    const { data, error } = await this.getClient()
      .from('domains')
      .update({
        name: updates.name,
        description: updates.description,
        icon: updates.icon,
        color: updates.color,
        sort_order: updates.sortOrder,
        config: updates.config,
        is_custom: updates.isCustom,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformDomain(data);
  }

  async deleteDomain(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('domains')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Skill operations
  async getSkills(domainId?: string, options?: QueryOptions): Promise<Skill[]> {
    let query = this.getClient()
      .from('skills')
      .select('*')
      .order('created_at', { ascending: true });

    if (domainId) query = query.eq('domain_id', domainId);
    if (options?.limit) query = query.limit(options.limit);
    if (options?.offset) query = query.range(options.offset, options.offset + (options.limit || 10) - 1);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(this.transformSkill);
  }

  async getSkill(id: string): Promise<Skill | null> {
    const { data, error } = await this.getClient()
      .from('skills')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformSkill(data) : null;
  }

  async createSkill(skill: Omit<Skill, 'id' | 'createdAt' | 'updatedAt'>): Promise<Skill> {
    const { data, error } = await this.getClient()
      .from('skills')
      .insert({
        domain_id: skill.domainId,
        name: skill.name,
        description: skill.description,
        current_xp: skill.currentXp,
        level: skill.level,
        icon: skill.icon,
        color: skill.color,
        config: skill.config,
        is_custom: skill.isCustom,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformSkill(data);
  }

  async updateSkill(id: string, updates: Partial<Skill>): Promise<Skill> {
    const { data, error } = await this.getClient()
      .from('skills')
      .update({
        domain_id: updates.domainId,
        name: updates.name,
        description: updates.description,
        current_xp: updates.currentXp,
        level: updates.level,
        icon: updates.icon,
        color: updates.color,
        config: updates.config,
        is_custom: updates.isCustom,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformSkill(data);
  }

  async deleteSkill(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('skills')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // SubSkill operations
  async getSubSkills(skillId: string): Promise<SubSkill[]> {
    const { data, error } = await this.getClient()
      .from('sub_skills')
      .select('*')
      .eq('skill_id', skillId)
      .order('sort_order', { ascending: true });

    if (error) throw error;
    return data.map(this.transformSubSkill);
  }

  async getSubSkill(id: string): Promise<SubSkill | null> {
    const { data, error } = await this.getClient()
      .from('sub_skills')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformSubSkill(data) : null;
  }

  async createSubSkill(subSkill: Omit<SubSkill, 'id' | 'createdAt' | 'updatedAt'>): Promise<SubSkill> {
    const { data, error } = await this.getClient()
      .from('sub_skills')
      .insert({
        skill_id: subSkill.skillId,
        name: subSkill.name,
        description: subSkill.description,
        current_xp: subSkill.currentXp,
        level: subSkill.level,
        color: subSkill.color,
        sort_order: subSkill.sortOrder,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformSubSkill(data);
  }

  async updateSubSkill(id: string, updates: Partial<SubSkill>): Promise<SubSkill> {
    const { data, error } = await this.getClient()
      .from('sub_skills')
      .update({
        name: updates.name,
        description: updates.description,
        current_xp: updates.currentXp,
        level: updates.level,
        color: updates.color,
        sort_order: updates.sortOrder,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformSubSkill(data);
  }

  async deleteSubSkill(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('sub_skills')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Training Session operations
  async getTrainingSessions(skillId?: string, options?: QueryOptions): Promise<TrainingSession[]> {
    let query = this.getClient()
      .from('training_sessions')
      .select('*')
      .order('completed_at', { ascending: false });

    if (skillId) query = query.eq('skill_id', skillId);
    if (options?.limit) query = query.limit(options.limit);
    if (options?.offset) query = query.range(options.offset, options.offset + (options.limit || 10) - 1);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(this.transformTrainingSession);
  }

  async getTrainingSession(id: string): Promise<TrainingSession | null> {
    const { data, error } = await this.getClient()
      .from('training_sessions')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformTrainingSession(data) : null;
  }

  async getRecentSessions(days: number, limit = 50): Promise<TrainingSession[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await this.getClient()
      .from('training_sessions')
      .select('*')
      .gte('completed_at', startDate.toISOString())
      .order('completed_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data.map(this.transformTrainingSession);
  }

  async createTrainingSession(session: Omit<TrainingSession, 'id' | 'createdAt'>): Promise<TrainingSession> {
    const { data, error } = await this.getClient()
      .from('training_sessions')
      .insert({
        skill_id: session.skillId,
        sub_skill_id: session.subSkillId,
        activity_type: session.activityType,
        title: session.title,
        description: session.description,
        duration_minutes: session.durationMinutes,
        difficulty: session.difficulty,
        effort_rating: session.effortRating,
        quality_rating: session.qualityRating,
        reflection: session.reflection,
        xp_awarded: session.xpAwarded,
        xp_breakdown: session.xpBreakdown,
        ai_feedback: session.aiFeedback,
        mentor_id: session.mentorId,
        metadata: session.metadata,
        completed_at: session.completedAt,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformTrainingSession(data);
  }

  async updateTrainingSession(id: string, updates: Partial<TrainingSession>): Promise<TrainingSession> {
    const { data, error } = await this.getClient()
      .from('training_sessions')
      .update({
        title: updates.title,
        description: updates.description,
        duration_minutes: updates.durationMinutes,
        difficulty: updates.difficulty,
        effort_rating: updates.effortRating,
        quality_rating: updates.qualityRating,
        reflection: updates.reflection,
        xp_awarded: updates.xpAwarded,
        xp_breakdown: updates.xpBreakdown,
        ai_feedback: updates.aiFeedback,
        metadata: updates.metadata,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformTrainingSession(data);
  }

  async deleteTrainingSession(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('training_sessions')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Achievement operations
  async getAchievements(unlocked?: boolean, options?: QueryOptions): Promise<Achievement[]> {
    let query = this.getClient()
      .from('achievements')
      .select('*')
      .order('created_at', { ascending: false });

    if (unlocked !== undefined) {
      query = unlocked
        ? query.not('unlocked_at', 'is', null)
        : query.is('unlocked_at', null);
    }

    if (options?.limit) query = query.limit(options.limit);
    if (options?.offset) query = query.range(options.offset, options.offset + (options.limit || 10) - 1);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(this.transformAchievement);
  }

  async getAchievement(id: string): Promise<Achievement | null> {
    const { data, error } = await this.getClient()
      .from('achievements')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformAchievement(data) : null;
  }

  async createAchievement(achievement: Omit<Achievement, 'id' | 'createdAt'>): Promise<Achievement> {
    const { data, error } = await this.getClient()
      .from('achievements')
      .insert({
        name: achievement.name,
        description: achievement.description,
        rarity: achievement.rarity,
        icon: achievement.icon,
        category: achievement.category,
        unlock_criteria: achievement.unlockCriteria,
        is_custom: achievement.isCustom,
        unlocked_at: achievement.unlockedAt,
        metadata: achievement.metadata,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformAchievement(data);
  }

  async updateAchievement(id: string, updates: Partial<Achievement>): Promise<Achievement> {
    const { data, error } = await this.getClient()
      .from('achievements')
      .update({
        name: updates.name,
        description: updates.description,
        rarity: updates.rarity,
        icon: updates.icon,
        category: updates.category,
        unlock_criteria: updates.unlockCriteria,
        is_custom: updates.isCustom,
        unlocked_at: updates.unlockedAt,
        metadata: updates.metadata,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformAchievement(data);
  }

  async deleteAchievement(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('achievements')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  async unlockAchievement(id: string): Promise<Achievement> {
    const { data, error } = await this.getClient()
      .from('achievements')
      .update({ unlocked_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformAchievement(data);
  }

  // Boss Battle operations
  async getBossBattles(status?: string, options?: QueryOptions): Promise<BossBattle[]> {
    let query = this.getClient()
      .from('boss_battles')
      .select('*')
      .order('created_at', { ascending: false });

    if (status) query = query.eq('status', status);
    if (options?.limit) query = query.limit(options.limit);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(this.transformBossBattle);
  }

  async getBossBattle(id: string): Promise<BossBattle | null> {
    const { data, error } = await this.getClient()
      .from('boss_battles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformBossBattle(data) : null;
  }

  async getActiveBosses(): Promise<BossBattle[]> {
    const { data, error } = await this.getClient()
      .from('boss_battles')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data.map(this.transformBossBattle);
  }

  async createBossBattle(boss: Omit<BossBattle, 'id' | 'createdAt'>): Promise<BossBattle> {
    const { data, error } = await this.getClient()
      .from('boss_battles')
      .insert({
        name: boss.name,
        description: boss.description,
        skill_ids: boss.skillIds,
        target_type: boss.targetType,
        target_value: boss.targetValue,
        current_progress: boss.currentProgress,
        health_percent: boss.healthPercent,
        start_date: boss.startDate,
        end_date: boss.endDate,
        status: boss.status,
        rewards: boss.rewards,
        config: boss.config,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformBossBattle(data);
  }

  async updateBossBattle(id: string, updates: Partial<BossBattle>): Promise<BossBattle> {
    const { data, error } = await this.getClient()
      .from('boss_battles')
      .update({
        name: updates.name,
        description: updates.description,
        skill_ids: updates.skillIds,
        target_type: updates.targetType,
        target_value: updates.targetValue,
        current_progress: updates.currentProgress,
        health_percent: updates.healthPercent,
        start_date: updates.startDate,
        end_date: updates.endDate,
        status: updates.status,
        rewards: updates.rewards,
        config: updates.config,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformBossBattle(data);
  }

  async deleteBossBattle(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('boss_battles')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Journal operations
  async getJournalEntries(options?: QueryOptions): Promise<JournalEntry[]> {
    let query = this.getClient()
      .from('journal_entries')
      .select('*')
      .order('created_at', { ascending: false });

    if (options?.limit) query = query.limit(options.limit);
    if (options?.offset) query = query.range(options.offset, options.offset + (options.limit || 10) - 1);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(this.transformJournalEntry);
  }

  async getJournalEntry(id: string): Promise<JournalEntry | null> {
    const { data, error } = await this.getClient()
      .from('journal_entries')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformJournalEntry(data) : null;
  }

  async searchJournalEntries(query: string): Promise<JournalEntry[]> {
    const { data, error } = await this.getClient()
      .from('journal_entries')
      .select('*')
      .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;
    return data.map(this.transformJournalEntry);
  }

  async createJournalEntry(entry: Omit<JournalEntry, 'id' | 'createdAt'>): Promise<JournalEntry> {
    const { data, error } = await this.getClient()
      .from('journal_entries')
      .insert({
        title: entry.title,
        content: entry.content,
        mood: entry.mood,
        prompts: entry.prompts,
        ai_summary: entry.aiSummary,
        ai_insights: entry.aiInsights,
        linked_skills: entry.linkedSkills,
        metadata: entry.metadata,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformJournalEntry(data);
  }

  async updateJournalEntry(id: string, updates: Partial<JournalEntry>): Promise<JournalEntry> {
    const { data, error } = await this.getClient()
      .from('journal_entries')
      .update({
        title: updates.title,
        content: updates.content,
        mood: updates.mood,
        prompts: updates.prompts,
        ai_summary: updates.aiSummary,
        ai_insights: updates.aiInsights,
        linked_skills: updates.linkedSkills,
        metadata: updates.metadata,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformJournalEntry(data);
  }

  async deleteJournalEntry(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('journal_entries')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Timeline operations
  async getTimelineEvents(limit = 50, offset = 0): Promise<LifeTimelineEvent[]> {
    const { data, error } = await this.getClient()
      .from('life_timeline')
      .select('*')
      .order('occurred_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;
    return data.map(this.transformTimelineEvent);
  }

  async createTimelineEvent(event: Omit<LifeTimelineEvent, 'id' | 'createdAt'>): Promise<LifeTimelineEvent> {
    const { data, error } = await this.getClient()
      .from('life_timeline')
      .insert({
        event_type: event.eventType,
        title: event.title,
        description: event.description,
        icon: event.icon,
        category: event.category,
        importance: event.importance,
        occurred_at: event.occurredAt,
        metadata: event.metadata,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformTimelineEvent(data);
  }

  async deleteTimelineEvent(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('life_timeline')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Inventory operations
  async getInventoryItems(type?: string, status?: string): Promise<InventoryItem[]> {
    let query = this.getClient()
      .from('inventory_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (type) query = query.eq('item_type', type);
    if (status) query = query.eq('status', status);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(this.transformInventoryItem);
  }

  async getInventoryItem(id: string): Promise<InventoryItem | null> {
    const { data, error } = await this.getClient()
      .from('inventory_items')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformInventoryItem(data) : null;
  }

  async createInventoryItem(item: Omit<InventoryItem, 'id' | 'createdAt'>): Promise<InventoryItem> {
    const { data, error } = await this.getClient()
      .from('inventory_items')
      .insert({
        item_type: item.itemType,
        title: item.title,
        description: item.description,
        author: item.author,
        status: item.status,
        progress_percent: item.progressPercent,
        start_date: item.startDate,
        completion_date: item.completionDate,
        linked_skills: item.linkedSkills,
        metadata: item.metadata,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformInventoryItem(data);
  }

  async updateInventoryItem(id: string, updates: Partial<InventoryItem>): Promise<InventoryItem> {
    const { data, error } = await this.getClient()
      .from('inventory_items')
      .update({
        item_type: updates.itemType,
        title: updates.title,
        description: updates.description,
        author: updates.author,
        status: updates.status,
        progress_percent: updates.progressPercent,
        start_date: updates.startDate,
        completion_date: updates.completionDate,
        linked_skills: updates.linkedSkills,
        metadata: updates.metadata,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformInventoryItem(data);
  }

  async deleteInventoryItem(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('inventory_items')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Daily Reviews operations
  async getDailyReviews(days: number): Promise<DailyReview[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await this.getClient()
      .from('daily_reviews')
      .select('*')
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: false });

    if (error) throw error;
    return data.map(this.transformDailyReview);
  }

  async getDailyReview(date: Date): Promise<DailyReview | null> {
    const { data, error } = await this.getClient()
      .from('daily_reviews')
      .select('*')
      .eq('date', date.toISOString().split('T')[0])
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformDailyReview(data) : null;
  }

  async createDailyReview(review: Omit<DailyReview, 'id' | 'createdAt'>): Promise<DailyReview> {
    const { data, error } = await this.getClient()
      .from('daily_reviews')
      .insert({
        date: review.date instanceof Date ? review.date.toISOString().split('T')[0] : review.date,
        what_went_well: review.whatWentWell,
        what_challenged: review.whatChallenged,
        what_learned: review.whatLearned,
        tomorrow_improvement: review.tomorrowImprovement,
        ai_insights: review.aiInsights,
        mood: review.mood,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformDailyReview(data);
  }

  async updateDailyReview(id: string, updates: Partial<DailyReview>): Promise<DailyReview> {
    const { data, error } = await this.getClient()
      .from('daily_reviews')
      .update({
        what_went_well: updates.whatWentWell,
        what_challenged: updates.whatChallenged,
        what_learned: updates.whatLearned,
        tomorrow_improvement: updates.tomorrowImprovement,
        ai_insights: updates.aiInsights,
        mood: updates.mood,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformDailyReview(data);
  }

  // Weekly Reviews operations
  async getWeeklyReviews(weeks: number): Promise<WeeklyReview[]> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - weeks * 7);

    const { data, error } = await this.getClient()
      .from('weekly_reviews')
      .select('*')
      .gte('week_start_date', startDate.toISOString().split('T')[0])
      .order('week_start_date', { ascending: false });

    if (error) throw error;
    return data.map(this.transformWeeklyReview);
  }

  async getWeeklyReview(weekStartDate: Date): Promise<WeeklyReview | null> {
    const { data, error } = await this.getClient()
      .from('weekly_reviews')
      .select('*')
      .eq('week_start_date', weekStartDate.toISOString().split('T')[0])
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformWeeklyReview(data) : null;
  }

  async createWeeklyReview(review: Omit<WeeklyReview, 'id' | 'createdAt'>): Promise<WeeklyReview> {
    const { data, error } = await this.getClient()
      .from('weekly_reviews')
      .insert({
        week_start_date: review.weekStartDate instanceof Date ? review.weekStartDate.toISOString().split('T')[0] : review.weekStartDate,
        biggest_improvement: review.biggestImprovement,
        weakest_area: review.weakestArea,
        strongest_area: review.strongestArea,
        streaks_summary: review.streaksSummary,
        xp_summary: review.xpSummary,
        ai_coaching: review.aiCoaching,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformWeeklyReview(data);
  }

  async updateWeeklyReview(id: string, updates: Partial<WeeklyReview>): Promise<WeeklyReview> {
    const { data, error } = await this.getClient()
      .from('weekly_reviews')
      .update({
        biggest_improvement: updates.biggestImprovement,
        weakest_area: updates.weakestArea,
        strongest_area: updates.strongestArea,
        streaks_summary: updates.streaksSummary,
        xp_summary: updates.xpSummary,
        ai_coaching: updates.aiCoaching,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformWeeklyReview(data);
  }

  // Mentor operations
  async getMentorInteractions(mentorId?: string, limit = 50): Promise<MentorInteraction[]> {
    let query = this.getClient()
      .from('mentor_interactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (mentorId) query = query.eq('mentor_id', mentorId);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(this.transformMentorInteraction);
  }

  async createMentorInteraction(interaction: Omit<MentorInteraction, 'id' | 'createdAt'>): Promise<MentorInteraction> {
    const { data, error } = await this.getClient()
      .from('mentor_interactions')
      .insert({
        mentor_id: interaction.mentorId,
        skill_id: interaction.skillId,
        query: interaction.query,
        response: interaction.response,
        context: interaction.context,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformMentorInteraction(data);
  }

  async getMentorConfigs(domainId?: string): Promise<MentorConfig[]> {
    let query = this.getClient()
      .from('mentor_configs')
      .select('*');

    if (domainId) query = query.eq('domain_id', domainId);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(this.transformMentorConfig);
  }

  async getMentorConfig(id: string): Promise<MentorConfig | null> {
    const { data, error } = await this.getClient()
      .from('mentor_configs')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data ? this.transformMentorConfig(data) : null;
  }

  async createMentorConfig(config: Omit<MentorConfig, 'id' | 'createdAt'>): Promise<MentorConfig> {
    const { data, error } = await this.getClient()
      .from('mentor_configs')
      .insert({
        name: config.name,
        domain_id: config.domainId,
        personality: config.personality,
        expertise: config.expertise,
        communication_style: config.communicationStyle,
        prompt_template: config.promptTemplate,
        greeting_message: config.greetingMessage,
        encouragement_style: config.encouragementStyle,
      })
      .select()
      .single();

    if (error) throw error;
    return this.transformMentorConfig(data);
  }

  async updateMentorConfig(id: string, updates: Partial<MentorConfig>): Promise<MentorConfig> {
    const { data, error } = await this.getClient()
      .from('mentor_configs')
      .update({
        name: updates.name,
        domain_id: updates.domainId,
        personality: updates.personality,
        expertise: updates.expertise,
        communication_style: updates.communicationStyle,
        prompt_template: updates.promptTemplate,
        greeting_message: updates.greetingMessage,
        encouragement_style: updates.encouragementStyle,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return this.transformMentorConfig(data);
  }

  async deleteMentorConfig(id: string): Promise<void> {
    const { error } = await this.getClient()
      .from('mentor_configs')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  // Statistics
  async getSessionCount(days: number, skillId?: string, _domainId?: string): Promise<number> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    let query = this.getClient()
      .from('training_sessions')
      .select('id', { count: 'exact', head: true })
      .gte('completed_at', startDate.toISOString());

    if (skillId) query = query.eq('skill_id', skillId);

    const { count, error } = await query;
    if (error) throw error;
    return count || 0;
  }

  async getTotalXp(days: number, skillId?: string, _domainId?: string): Promise<number> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    let query = this.getClient()
      .from('training_sessions')
      .select('xp_awarded')
      .gte('completed_at', startDate.toISOString());

    if (skillId) query = query.eq('skill_id', skillId);

    const { data, error } = await query;
    if (error) throw error;
    return data.reduce((sum, row) => sum + (row.xp_awarded || 0), 0);
  }

  async getSkillProgress(skillId: string): Promise<{ sessions: number; totalXp: number; avgDifficulty: number; avgEffort: number; avgQuality: number }> {
    const { data, error } = await this.getClient()
      .from('training_sessions')
      .select('xp_awarded, difficulty, effort_rating, quality_rating')
      .eq('skill_id', skillId);

    if (error) throw error;

    if (data.length === 0) {
      return { sessions: 0, totalXp: 0, avgDifficulty: 0, avgEffort: 0, avgQuality: 0 };
    }

    return {
      sessions: data.length,
      totalXp: data.reduce((sum, row) => sum + (row.xp_awarded || 0), 0),
      avgDifficulty: data.reduce((sum, row) => sum + (row.difficulty || 0), 0) / data.length,
      avgEffort: data.reduce((sum, row) => sum + (row.effort_rating || 0), 0) / data.length,
      avgQuality: data.reduce((sum, row) => sum + (row.quality_rating || 0), 0) / data.length,
    };
  }

  // Transform functions
  private transformProfile = (data: Record<string, unknown>): Profile => ({
    id: data.id as string,
    lifeLevel: data.life_level as number,
    totalXp: data.total_xp as number,
    currentStreak: data.current_streak as number,
    longestStreak: data.longest_streak as number,
    avatarData: data.avatar_data as Profile['avatarData'],
    lifeMission: data.life_mission as string,
    settings: data.settings as Profile['settings'],
    createdAt: new Date(data.created_at as string),
    updatedAt: new Date(data.updated_at as string),
  });

  private transformDomain = (data: Record<string, unknown>): Domain => ({
    id: data.id as string,
    name: data.name as string,
    description: data.description as string,
    icon: data.icon as string,
    color: data.color as string,
    sortOrder: data.sort_order as number,
    config: data.config as Domain['config'],
    isCustom: data.is_custom as boolean,
    createdAt: new Date(data.created_at as string),
    updatedAt: new Date(data.updated_at as string),
  });

  private transformSkill = (data: Record<string, unknown>): Skill => ({
    id: data.id as string,
    domainId: data.domain_id as string,
    name: data.name as string,
    description: data.description as string,
    currentXp: data.current_xp as number,
    level: data.level as number,
    icon: data.icon as string,
    color: data.color as string,
    config: data.config as Skill['config'],
    isCustom: data.is_custom as boolean,
    createdAt: new Date(data.created_at as string),
    updatedAt: new Date(data.updated_at as string),
  });

  private transformSubSkill = (data: Record<string, unknown>): SubSkill => ({
    id: data.id as string,
    skillId: data.skill_id as string,
    name: data.name as string,
    description: data.description as string,
    currentXp: data.current_xp as number,
    level: data.level as number,
    color: data.color as string,
    sortOrder: data.sort_order as number,
    createdAt: new Date(data.created_at as string),
    updatedAt: new Date(data.updated_at as string),
  });

  private transformTrainingSession = (data: Record<string, unknown>): TrainingSession => ({
    id: data.id as string,
    skillId: data.skill_id as string,
    subSkillId: data.sub_skill_id as string | undefined,
    activityType: data.activity_type as TrainingSession['activityType'],
    title: data.title as string,
    description: data.description as string,
    durationMinutes: data.duration_minutes as number,
    difficulty: data.difficulty as number,
    effortRating: data.effort_rating as number,
    qualityRating: data.quality_rating as number,
    reflection: data.reflection as string,
    xpAwarded: data.xp_awarded as number,
    xpBreakdown: data.xp_breakdown as TrainingSession['xpBreakdown'],
    aiFeedback: data.ai_feedback as string,
    mentorId: data.mentor_id as string | undefined,
    metadata: data.metadata as Record<string, unknown>,
    completedAt: new Date(data.completed_at as string),
    createdAt: new Date(data.created_at as string),
  });

  private transformAchievement = (data: Record<string, unknown>): Achievement => ({
    id: data.id as string,
    name: data.name as string,
    description: data.description as string,
    rarity: data.rarity as Achievement['rarity'],
    icon: data.icon as string,
    category: data.category as Achievement['category'],
    unlockCriteria: data.unlock_criteria as Achievement['unlockCriteria'],
    isCustom: data.is_custom as boolean,
    unlockedAt: data.unlocked_at ? new Date(data.unlocked_at as string) : undefined,
    metadata: data.metadata as Record<string, unknown>,
    createdAt: new Date(data.created_at as string),
  });

  private transformBossBattle = (data: Record<string, unknown>): BossBattle => ({
    id: data.id as string,
    name: data.name as string,
    description: data.description as string,
    skillIds: (data.skill_ids as string[]) || [],
    targetType: data.target_type as BossBattle['targetType'],
    targetValue: data.target_value as number,
    currentProgress: data.current_progress as number,
    healthPercent: data.health_percent as number,
    startDate: new Date(data.start_date as string),
    endDate: new Date(data.end_date as string),
    status: data.status as BossBattle['status'],
    rewards: data.rewards as BossBattle['rewards'],
    config: data.config as Record<string, unknown>,
    createdAt: new Date(data.created_at as string),
  });

  private transformJournalEntry = (data: Record<string, unknown>): JournalEntry => ({
    id: data.id as string,
    title: data.title as string,
    content: data.content as string,
    mood: data.mood as JournalEntry['mood'],
    prompts: (data.prompts as string[]) || [],
    aiSummary: data.ai_summary as string,
    aiInsights: (data.ai_insights as string[]) || [],
    linkedSkills: (data.linked_skills as string[]) || [],
    metadata: data.metadata as Record<string, unknown>,
    createdAt: new Date(data.created_at as string),
  });

  private transformTimelineEvent = (data: Record<string, unknown>): LifeTimelineEvent => ({
    id: data.id as string,
    eventType: data.event_type as LifeTimelineEvent['eventType'],
    title: data.title as string,
    description: data.description as string,
    icon: data.icon as string,
    category: data.category as LifeTimelineEvent['category'],
    importance: data.importance as number,
    occurredAt: new Date(data.occurred_at as string),
    metadata: data.metadata as Record<string, unknown>,
    createdAt: new Date(data.created_at as string),
  });

  private transformInventoryItem = (data: Record<string, unknown>): InventoryItem => ({
    id: data.id as string,
    itemType: data.item_type as InventoryItem['itemType'],
    title: data.title as string,
    description: data.description as string,
    author: data.author as string,
    status: data.status as InventoryItem['status'],
    progressPercent: data.progress_percent as number,
    startDate: data.start_date ? new Date(data.start_date as string) : undefined,
    completionDate: data.completion_date ? new Date(data.completion_date as string) : undefined,
    linkedSkills: (data.linked_skills as string[]) || [],
    metadata: data.metadata as Record<string, unknown>,
    createdAt: new Date(data.created_at as string),
  });

  private transformDailyReview = (data: Record<string, unknown>): DailyReview => ({
    id: data.id as string,
    date: new Date(data.date as string),
    whatWentWell: data.what_went_well as string,
    whatChallenged: data.what_challenged as string,
    whatLearned: data.what_learned as string,
    tomorrowImprovement: data.tomorrow_improvement as string,
    aiInsights: (data.ai_insights as string[]) || [],
    mood: data.mood as DailyReview['mood'],
    createdAt: new Date(data.created_at as string),
  });

  private transformWeeklyReview = (data: Record<string, unknown>): WeeklyReview => ({
    id: data.id as string,
    weekStartDate: new Date(data.week_start_date as string),
    biggestImprovement: data.biggest_improvement as string,
    weakestArea: data.weakest_area as string,
    strongestArea: data.strongest_area as string,
    streaksSummary: data.streaks_summary as Record<string, number>,
    xpSummary: data.xp_summary as Record<string, number>,
    aiCoaching: data.ai_coaching as string,
    createdAt: new Date(data.created_at as string),
  });

  private transformMentorInteraction = (data: Record<string, unknown>): MentorInteraction => ({
    id: data.id as string,
    mentorId: data.mentor_id as string,
    skillId: data.skill_id as string | undefined,
    query: data.query as string,
    response: data.response as string,
    context: data.context as Record<string, unknown>,
    createdAt: new Date(data.created_at as string),
  });

  private transformMentorConfig = (data: Record<string, unknown>): MentorConfig => ({
    id: data.id as string,
    name: data.name as string,
    domainId: data.domain_id as string,
    personality: data.personality as string,
    expertise: (data.expertise as string[]) || [],
    communicationStyle: data.communication_style as MentorConfig['communicationStyle'],
    promptTemplate: data.prompt_template as string,
    greetingMessage: data.greeting_message as string,
    encouragementStyle: data.encouragement_style as string,
    createdAt: new Date(data.created_at as string),
  });
}
