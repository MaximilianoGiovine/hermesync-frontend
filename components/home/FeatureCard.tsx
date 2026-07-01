import type { LucideIcon } from 'lucide-react';

interface FeatureCardProps {
  icon: LucideIcon;
  name: string;
  description: string;
}

export default function FeatureCard({ icon: Icon, name, description }: FeatureCardProps) {
  return (
    <div className="p-5 rounded-lg border border-[rgba(0,0,0,0.08)] hover:bg-gray-50 transition-colors">
      <div className="w-9 h-9 rounded-lg bg-hs-purple-50 flex items-center justify-center mb-4">
        <Icon className="w-4.5 h-4.5 text-hs-purple-600" size={18} />
      </div>
      <h3 className="text-sm font-medium text-gray-900 mb-1.5">{name}</h3>
      <p className="text-xs text-gray-500 leading-relaxed">{description}</p>
    </div>
  );
}
