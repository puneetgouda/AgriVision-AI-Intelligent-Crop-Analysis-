import type { LucideIcon } from 'lucide-react';

type StatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: string; positive: boolean };
  color?: 'brand' | 'sky' | 'amber' | 'red' | 'earth';
};

const colorMap = {
  brand: { bg: 'bg-gradient-to-br from-brand-50 to-brand-100', text: 'text-brand-600', ring: 'ring-brand-100' },
  sky: { bg: 'bg-gradient-to-br from-sky-50 to-sky-100', text: 'text-sky-600', ring: 'ring-sky-100' },
  amber: { bg: 'bg-gradient-to-br from-amber-50 to-amber-100', text: 'text-amber-600', ring: 'ring-amber-100' },
  red: { bg: 'bg-gradient-to-br from-red-50 to-rose-100', text: 'text-red-600', ring: 'ring-red-100' },
  earth: { bg: 'bg-gradient-to-br from-earth-50 to-earth-100', text: 'text-earth-600', ring: 'ring-earth-100' },
};

export function StatCard({ label, value, icon: Icon, trend, color = 'brand' }: StatCardProps) {
  const c = colorMap[color];
  return (
    <div className={`card card-hover p-5 card-glow-${color}`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-11 h-11 rounded-xl ${c.bg} ${c.text} flex items-center justify-center ring-4 ${c.ring}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full ${
              trend.positive ? 'bg-brand-50 text-brand-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {trend.positive ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>
      <p className="text-2xl font-display font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}

type ProgressBarProps = {
  value: number;
  max?: number;
  color?: string;
  label?: string;
};

export function ProgressBar({ value, max = 100, color = 'bg-brand-500', label }: ProgressBarProps) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div>
      {label && (
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-gray-600 font-medium">{label}</span>
          <span className="text-gray-900 font-semibold">{Math.round(pct)}%</span>
        </div>
      )}
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

type BadgeProps = {
  variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  children: React.ReactNode;
};

export function Badge({ variant, children }: BadgeProps) {
  const variants = {
    success: 'bg-brand-50 text-brand-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-700',
    info: 'bg-sky-50 text-sky-700',
    neutral: 'bg-gray-100 text-gray-600',
  };
  return <span className={`badge ${variants[variant]}`}>{children}</span>;
}

type SectionTitleProps = {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
};

export function SectionTitle({ title, subtitle, action }: SectionTitleProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h3 className="font-display font-semibold text-base text-gray-900">{title}</h3>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
