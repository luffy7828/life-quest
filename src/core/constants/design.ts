// Core constants and design system values

export const COLORS = {
  // Base colors
  background: {
    primary: '#0a0a0f',
    secondary: '#0f1015',
    tertiary: '#151520',
    elevated: '#1a1b25',
    card: '#12121a',
  },

  // Accent colors - use sparingly
  accent: {
    cyan: '#06b6d4',      // XP
    emerald: '#10b981',   // Growth
    gold: '#f59e0b',      // Achievements
    purple: '#a855f7',    // Legendary
    crimson: '#ef4444',   // Boss Battles
    silver: '#94a3b8',    // Ranks
    blue: '#3b82f6',
    pink: '#ec4899',
  },

  // Glassmorphism
  glass: {
    background: 'rgba(18, 18, 26, 0.7)',
    border: 'rgba(255, 255, 255, 0.08)',
    highlight: 'rgba(255, 255, 255, 0.03)',
    shadow: 'rgba(0, 0, 0, 0.5)',
  },

  // Text colors
  text: {
    primary: '#f8fafc',
    secondary: '#94a3b8',
    muted: '#64748b',
    accent: '#06b6d4',
  },

  // State colors
  state: {
    success: '#22c55e',
    warning: '#eab308',
    error: '#ef4444',
    info: '#3b82f6',
  },
} as const;

export const RARITY_COLORS = {
  common: '#94a3b8',
  rare: '#3b82f6',
  epic: '#a855f7',
  legendary: '#f59e0b',
} as const;

export const ACTIVITY_COLORS: Record<string, string> = {
  reading: '#3b82f6',
  exercise: '#22c55e',
  practice: '#f59e0b',
  writing: '#ec4899',
  learning: '#06b6d4',
  meditation: '#a855f7',
  teaching: '#ea580c',
  research: '#8b5cf6',
  project: '#14b8a6',
  reflection: '#6366f1',
  other: '#64748b',
};

export const XP_CONFIG = {
  baseXp: 10,
  levelMultiplier: 1.5,
  xpPerLevel: 100,
  maxBonusMultiplier: 2.0,

  difficulty: {
    min: 1,
    max: 10,
  },

  effort: {
    min: 1,
    max: 10,
  },

  quality: {
    min: 1,
    max: 10,
  },

  streak: {
    minBonus: 1,
    maxBonus: 50,
    maxStreakDays: 30,
  },
} as const;

export const DEFAULT_DOMAINS = [
  {
    name: 'Knowledge',
    description: 'Expand your mind through reading, learning, and intellectual growth.',
    icon: 'BookOpen',
    color: '#3b82f6',
    sortOrder: 0,
    isCustom: false,
  },
  {
    name: 'Fitness',
    description: 'Build strength, endurance, and physical capability.',
    icon: 'Dumbbell',
    color: '#22c55e',
    sortOrder: 1,
    isCustom: false,
  },
  {
    name: 'Military Preparation',
    description: 'Prepare for CDS, SSB, and defence services with discipline and leadership.',
    icon: 'Shield',
    color: '#ef4444',
    sortOrder: 2,
    isCustom: false,
  },
  {
    name: 'Writing',
    description: 'Develop your voice, creativity, and communication through the written word.',
    icon: 'PenTool',
    color: '#ec4899',
    sortOrder: 3,
    isCustom: false,
  },
  {
    name: 'Relationships',
    description: 'Strengthen connections, communication, and emotional intelligence.',
    icon: 'Heart',
    color: '#f59e0b',
    sortOrder: 4,
    isCustom: false,
  },
  {
    name: 'Discipline',
    description: 'Build habits, routines, and the will to follow through.',
    icon: 'Target',
    color: '#06b6d4',
    sortOrder: 5,
    isCustom: false,
  },
  {
    name: 'Finance',
    description: 'Build wealth, financial literacy, and economic independence.',
    icon: 'DollarSign',
    color: '#84cc16',
    sortOrder: 6,
    isCustom: false,
  },
  {
    name: 'Creativity',
    description: 'Express imagination, art, and innovative thinking.',
    icon: 'Sparkles',
    color: '#a855f7',
    sortOrder: 7,
    isCustom: false,
  },
  {
    name: 'Mental Well-being',
    description: 'Nurture mental health, mindfulness, and emotional balance.',
    icon: 'Brain',
    color: '#d946ef',
    sortOrder: 8,
    isCustom: false,
  },
] as const;

export const RANKS = [
  { level: 1, title: 'Novice', color: '#64748b' },
  { level: 5, title: 'Apprentice', color: '#94a3b8' },
  { level: 10, title: 'Adept', color: '#3b82f6' },
  { level: 20, title: 'Expert', color: '#06b6d4' },
  { level: 30, title: 'Master', color: '#10b981' },
  { level: 40, title: 'Grandmaster', color: '#f59e0b' },
  { level: 50, title: 'Sage', color: '#a855f7' },
  { level: 75, title: 'Legend', color: '#ec4899' },
  { level: 100, title: 'Transcendent', color: '#06b6d4' },
] as const;

export const ANIMATION = {
  duration: {
    fast: 150,
    normal: 300,
    slow: 500,
    verySlow: 800,
  },
  easing: {
    smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
    bounce: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
    ease: 'ease-in-out',
  },
} as const;

export const MENTOR_CONFIGS = {
  knowledge: {
    personality: 'A wise and encouraging teacher who loves exploring ideas and connecting concepts.',
    communicationStyle: 'teacher' as const,
    greetingMessage: 'Welcome, seeker of knowledge. What shall we explore today?',
  },
  fitness: {
    personality: 'A supportive coach who balances pushing limits with respecting rest and recovery.',
    communicationStyle: 'coach' as const,
    greetingMessage: 'Ready to grow stronger? Let\'s make today count.',
  },
  military: {
    personality: 'A disciplined mentor focused on leadership, strategy, and developing officer-like qualities.',
    communicationStyle: 'warrior' as const,
    greetingMessage: 'Officer candidate, ready to prove your worth?',
  },
  writing: {
    personality: 'A creative soul who nurtures imagination while refining craft and technique.',
    communicationStyle: 'artist' as const,
    greetingMessage: 'The page awaits your words. What story will you tell?',
  },
  relationships: {
    personality: 'An empathetic guide who understands human connection and emotional intelligence.',
    communicationStyle: 'sage' as const,
    greetingMessage: 'Strong bonds build strong lives. How can we grow together today?',
  },
  discipline: {
    personality: 'A stoic mentor who builds unshakeable habits and unwavering will.',
    communicationStyle: 'warrior' as const,
    greetingMessage: 'Discipline is freedom. What will you commit to today?',
  },
  finance: {
    personality: 'A practical advisor who builds wealth through knowledge and strategy.',
    communicationStyle: 'teacher' as const,
    greetingMessage: 'Financial freedom is built one decision at a time. What shall we plan?',
  },
  creativity: {
    personality: 'An imaginative spirit who sees possibility everywhere and encourages experimentation.',
    communicationStyle: 'artist' as const,
    greetingMessage: 'Every moment holds inspiration. What will you create?',
  },
  mental: {
    personality: 'A calm center who promotes mindfulness, balance, and inner peace.',
    communicationStyle: 'sage' as const,
    greetingMessage: 'Peace begins within. How are you feeling today?',
  },
} as const;
