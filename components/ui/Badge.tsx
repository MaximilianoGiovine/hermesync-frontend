'use client';

type BadgeVariant = 'done' | 'review' | 'active' | 'pending' | 'paused';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  done:    'bg-hs-green-50 text-hs-green-600',
  review:  'bg-hs-amber-50 text-hs-amber-600',
  active:  'bg-hs-purple-50 text-hs-purple-800',
  pending: 'bg-gray-100 text-gray-500',
  paused:  'bg-gray-100 text-gray-400',
};

const VARIANT_LABELS: Record<BadgeVariant, string> = {
  done:    'Completado',
  review:  'En revisión',
  active:  'En progreso',
  pending: 'Pendiente',
  paused:  'Pausado',
};

interface BadgeProps {
  variant: BadgeVariant;
  label?: string;
  className?: string;
}

export default function Badge({ variant, label, className = '' }: BadgeProps) {
  return (
    <span
      className={`text-[10px] font-medium px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {label ?? VARIANT_LABELS[variant]}
    </span>
  );
}
