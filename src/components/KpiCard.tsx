import React, { useRef } from 'react';

interface KpiCardProps {
  label: string;
  value: string;
  sublabel?: string;
  tone?: 'default' | 'gain' | 'loss' | 'accent' | 'neutral';
  statusText?: string;
  featured?: boolean;
  compact?: boolean;
  children?: React.ReactNode;
  onClick?: () => void;
}

const VALUE_TONE: Record<NonNullable<KpiCardProps['tone']>, string> = {
  default: 'text-ink',
  gain: 'text-gain',
  loss: 'text-loss',
  accent: 'text-accent',
  neutral: 'text-ink',
};

const STATUS_TONE: Record<NonNullable<KpiCardProps['tone']>, string> = {
  default: 'text-ink-muted',
  gain: 'text-gain',
  loss: 'text-loss',
  accent: 'text-accent',
  neutral: 'text-neutral-series',
};

const CARD_TONE_CLASS: Record<NonNullable<KpiCardProps['tone']>, string> = {
  default: 'kpi-tone-default',
  gain: 'kpi-tone-gain',
  loss: 'kpi-tone-loss',
  accent: 'kpi-tone-accent',
  neutral: 'kpi-tone-neutral',
};

const TOP_GLOW_LINE: Record<NonNullable<KpiCardProps['tone']>, string> = {
  default: 'from-transparent via-line-strong/60 to-transparent',
  gain: 'from-transparent via-gain/75 to-transparent',
  loss: 'from-transparent via-loss/85 to-transparent',
  accent: 'from-transparent via-accent/80 to-transparent',
  neutral: 'from-transparent via-neutral-series/65 to-transparent',
};

const MAX_TILT_DEG = 4.2;

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  sublabel,
  tone = 'default',
  statusText,
  featured = false,
  compact = false,
  children,
  onClick,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * (MAX_TILT_DEG * 2);
    const rotateX = (0.5 - y) * (MAX_TILT_DEG * 2);

    el.style.setProperty('--spot-x', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--spot-y', `${(y * 100).toFixed(1)}%`);
    el.style.transform = `translateY(-4px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = '';
  };

  const sharedClass = `kpi-3d-card ${CARD_TONE_CLASS[tone]} w-full h-full text-left rounded-2xl ${
    featured ? 'p-6' : compact ? 'p-4' : 'p-5'
  } flex flex-col justify-between gap-2.5 ${onClick ? 'cursor-pointer' : ''}`;

  const inner = (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-5 right-5 h-[1.5px] bg-gradient-to-r ${TOP_GLOW_LINE[tone]}`}
      />

      <div className="flex items-start justify-between gap-2.5">
        <span
          className={`${
            featured ? 'text-[13px]' : 'text-[12px]'
          } font-medium text-ink-secondary leading-snug`}
        >
          {label}
        </span>
        {statusText && (
          <span
            className={`text-[11px] font-semibold tracking-wide whitespace-nowrap shrink-0 ${STATUS_TONE[tone]}`}
          >
            {statusText}
          </span>
        )}
      </div>

      <div
        className={`font-mono ${
          featured ? 'text-[34px] lg:text-[38px]' : compact ? 'text-[22px]' : 'text-[26px]'
        } font-semibold leading-none tracking-tight tabular-nums ${VALUE_TONE[tone]}`}
      >
        {value}
      </div>

      {children && <div className="mt-1">{children}</div>}

      {sublabel && (
        <div className="text-[12px] text-ink-muted leading-snug pt-2.5 border-t border-line/70">
          {sublabel}
        </div>
      )}
    </>
  );

  return (
    <div className="kpi-3d-shell h-full">
      {onClick ? (
        <button
          ref={(node) => {
            cardRef.current = node;
          }}
          type="button"
          onClick={onClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={sharedClass}
        >
          {inner}
        </button>
      ) : (
        <div
          ref={(node) => {
            cardRef.current = node;
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className={sharedClass}
        >
          {inner}
        </div>
      )}
    </div>
  );
};
