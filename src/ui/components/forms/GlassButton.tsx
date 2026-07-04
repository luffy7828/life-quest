// Glass Button Component - Premium button with glassmorphism

import { motion, HTMLMotionProps } from 'framer-motion';
import { ReactNode } from 'react';
import { cn } from '../../../core/utils/helpers';

interface GlassButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  fullWidth?: boolean;
}

const variantStyles = {
  primary: 'bg-accent-cyan/20 border-accent-cyan/30 text-accent-cyan hover:bg-accent-cyan/30 hover:border-accent-cyan/50 hover:shadow-glow',
  secondary: 'bg-surface-hover border-surface-border text-text-secondary hover:bg-surface-active hover:text-text-primary',
  ghost: 'bg-transparent border-transparent text-text-secondary hover:bg-surface-hover hover:text-text-primary',
  danger: 'bg-accent-crimson/20 border-accent-crimson/30 text-accent-crimson hover:bg-accent-crimson/30',
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
};

export function GlassButton({
  children,
  variant = 'secondary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  fullWidth = false,
  className,
  disabled,
  ...props
}: GlassButtonProps) {
  return (
    <motion.button
      className={cn(
        'inline-flex items-center justify-center',
        'rounded-xl border backdrop-blur-sm',
        'font-medium transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-accent-cyan/50 focus:ring-offset-2 focus:ring-offset-background-primary',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none',
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && 'w-full',
        className
      )}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <motion.span
          className="w-4 h-4 border-2 border-current border-t-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
      )}
      {!loading && icon && iconPosition === 'left' && icon}
      {!loading && children}
      {!loading && icon && iconPosition === 'right' && icon}
    </motion.button>
  );
}

interface GlassIconButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  label: string;
}

const iconSizeStyles = {
  sm: 'p-1.5',
  md: 'p-2',
  lg: 'p-3',
};

export function GlassIconButton({
  children,
  variant = 'ghost',
  size = 'md',
  label,
  className,
  ...props
}: GlassIconButtonProps) {
  return (
    <motion.button
      className={cn(
        'inline-flex items-center justify-center rounded-xl border backdrop-blur-sm',
        'transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-accent-cyan/50',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variantStyles[variant],
        iconSizeStyles[size],
        className
      )}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      aria-label={label}
      {...props}
    >
      {children}
    </motion.button>
  );
}
