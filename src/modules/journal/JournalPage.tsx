// Journal Page - Beautiful writing interface

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Search, Calendar, Heart, Frown, Meh, Smile, Sparkles } from 'lucide-react';
import { GlassCard, GlassCardContent } from '../../ui/components/layout/GlassCard';
import { GlassButton } from '../../ui/components/forms/GlassButton';
import { useStorage } from '../../core/context/StorageContext';
import type { JournalEntry } from '../../core/types/entities';
import { formatRelativeDate } from '../../core/utils/helpers';

const MOODS = [
  { value: 'excellent', label: 'Excellent', icon: Sparkles, color: '#f59e0b' },
  { value: 'good', label: 'Good', icon: Smile, color: '#22c55e' },
  { value: 'neutral', label: 'Neutral', icon: Meh, color: '#64748b' },
  { value: 'challenged', label: 'Challenged', icon: Frown, color: '#3b82f6' },
  { value: 'difficult', label: 'Difficult', icon: Heart, color: '#ef4444' },
];

export function JournalPage() {
  const { storage } = useStorage();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewEntry, setShowNewEntry] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newMood, setNewMood] = useState<string | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!storage) return;
    const loadData = async () => {
      try {
        const data = await storage.getJournalEntries({ limit: 50 });
        setEntries(data);
      } catch (error) {
        console.error('Failed to load journal:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [storage]);

  const handleCreateEntry = async () => {
    if (!storage || !newContent.trim()) return;

    setIsSubmitting(true);
    try {
      const entry = await storage.createJournalEntry({
        title: newTitle || new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
        content: newContent,
        mood: newMood as any,
        prompts: [],
        aiInsights: [],
        linkedSkills: [],
        metadata: {},
      });
      setEntries([entry, ...entries]);
      setShowNewEntry(false);
      setNewTitle('');
      setNewContent('');
      setNewMood(undefined);
    } catch (error) {
      console.error('Failed to create entry:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredEntries = searchQuery
    ? entries.filter(e =>
        e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : entries;

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh]">Loading...</div>;
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
            <BookOpen className="text-accent-purple" /> Journal
          </h1>
          <p className="text-text-secondary mt-1">Capture your thoughts and reflections</p>
        </div>
        <GlassButton variant="primary" icon={<Plus size={18} />} onClick={() => setShowNewEntry(true)}>
          New Entry
        </GlassButton>
      </div>

      {entries.length === 0 && !showNewEntry && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <GlassCard className="text-center py-16">
            <GlassCardContent className="p-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-accent-purple/20 mb-4">
                <BookOpen size={32} className="text-accent-purple" />
              </div>
              <h3 className="text-xl font-semibold text-text-primary mb-2">Start Your Journal</h3>
              <p className="text-text-muted mb-6 max-w-md mx-auto">
                Your journal is a space for reflection, growth, and capturing the journey.
              </p>
              <GlassButton variant="primary" icon={<Plus size={18} />} onClick={() => setShowNewEntry(true)}>
                Write First Entry
              </GlassButton>
            </GlassCardContent>
          </GlassCard>
        </motion.div>
      )}

      {(entries.length > 0 || showNewEntry) && (
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search entries..."
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-surface-hover border border-surface-border text-text-primary placeholder:text-text-muted focus:border-accent-cyan focus:outline-none transition-colors"
          />
        </div>
      )}

      {showNewEntry && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <GlassCard>
            <GlassCardContent className="p-6">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                className="w-full text-xl font-semibold bg-transparent border-none text-text-primary placeholder:text-text-muted focus:outline-none mb-4"
              />

              <div className="flex items-center gap-2 mb-4">
                <span className="text-sm text-text-muted">Mood:</span>
                {MOODS.map((mood) => {
                  const Icon = mood.icon;
                  return (
                    <button
                      key={mood.value}
                      onClick={() => setNewMood(newMood === mood.value ? undefined : mood.value)}
                      className={`p-2 rounded-lg transition-all ${
                        newMood === mood.value
                          ? 'bg-surface-active border border-surface-border'
                          : 'hover:bg-surface-hover'
                      }`}
                    >
                      <Icon size={18} style={{ color: mood.color }} />
                    </button>
                  );
                })}
              </div>

              <textarea
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="What's on your mind today?"
                rows={8}
                className="w-full bg-transparent border-none text-text-primary placeholder:text-text-muted focus:outline-none resize-none leading-relaxed"
              />

              <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-surface-border">
                <GlassButton variant="ghost" onClick={() => setShowNewEntry(false)}>Cancel</GlassButton>
                <GlassButton
                  variant="primary"
                  loading={isSubmitting}
                  disabled={!newContent.trim()}
                  onClick={handleCreateEntry}
                >
                  Save Entry
                </GlassButton>
              </div>
            </GlassCardContent>
          </GlassCard>
        </motion.div>
      )}

      <div className="space-y-4">
        {filteredEntries.map((entry, index) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <GlassCard hover onClick={() => {}} className="cursor-pointer">
              <GlassCardContent className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-text-primary">{entry.title}</h3>
                    <p className="text-sm text-text-muted flex items-center gap-2 mt-1">
                      <Calendar size={14} />
                      {formatRelativeDate(entry.createdAt)}
                      {entry.mood && (
                        <span className="flex items-center gap-1">
                          {entry.mood === 'excellent' && <Sparkles size={14} className="text-accent-gold" />}
                          {entry.mood === 'good' && <Smile size={14} className="text-accent-emerald" />}
                          {entry.mood === 'neutral' && <Meh size={14} className="text-text-muted" />}
                          {entry.mood === 'challenged' && <Frown size={14} className="text-accent-blue" />}
                          {entry.mood === 'difficult' && <Heart size={14} className="text-accent-crimson" />}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <p className="text-text-secondary line-clamp-3">{entry.content}</p>
              </GlassCardContent>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      {filteredEntries.length === 0 && searchQuery && (
        <div className="text-center py-8 text-text-muted">
          <Search size={40} className="mx-auto mb-4 opacity-50" />
          <p>No entries found for "{searchQuery}"</p>
        </div>
      )}
    </div>
  );
}
