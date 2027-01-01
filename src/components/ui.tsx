import React from 'react';
import { motion } from 'framer-motion';

export const PageContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <div className={`mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10 ${className}`}>
    {children}
  </div>
);

export const PageHeader: React.FC<{
  badge?: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
}> = ({ badge, title, description, actions }) => (
  <div className="mb-8 flex flex-col gap-4 border-b border-horizon-border pb-6 sm:flex-row sm:items-end sm:justify-between">
    <div className="max-w-2xl">
      {badge && (
        <span className="mb-2 inline-flex items-center rounded-full border border-horizon-border bg-horizon-muted px-3 py-1 text-xs font-semibold text-horizon-primary">
          {badge}
        </span>
      )}
      <h1 className="font-display text-2xl font-bold tracking-tight text-horizon-text sm:text-3xl">
        {title}
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-horizon-subtext">{description}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </div>
);

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}> = ({ children, className = '', hoverable = false }) => (
  <div
    className={`rounded-2xl border border-horizon-border bg-horizon-surface p-6 shadow-card transition-all duration-200 ${
      hoverable ? 'hover:-translate-y-0.5 hover:border-horizon-primary/40 hover:shadow-card-hover' : ''
    } ${className}`}
  >
    {children}
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  tone?: 'primary' | 'accent' | 'neutral';
}> = ({ label, value, tone = 'neutral' }) => {
  const valueColor =
    tone === 'primary'
      ? 'text-horizon-primary'
      : tone === 'accent'
      ? 'text-horizon-emerald'
      : 'text-horizon-text';

  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-horizon-subtext">{label}</p>
      <p className={`mt-1.5 font-mono text-2xl font-bold ${valueColor}`}>{value}</p>
    </Card>
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'primary' | 'accent' | 'warning' | 'neutral';
}> = ({ children, variant = 'neutral' }) => {
  const styles = {
    primary: 'bg-horizon-primary/10 text-horizon-primary',
    accent: 'bg-horizon-emerald/15 text-horizon-emerald',
    warning: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    neutral: 'bg-horizon-muted text-horizon-subtext',
  }[variant];

  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}>
      {children}
    </span>
  );
};

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'outline';
  }
> = ({ children, variant = 'primary', className = '', ...props }) => {
  const styles = {
    primary: 'bg-horizon-primary text-white hover:bg-blue-700 shadow-sm',
    secondary: 'bg-horizon-emerald text-white hover:bg-emerald-600 shadow-sm',
    outline:
      'border border-horizon-border bg-horizon-surface text-horizon-text hover:border-horizon-primary hover:bg-horizon-muted',
  }[variant];

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${styles} ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
};

export const inputBaseClass =
  'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3.5 py-2.5 text-xs text-horizon-text placeholder:text-horizon-subtext/70 focus:border-horizon-primary focus:outline-none focus:ring-2 focus:ring-horizon-primary/20 transition-colors';
