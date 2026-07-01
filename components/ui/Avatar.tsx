'use client';

const SIZE_CLASSES = {
  sm: 'w-6 h-6 text-[9px]',
  md: 'w-8 h-8 text-[11px]',
  lg: 'w-10 h-10 text-xs',
};

const COLOR_PRESETS = [
  'bg-hs-purple-100 text-hs-purple-800',
  'bg-hs-green-50 text-hs-green-600',
  'bg-hs-amber-50 text-hs-amber-600',
  'bg-hs-teal-50 text-hs-teal-600',
];

interface AvatarProps {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  colorIndex?: number;
  className?: string;
}

export default function Avatar({ initials, size = 'md', colorIndex = 0, className = '' }: AvatarProps) {
  const color = COLOR_PRESETS[colorIndex % COLOR_PRESETS.length];
  return (
    <div
      className={`rounded-full flex items-center justify-center font-medium shrink-0 ${SIZE_CLASSES[size]} ${color} ${className}`}
    >
      {initials}
    </div>
  );
}
