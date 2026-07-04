// Calendar Page - Visual calendar with activity tracking

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { GlassCard, GlassCardContent } from '../../ui/components/layout/GlassCard';
import { GlassButton } from '../../ui/components/forms/GlassButton';
import { XPBadge } from '../../ui/components/display/StatBadge';
import { useStorage } from '../../core/context/StorageContext';
import type { TrainingSession, JournalEntry } from '../../core/types/entities';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isToday } from 'date-fns';

export function CalendarPage() {
  const { storage } = useStorage();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!storage) return;
    const loadData = async () => {
      try {
        const _monthStart = startOfMonth(currentMonth);
        _monthStart.setDate(_monthStart.getDate() - 7);

        const [sessionsData, journalsData] = await Promise.all([
          storage.getRecentSessions(60, 200),
          storage.getJournalEntries({ limit: 60 }),
        ]);
        setSessions(sessionsData);
        setJournals(journalsData);
      } catch (error) {
        console.error('Failed to load calendar:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [storage, currentMonth]);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startDay = monthStart.getDay();
  const paddedDays = Array(startDay).fill(null).concat(days);

  const xpByDay: Record<string, number> = {};
  sessions.forEach(s => {
    const day = format(new Date(s.completedAt), 'yyyy-MM-dd');
    xpByDay[day] = (xpByDay[day] || 0) + s.xpAwarded;
  });

  const sessionsByDay: Record<string, TrainingSession[]> = {};
  sessions.forEach(s => {
    const day = format(new Date(s.completedAt), 'yyyy-MM-dd');
    if (!sessionsByDay[day]) sessionsByDay[day] = [];
    sessionsByDay[day].push(s);
  });

  const journalsByDay: Record<string, JournalEntry[]> = {};
  journals.forEach(j => {
    const day = format(new Date(j.createdAt), 'yyyy-MM-dd');
    if (!journalsByDay[day]) journalsByDay[day] = [];
    journalsByDay[day].push(j);
  });

  if (loading) {
    return <div className="flex items-center justify-center min-h-[50vh]">Loading...</div>;
  }

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-text-primary">Calendar</h1>
        <div className="flex items-center gap-2">
          <GlassButton variant="ghost" size="sm" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <ChevronLeft size={18} />
          </GlassButton>
          <span className="text-lg font-semibold text-text-primary px-3">
            {format(currentMonth, 'MMMM yyyy')}
          </span>
          <GlassButton variant="ghost" size="sm" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <ChevronRight size={18} />
          </GlassButton>
        </div>
      </div>

      <GlassCard>
        <GlassCardContent className="p-6">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekDays.map(day => (
              <div key={day} className="text-center text-xs text-text-muted font-medium py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {paddedDays.map((day, index) => {
              if (!day) return <div key={`empty-${index}`} className="aspect-square" />;

              const dateStr = format(day, 'yyyy-MM-dd');
              const dayXp = xpByDay[dateStr] || 0;
              const daySessions = sessionsByDay[dateStr] || [];
              const dayJournals = journalsByDay[dateStr] || [];

              return (
                <motion.button
                  key={dateStr}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`aspect-square rounded-lg p-1 flex flex-col items-center justify-start transition-all ${
                    isToday(day)
                      ? 'bg-accent-cyan/20 border border-accent-cyan/50'
                      : daySessions.length > 0
                        ? 'bg-surface-hover'
                        : 'hover:bg-surface-hover/50'
                  }`}
                >
                  <span className={`text-sm font-medium ${isToday(day) ? 'text-accent-cyan' : 'text-text-secondary'}`}>
                    {format(day, 'd')}
                  </span>
                  {dayXp > 0 && (
                    <span className="text-2xs text-accent-cyan">{dayXp}</span>
                  )}
                  {dayJournals.length > 0 && (
                    <div className="w-1.5 h-1.5 rounded-full bg-accent-purple mt-0.5" />
                  )}
                </motion.button>
              );
            })}
          </div>
        </GlassCardContent>
      </GlassCard>

      <GlassCard>
        <GlassCardContent className="p-6">
          <h3 className="text-lg font-semibold text-text-primary mb-4">This Month</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-surface-hover">
              <p className="text-sm text-text-muted">Total Sessions</p>
              <p className="text-2xl font-bold text-text-primary mt-1">
                {sessions.filter(s => {
                  const date = new Date(s.completedAt);
                  return date >= monthStart && date <= monthEnd;
                }).length}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-surface-hover">
              <p className="text-sm text-text-muted">XP Earned</p>
              <XPBadge xp={Object.entries(xpByDay)
                .filter(([day]) => {
                  const date = new Date(day);
                  return date >= monthStart && date <= monthEnd;
                })
                .reduce((sum, [, xp]) => sum + xp, 0)} size="lg" />
            </div>
            <div className="p-4 rounded-xl bg-surface-hover">
              <p className="text-sm text-text-muted">Active Days</p>
              <p className="text-2xl font-bold text-text-primary mt-1">
                {new Set(sessions.filter(s => {
                  const date = new Date(s.completedAt);
                  return date >= monthStart && date <= monthEnd;
                }).map(s => format(new Date(s.completedAt), 'yyyy-MM-dd'))).size}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-surface-hover">
              <p className="text-sm text-text-muted">Journal Entries</p>
              <p className="text-2xl font-bold text-text-primary mt-1">
                {journals.filter(j => {
                  const date = new Date(j.createdAt);
                  return date >= monthStart && date <= monthEnd;
                }).length}
              </p>
            </div>
          </div>
        </GlassCardContent>
      </GlassCard>
    </div>
  );
}
