// OpenAI Provider implementation

import { BaseAIProvider } from '../../core/interfaces';
import type {
  AIProviderConfig,
  ChatMessage,
  XpAssessmentRequest,
  XpAssessmentResponse,
  MentorResponseRequest,
  DailyInsightRequest,
  WeeklyCoachingRequest,
  JournalInsightRequest,
  TrainingRecommendationRequest,
} from '../../core/interfaces';
import { calculateXpBreakdown } from '../../core/utils/helpers';

export class OpenAIProvider extends BaseAIProvider {
  id = 'openai';
  name = 'OpenAI Provider';

  private generateSystemPrompt(prompt: string): string {
    return `You are a wise and encouraging mentor in a personal growth system called LifeQuest. Your role is to guide, inspire, and help the user grow. Be supportive but honest. Celebrate wins, acknowledge challenges, and always encourage progress over perfection.\n\n${prompt}`;
  }

  async initialize(config: AIProviderConfig): Promise<void> {
    this.config = config;
    this.initialized = true;
  }

  async chat(messages: ChatMessage[], systemPrompt?: string): Promise<string> {
    const response = await fetch(`${this.getConfig().baseUrl || 'https://api.openai.com/v1'}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.getConfig().apiKey}`,
      },
      body: JSON.stringify({
        model: this.getConfig().model || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt || this.generateSystemPrompt('') },
          ...messages,
        ],
        max_tokens: this.getConfig().maxTokens || 1000,
        temperature: this.getConfig().temperature || 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '';
  }

  async assessXp(request: XpAssessmentRequest): Promise<XpAssessmentResponse> {
    const breakdown = calculateXpBreakdown({
      baseXp: 10,
      difficulty: request.session.difficulty,
      effort: request.session.effortRating,
      quality: request.session.qualityRating,
      reflection: request.session.reflection || '',
      currentStreak: request.currentStreak,
    });

    const prompt = `You are assessing XP for a training session in ${request.domain.name} - ${request.skill.name}.

Activity: ${request.session.activityType}
Title: ${request.session.title}
Duration: ${request.session.durationMinutes} minutes
Difficulty: ${request.session.difficulty}/10
Effort: ${request.session.effortRating}/10
Quality: ${request.session.qualityRating}/10
Reflection: ${request.session.reflection || 'No reflection provided'}

Base XP calculated: ${breakdown.total}

Provide:
1. A brief acknowledgment of what was accomplished (1-2 sentences)
2. Why the XP was awarded based on the factors
3. 2-3 suggestions for next steps to grow in this skill`;

    try {
      const response = await this.chat([{ role: 'user', content: prompt }]);
      const suggestions = response.split('\n').filter(line => line.trim().match(/^\d+\./)).slice(-3).map(s => s.replace(/^\d+\.\s*/, ''));

      return {
        xpAwarded: breakdown.total,
        breakdown: {
          baseXp: breakdown.baseXp,
          difficultyBonus: breakdown.difficultyBonus,
          effortBonus: breakdown.effortBonus,
          qualityBonus: breakdown.qualityBonus,
          consistencyBonus: breakdown.consistencyBonus,
          reflectionBonus: breakdown.reflectionBonus,
          streakBonus: breakdown.streakBonus,
        },
        reasoning: response.split('\n\n')[0] || 'Session completed successfully.',
        encouragement: response.split('\n\n').slice(-2)[0] || 'Keep up the great work!',
        nextSteps: suggestions.length > 0 ? suggestions : ['Continue practicing', 'Try increasing difficulty', 'Add more reflection to sessions'],
      };
    } catch {
      return {
        xpAwarded: breakdown.total,
        breakdown: {
          baseXp: breakdown.baseXp,
          difficultyBonus: breakdown.difficultyBonus,
          effortBonus: breakdown.effortBonus,
          qualityBonus: breakdown.qualityBonus,
          consistencyBonus: breakdown.consistencyBonus,
          reflectionBonus: breakdown.reflectionBonus,
          streakBonus: breakdown.streakBonus,
        },
        reasoning: 'Session completed with calculated XP based on effort and quality.',
        encouragement: 'Great job completing this training session!',
        nextSteps: ['Keep practicing', 'Focus on consistent effort', 'Write detailed reflections for bonus XP'],
      };
    }
  }

