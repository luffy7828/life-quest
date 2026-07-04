// AI Provider abstraction layer interface

import type { TrainingSession, Profile, Skill, Domain, MentorConfig, JournalEntry, DailyReview, SubSkill } from '../types/entities';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIProviderConfig {
  apiKey: string;
  baseUrl?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface XpAssessmentRequest {
  session: Omit<TrainingSession, 'xpAwarded' | 'xpBreakdown' | 'aiFeedback'>;
  skill: Skill;
  subSkill?: SubSkill;
  domain: Domain;
  recentSessions: TrainingSession[];
  currentStreak: number;
}

export interface XpAssessmentResponse {
  xpAwarded: number;
  breakdown: {
    baseXp: number;
    difficultyBonus: number;
    effortBonus: number;
    qualityBonus: number;
    consistencyBonus: number;
    reflectionBonus: number;
    streakBonus: number;
  };
  reasoning: string;
  encouragement: string;
  nextSteps: string[];
}

export interface MentorResponseRequest {
  config: MentorConfig;
  skill?: Skill;
  domain: Domain;
  query: string;
  history: ChatMessage[];
  recentSessions: TrainingSession[];
  subSkills: SubSkill[];
}

export interface DailyInsightRequest {
  profile: Profile;
  recentSessions: TrainingSession[];
  domains: Domain[];
  skills: Skill[];
  activeBoss: TrainingSession | null;
}

export interface WeeklyCoachingRequest {
  profile: Profile;
  weeklyStats: {
    totalXp: number;
    sessionsCount: number;
    domainsTrained: string[];
    skillsTrained: string[];
    longestStreakDay: number;
    averageEffort: number;
    averageQuality: number;
    strongestArea: string;
    weakestArea: string;
    biggestImprovement: string;
  };
  dailyReviews: DailyReview[];
  recentSessions: TrainingSession[];
  domains: Domain[];
  skills: Skill[];
}

export interface JournalInsightRequest {
  entry: JournalEntry;
  recentEntries: JournalEntry[];
  linkedSkills: Skill[];
}

export interface TrainingRecommendationRequest {
  skill: Skill;
  subSkills: SubSkill[];
  domain: Domain;
  recentSessions: TrainingSession[];
  config: MentorConfig;
}

export interface IAIProvider {
  id: string;
  name: string;
  initialize(config: AIProviderConfig): Promise<void>;
  isInitialized(): boolean;

  chat(messages: ChatMessage[], systemPrompt?: string): Promise<string>;

  assessXp(request: XpAssessmentRequest): Promise<XpAssessmentResponse>;

  getMentorResponse(request: MentorResponseRequest): Promise<string>;

  generateDailyInsight(request: DailyInsightRequest): Promise<string>;

  generateWeeklyCoaching(request: WeeklyCoachingRequest): Promise<string>;

  generateJournalInsights(request: JournalInsightRequest): Promise<string[]>;

  getTrainingRecommendations(request: TrainingRecommendationRequest): Promise<string[]>;
}

export abstract class BaseAIProvider implements IAIProvider {
  abstract id: string;
  abstract name: string;
  protected config: AIProviderConfig | null = null;
  protected initialized = false;

  abstract initialize(config: AIProviderConfig): Promise<void>;

  isInitialized(): boolean {
    return this.initialized;
  }

  protected getConfig(): AIProviderConfig {
    if (!this.config) {
      throw new Error('AI Provider not initialized');
    }
    return this.config;
  }

  abstract chat(messages: ChatMessage[], systemPrompt?: string): Promise<string>;
  abstract assessXp(request: XpAssessmentRequest): Promise<XpAssessmentResponse>;
  abstract getMentorResponse(request: MentorResponseRequest): Promise<string>;
  abstract generateDailyInsight(request: DailyInsightRequest): Promise<string>;
  abstract generateWeeklyCoaching(request: WeeklyCoachingRequest): Promise<string>;
  abstract generateJournalInsights(request: JournalInsightRequest): Promise<string[]>;
  abstract getTrainingRecommendations(request: TrainingRecommendationRequest): Promise<string[]>;
}
