import React from 'react';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  note?: string;
  eyebrow?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  note,
  eyebrow,
  action,
  children,
  className = '',
}) => {
  return (
    <section
      className={`editorial-card editorial-card-hover rounded-2xl p-5 lg:p-6 flex flex-col relative overflow-hidden ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4 border-b border-line/70">
        <div className="min-w-0">
          {eyebrow && (
            <div className="text-[11px] font-semibold text-accent tracking-wide mb-1">
              {eyebrow}
            </div>
          )}
          <h3 className="font-display text-[17.5px] font-semibold text-ink leading-snug tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-[12.5px] text-ink-muted mt-1 leading-snug">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      <div className="flex-1 min-h-[250px] w-full">{children}</div>

      {note && (
        <p className="mt-4 pt-3.5 border-t border-line/75 text-[12px] text-ink-secondary leading-relaxed">
          {note}
        </p>
      )}
    </section>
  );
};