  async getMentorResponse(request: MentorResponseRequest): Promise<string> {
    const systemPrompt = this.generateSystemPrompt(request.config.personality + '\n\n' + request.config.promptTemplate || '');

    const userMessage = `Context: I'm working on ${request.skill?.name || 'a skill'} in the ${request.domain.name} domain.
My recent sessions: ${request.recentSessions.slice(0, 5).map(s => s.title).join(', ') || 'No recent sessions'}
Sub-skills I'm developing: ${request.subSkills.map(s => s.name).join(', ') || 'No sub-skills defined'}

My question: ${request.query}`;

    return this.chat([...request.history, { role: 'user', content: userMessage }], systemPrompt);
  }

  async generateDailyInsight(request: DailyInsightRequest): Promise<string> {
    const prompt = `Generate a brief daily insight for a LifeQuest user.

Profile: Level ${request.profile.lifeLevel}, ${request.profile.totalXp} total XP, ${request.profile.currentStreak} day streak
Recent training: ${request.recentSessions.slice(0, 3).map(s => `${s.title} (+${s.xpAwarded} XP)`).join(', ') || 'No recent training'}
Domains: ${request.domains.map(d => d.name).join(', ')}

Provide 2-3 sentences of insight about their progress, what to focus on, or encouragement. Be personal and specific.`;

    try {
      return await this.chat([{ role: 'user', content: prompt }]);
    } catch {
      return `Your ${request.profile.currentStreak}-day streak shows real commitment. Keep building momentum by focusing on your progress today.`;
    }
  }

  async generateWeeklyCoaching(request: WeeklyCoachingRequest): Promise<string> {
    const prompt = `Generate a weekly coaching summary for a LifeQuest user.

Stats: ${request.weeklyStats.sessionsCount} sessions, ${request.weeklyStats.totalXp} XP earned
Strongest area: ${request.weeklyStats.strongestArea}
Weakest area: ${request.weeklyStats.weakestArea}
Biggest improvement: ${request.weeklyStats.biggestImprovement}

Provide a comprehensive weekly summary with:
1. Recognition of achievements
2. Analysis of patterns
3. Suggestions for the coming week`;

    try {
      return await this.chat([{ role: 'user', content: prompt }]);
    } catch {
      return `This week you completed ${request.weeklyStats.sessionsCount} training sessions and earned ${request.weeklyStats.totalXp} XP. Focus on your growth in ${request.weeklyStats.strongestArea} while giving more attention to ${request.weeklyStats.weakestArea} in the coming week.`;
    }
  }

  async generateJournalInsights(request: JournalInsightRequest): Promise<string[]> {
    const prompt = `Analyze this journal entry and provide 2-3 brief insights or gentle prompts for reflection.

Entry: ${request.entry.content}
Mood: ${request.entry.mood || 'Not specified'}
Linked skills: ${request.linkedSkills.map(s => s.name).join(', ') || 'None'}

Return only the insights, one per line.`;

    try {
      const response = await this.chat([{ role: 'user', content: prompt }]);
      return response.split('\n').filter(Boolean).slice(0, 3);
    } catch {
      return ['Your reflection shows valuable self-awareness.', 'Consider exploring the connections between your different growth areas.'];
    }
  }

  async getTrainingRecommendations(request: TrainingRecommendationRequest): Promise<string[]> {
    const prompt = `Recommend 3-5 specific training activities for someone working on ${request.skill.name} in ${request.domain.name}.

Sub-skills: ${request.subSkills.map(s => `${s.name} (Level ${s.level})`).join(', ') || 'None defined'}
Recent training: ${request.recentSessions.slice(0, 5).map(s => s.title).join(', ') || 'None'}
Mentor style: ${request.config.communicationStyle}

Return only the recommendations, one per line, specific and actionable.`;

    try {
      const response = await this.chat([{ role: 'user', content: prompt }]);
      return response.split('\n').filter(Boolean).slice(0, 5);
    } catch {
      return [
        `Practice ${request.skill.name} fundamentals for 20 minutes`,
        `Review and reflect on recent progress`,
        `Challenge yourself with a new technique`,
        `Teach someone else what you've learned`,
      ];
    }
  }
}
