// Glass Card Component - Premium glassmorphism card

import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';
import { cn } from '../../../core/utils/helpers';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  glow?: 'cyan' | 'emerald' | 'gold' | 'purple' | 'none';
  hover?: boolean;
}

const glowStyles = {
  cyan: 'hover:shadow-glow hover:border-accent-cyan/20',
  emerald: 'hover:shadow-glow-emerald hover:border-accent-emerald/20',
  gold: 'hover:shadow-glow-gold hover:border-accent-gold/20',
  purple: 'hover:shadow-glow-purple hover:border-accent-purple/20',
  none: '',
};

export function GlassCard({
  children,
  glow = 'none',
  hover = false,
  className,
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        'bg-background-glass backdrop-blur-md border border-surface-border rounded-2xl shadow-glass',
        'transition-all duration-300',
        hover && 'hover:-translate-y-0.5 hover:shadow-glass-lg',
        glowStyles[glow],
        className
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface GlassCardHeaderProps {
  children: ReactNode;
  className?: string;
}

export function GlassCardHeader({ children, className }: GlassCardHeaderProps) {
  return (
    <div className={cn('px-6 py-4 border-b border-surface-border', className)}>
      {children}
    </div>
  );
}

export function GlassCardContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('p-6', className)}>{children}</div>;
}

export function GlassCardFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('px-6 py-4 border-t border-surface-border', className)}>
      {children}
    </div>
  );
}
