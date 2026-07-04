// App Shell Component - Main layout wrapper with navigation

import { ReactNode, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Home,
  BookOpen,
  Dumbbell,
  Target,
  Award,
  Calendar,
  FileText,
  Settings,
  Zap,
  Focus,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '../../../core/utils/helpers';
import { GlassIconButton } from '../forms/GlassButton';
import { useLocation, useNavigate } from 'react-router-dom';

interface AppShellProps {
  children: ReactNode;
}

const navItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/domains', icon: Target, label: 'Domains' },
  { path: '/training', icon: Zap, label: 'Training' },
  { path: '/achievements', icon: Award, label: 'Achievements' },
  { path: '/boss', icon: Dumbbell, label: 'Boss Battles' },
  { path: '/journal', icon: FileText, label: 'Journal' },
  { path: '/calendar', icon: Calendar, label: 'Calendar' },
  { path: '/library', icon: BookOpen, label: 'Library' },
];

export function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  if (focusMode) {
    return (
      <div className="min-h-screen bg-background-primary">
        <div className="fixed top-4 right-4 z-50">
          <GlassIconButton
            variant="ghost"
            size="md"
            label="Exit Focus Mode"
            onClick={() => setFocusMode(false)}
          >
            <X size={20} />
          </GlassIconButton>
        </div>
        <div className="max-w-2xl mx-auto p-8 pt-20">{children}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-primary">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-background-glass backdrop-blur-md border-b border-surface-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <GlassIconButton
              variant="ghost"
              size="sm"
              label="Toggle menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={20} />
            </GlassIconButton>
            <span className="text-lg font-semibold text-gradient-cyan">LifeQuest</span>
          </div>
          <GlassIconButton
            variant="ghost"
            size="sm"
            label="Focus mode"
            onClick={() => setFocusMode(true)}
          >
            <Focus size={20} />
          </GlassIconButton>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-64 flex-col bg-background-glass backdrop-blur-md border-r border-surface-border z-30">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gradient-cyan">LifeQuest</h1>
          <p className="text-xs text-text-muted mt-1">Personal Growth OS</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <motion.button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl',
                  'text-left transition-all duration-200',
                  isActive
                    ? 'bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/30'
                    : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                )}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </motion.button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-surface-border">
          <motion.button
            onClick={() => navigate('/settings')}
            className={cn(
              'w-full flex items-center gap-3 px-4 py-3 rounded-xl',
              'text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors'
            )}
          >
            <Settings size={20} />
            <span className="font-medium">Settings</span>
          </motion.button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <motion.div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <motion.aside
        className={cn(
          'lg:hidden fixed left-0 top-0 bottom-0 w-64 bg-background-glass backdrop-blur-md border-r border-surface-border z-50',
          'flex flex-col'
        )}
        initial={{ x: '-100%' }}
        animate={{ x: sidebarOpen ? 0 : '-100%' }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gradient-cyan">LifeQuest</h1>
          <GlassIconButton variant="ghost" size="sm" label="Close" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </GlassIconButton>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 rounded-xl',
                  'text-left transition-colors',
                  isActive
                    ? 'bg-accent-cyan/20 text-accent-cyan'
                    : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                )}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </motion.aside>

      {/* Main Content */}
      <main className="lg:pl-64 pt-16 lg:pt-0">
        <div className="p-4 lg:p-8">{children}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-background-glass backdrop-blur-md border-t border-surface-border">
        <div className="flex items-center justify-around py-2 px-4">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  'flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors',
                  isActive ? 'text-accent-cyan' : 'text-text-muted'
                )}
              >
                <Icon size={20} />
                <span className="text-xs">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
