import { Check, X } from 'lucide-react';

interface Plan {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: { text: string; included: boolean }[];
  cta: string;
  featured?: boolean;
}

export default function PricingPlan({ plan }: { plan: Plan }) {
  return (
    <div className={`p-6 rounded-xl bg-white flex flex-col ${
      plan.featured
        ? 'border-2 border-hs-purple-600 shadow-sm'
        : 'border border-[rgba(0,0,0,0.08)]'
    }`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">{plan.name}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-medium text-gray-900">{plan.price}</span>
            {plan.period && <span className="text-xs text-gray-400">{plan.period}</span>}
          </div>
        </div>
        {plan.featured && (
          <span className="text-[10px] font-medium bg-hs-purple-50 text-hs-purple-600 px-2 py-0.5 rounded-full">
            Más popular
          </span>
        )}
      </div>
      <p className="text-xs text-gray-500 mb-5">{plan.description}</p>
      <div className="h-px bg-gray-100 mb-5" />
      <ul className="flex flex-col gap-2 mb-6 flex-1">
        {plan.features.map(({ text, included }) => (
          <li key={text} className={`flex items-center gap-2 text-xs ${!included ? 'opacity-40' : ''}`}>
            {included
              ? <Check className="w-3.5 h-3.5 text-hs-purple-600 shrink-0" />
              : <X className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            }
            {text}
          </li>
        ))}
      </ul>
      <button className={`w-full py-2.5 text-sm rounded-lg transition-colors font-medium ${
        plan.featured
          ? 'bg-hs-purple-600 text-white hover:bg-hs-purple-800'
          : 'border border-[rgba(0,0,0,0.12)] text-gray-700 hover:bg-gray-50'
      }`}>
        {plan.cta}
      </button>
    </div>
  );
}
