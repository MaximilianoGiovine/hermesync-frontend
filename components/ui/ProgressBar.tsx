'use client';

interface ProgressBarProps {
  value: number;
  color?: string;
  height?: 'xs' | 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

const HEIGHT_CLASSES = {
  xs: 'h-1',
  sm: 'h-1.5',
  md: 'h-2',
};

export default function ProgressBar({
  value,
  color = '#534AB7',
  height = 'sm',
  showLabel = false,
  className = '',
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`flex-1 bg-gray-100 rounded-full overflow-hidden ${HEIGHT_CLASSES[height]}`}>
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      {showLabel && (
        <span className="text-[11px] text-gray-400 tabular-nums w-8 text-right">{pct}%</span>
      )}
    </div>
  );
}
