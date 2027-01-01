import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';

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
        <span className="mb-2.5 inline-flex items-center rounded-full border border-horizon-border bg-horizon-muted px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-horizon-navy-mid dark:text-blue-400">
          {badge}
        </span>
      )}
      <h1 className="font-display text-2xl font-bold tracking-tight text-horizon-heading sm:text-3xl">
        {title}
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-horizon-body">{description}</p>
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
      hoverable
        ? 'hover:-translate-y-0.5 hover:border-horizon-primary/40 hover:shadow-card-hover'
        : ''
    } ${className}`}
  >
    {children}
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  tone?: 'primary' | 'accent' | 'neutral';
  hint?: string;
}> = ({ label, value, tone = 'neutral', hint }) => {
  const valueColor =
    tone === 'primary'
      ? 'text-horizon-primary'
      : tone === 'accent'
      ? 'text-horizon-emerald'
      : 'text-horizon-heading';

  return (
    <Card className="p-5">
      <p className="text-xs font-medium text-horizon-subtext">{label}</p>
      <p className={`mt-1.5 font-mono text-2xl font-bold ${valueColor}`}>{value}</p>
      {hint && <p className="mt-1 text-[11px] text-horizon-subtext">{hint}</p>}
    </Card>
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'primary' | 'accent' | 'warning' | 'neutral' | 'navy';
}> = ({ children, variant = 'neutral' }) => {
  const styles = {
    primary: 'bg-horizon-primary/10 text-horizon-primary',
    accent: 'bg-horizon-emerald/12 text-emerald-700 dark:text-emerald-400',
    warning: 'bg-amber-500/12 text-amber-700 dark:text-amber-400',
    navy: 'bg-[#173B70]/10 text-[#173B70] dark:bg-blue-500/15 dark:text-blue-300',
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
    variant?: 'primary' | 'secondary' | 'outline' | 'navy';
  }
> = ({ children, variant = 'primary', className = '', ...props }) => {
  const styles = {
    primary: 'bg-horizon-primary text-white hover:bg-blue-700 shadow-sm',
    secondary: 'bg-horizon-emerald text-white hover:bg-emerald-600 shadow-sm',
    navy: 'bg-[#173B70] text-white hover:bg-[#112c54] shadow-sm',
    outline:
      'border border-horizon-border bg-horizon-surface text-horizon-heading hover:border-horizon-primary hover:bg-horizon-muted',
  }[variant];

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${styles} ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
};

export interface TabItem<T extends string> {
  id: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export function SectionTabs<T extends string>({
  tabs,
  active,
  onChange,
  layoutId = 'section-tab-indicator',
}: {
  tabs: TabItem<T>[];
  active: T;
  onChange: (id: T) => void;
  layoutId?: string;
}) {
  return (
    <div
      role="tablist"
      className="mb-6 flex flex-wrap gap-1.5 rounded-2xl border border-horizon-border bg-horizon-surface p-1.5 shadow-sm"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className="relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-horizon-primary shadow-sm"
              />
            )}
            <span
              className={`relative z-10 inline-flex items-center gap-1.5 ${
                isActive ? 'text-white' : 'text-horizon-subtext hover:text-horizon-heading'
              }`}
            >
              {Icon && <Icon className="h-3.5 w-3.5" />}
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <Card className="py-12 text-center">
    {icon && <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-horizon-muted text-horizon-subtext">{icon}</div>}
    <h3 className="font-display text-base font-bold text-horizon-heading">{title}</h3>
    <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-horizon-subtext">
      {description}
    </p>
    {action && <div className="mt-4">{action}</div>}
  </Card>
);

export const inputBaseClass =
  'w-full rounded-xl border border-horizon-border bg-horizon-bg px-3.5 py-2.5 text-xs text-horizon-text placeholder:text-horizon-subtext/70 focus:border-horizon-primary focus:outline-none focus:ring-2 focus:ring-horizon-primary/20 transition-colors';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info';
}

const ToastContext = createContext<{ showToast: (text: string, tone?: 'success' | 'info') => void }>({
  showToast: () => {},
});

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, tone: 'success' | 'info' = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="no-print fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2.5 rounded-xl border border-horizon-border bg-horizon-surface px-4 py-2.5 text-xs font-medium text-horizon-heading shadow-card-hover"
            >
              {t.tone === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-horizon-emerald" />
              ) : (
                <Info className="h-4 w-4 text-horizon-primary" />
              )}
              <span>{t.text}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                className="ml-1 text-horizon-subtext hover:text-horizon-heading"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
