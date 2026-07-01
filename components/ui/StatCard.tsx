'use client';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  subtextColor?: 'green' | 'amber' | 'gray' | 'red';
}

const SUBTEXT_COLORS = {
  green: 'text-hs-green-600',
  amber: 'text-hs-amber-600',
  gray:  'text-gray-400',
  red:   'text-red-500',
};

export default function StatCard({ label, value, subtext, subtextColor = 'gray' }: StatCardProps) {
  return (
    <div className="bg-gray-50 rounded-lg p-4 flex flex-col gap-1">
      <span className="text-[11px] text-gray-400 uppercase tracking-wide">{label}</span>
      <span className="text-2xl font-medium text-gray-900">{value}</span>
      {subtext && (
        <span className={`text-xs ${SUBTEXT_COLORS[subtextColor]}`}>{subtext}</span>
      )}
    </div>
  );
}
