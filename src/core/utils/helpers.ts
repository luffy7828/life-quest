// Core utility functions for LifeQuest

import { XP_CONFIG, RANKS } from '../constants';

export function generateId(): string {
  return crypto.randomUUID();
}

export function calculateLevel(xp: number): number {
  const { xpPerLevel, levelMultiplier } = XP_CONFIG;
  let totalXp = 0;
  let level = 1;

  while (totalXp + Math.floor(xpPerLevel * Math.pow(levelMultiplier, level - 1)) <= xp) {
    totalXp += Math.floor(xpPerLevel * Math.pow(levelMultiplier, level - 1));
    level++;
  }

  return level;
}

export function xpToNextLevel(currentXp: number): number {
  const { xpPerLevel, levelMultiplier } = XP_CONFIG;
  const currentLevel = calculateLevel(currentXp);
  let totalXp = 0;

  for (let i = 1; i < currentLevel; i++) {
    totalXp += Math.floor(xpPerLevel * Math.pow(levelMultiplier, i - 1));
  }

  const nextLevelXp = Math.floor(xpPerLevel * Math.pow(levelMultiplier, currentLevel - 1));
  return nextLevelXp - (currentXp - totalXp);
}

export function getRankForLevel(level: number): { title: string; color: string } {
  let currentRank: { level: number; title: string; color: string } = RANKS[0];
  for (const rank of RANKS) {
    if (level >= rank.level) {
      currentRank = rank;
    }
  }
  return { title: currentRank.title, color: currentRank.color };
}

export function formatXp(xp: number): string {
  if (xp >= 1000000) {
    return `${(xp / 1000000).toFixed(1)}M XP`;
  }
  if (xp >= 1000) {
    return `${(xp / 1000).toFixed(1)}K XP`;
  }
  return `${xp} XP`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}m`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatRelativeDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return 'Today';
  }
  if (diffDays === 1) {
    return 'Yesterday';
  }
  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }
  return formatDate(date);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function getStreakBonus(streak: number): number {
  const { streak: streakConfig } = XP_CONFIG;
  const cappedStreak = Math.min(streak, streakConfig.maxStreakDays);
  const bonusMultiplier = 1 + (cappedStreak / streakConfig.maxStreakDays) * (streakConfig.maxBonus / 100);
  return Math.round(bonusMultiplier * 10) / 10;
}

export function calculateXpBreakdown(params: {
  baseXp: number;
  difficulty: number;
  effort: number;
  quality: number;
  reflection: string;
  currentStreak: number;
}): {
  baseXp: number;
  difficultyBonus: number;
  effortBonus: number;
  qualityBonus: number;
  consistencyBonus: number;
  reflectionBonus: number;
  streakBonus: number;
  total: number;
} {
  const { baseXp, difficulty, effort, quality, reflection, currentStreak } = params;
  const { difficulty: diffConfig, effort: effortConfig, quality: qualityConfig } = XP_CONFIG;

  // Normalize ratings to 0-1 scale
  const difficultyFactor = (difficulty - diffConfig.min) / (diffConfig.max - diffConfig.min);
  const effortFactor = (effort - effortConfig.min) / (effortConfig.max - effortConfig.min);
  const qualityFactor = (quality - qualityConfig.min) / (qualityConfig.max - qualityConfig.min);

  // Calculate bonuses
  const difficultyBonus = Math.round(baseXp * difficultyFactor * 0.5);
  const effortBonus = Math.round(baseXp * effortFactor * 0.3);
  const qualityBonus = Math.round(baseXp * qualityFactor * 0.4);
  const consistencyBonus = Math.round(baseXp * 0.1);

  // Reflection bonus based on length
  const reflectionLength = reflection.trim().length;
  const reflectionBonus = reflectionLength > 200 ? Math.round(baseXp * 0.5) : Math.round(reflectionLength / 10);

  // Streak bonus
  const streakMultiplier = getStreakBonus(currentStreak);
  const streakBonus = Math.round(baseXp * (streakMultiplier - 1) * 0.5);

  const total = baseXp + difficultyBonus + effortBonus + qualityBonus + consistencyBonus + reflectionBonus + streakBonus;

  return {
    baseXp,
    difficultyBonus,
    effortBonus,
    qualityBonus,
    consistencyBonus,
    reflectionBonus,
    streakBonus,
    total,
  };
}
