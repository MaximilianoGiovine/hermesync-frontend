'use client';

import { useState } from 'react';
import { Check, Clock } from 'lucide-react';
import type { Step, StepStatus } from '@/lib/mock-data';

interface StepTimelineProps {
  steps: Step[];
}

function DotIcon({ status, number }: { status: StepStatus; number: number }) {
  if (status === 'done') {
    return (
      <div className="w-8 h-8 rounded-full bg-hs-green-50 border-2 border-hs-green-600 flex items-center justify-center shrink-0 z-10">
        <Check className="w-4 h-4 text-hs-green-600" />
      </div>
    );
  }
  if (status === 'active' || status === 'review') {
    return (
      <div className="w-8 h-8 rounded-full bg-hs-purple-600 flex items-center justify-center shrink-0 z-10">
        <span className="text-xs font-medium text-white">{number}</span>
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center shrink-0 z-10">
      <span className="text-xs text-gray-400">{number}</span>
    </div>
  );
}

export default function StepTimeline({ steps }: StepTimelineProps) {
  const [approvedSteps, setApprovedSteps] = useState<Set<string>>(new Set());

  const handleApprove = (stepId: string) => {
    setApprovedSteps(prev => new Set([...prev, stepId]));
  };

  return (
    <div className="relative flex flex-col">
      {/* Línea vertical */}
      <div className="absolute left-4 top-4 bottom-4 w-px bg-gray-100" />

      {steps.map((step) => {
        const isApproved = approvedSteps.has(step.id);
        const effectiveStatus: StepStatus = isApproved ? 'done' : step.status;
        const isPending = effectiveStatus === 'pending';

        return (
          <div key={step.id} className={`flex gap-4 pb-6 last:pb-0 ${isPending ? 'opacity-50' : ''}`}>
            <DotIcon status={effectiveStatus} number={step.number} />

            <div className="flex-1 min-w-0 pt-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className={`text-sm font-medium ${isPending ? 'text-gray-400' : 'text-gray-900'}`}>
                  {step.name}
                </h3>
                {(effectiveStatus === 'review') && !isApproved && (
                  <span className="text-[9px] font-medium bg-hs-amber-50 text-hs-amber-600 px-1.5 py-0.5 rounded-full">
                    Tu revisión pendiente
                  </span>
                )}
                {(effectiveStatus === 'done' || isApproved) && (
                  <span className="text-[9px] font-medium bg-hs-green-50 text-hs-green-600 px-1.5 py-0.5 rounded-full">
                    {isApproved && step.status === 'review' ? 'Aprobado' : 'Completado'}
                  </span>
                )}
              </div>

              {(effectiveStatus === 'review') && !isApproved && (
                <>
                  <p className="text-xs text-gray-500 mb-3 leading-relaxed">{step.description}</p>
                  {step.dueDate && (
                    <p className="text-[11px] text-hs-amber-600 flex items-center gap-1 mb-3">
                      <Clock className="w-3 h-3" />
                      Fecha límite: {step.dueDate}
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 text-xs bg-hs-purple-600 text-white rounded-md hover:bg-hs-purple-800 transition-colors">
                      Ver prototipo
                    </button>
                    <button
                      onClick={() => handleApprove(step.id)}
                      className="px-3 py-1.5 text-xs border border-hs-green-600 text-hs-green-600 rounded-md hover:bg-hs-green-50 transition-colors"
                    >
                      Aprobar etapa
                    </button>
                  </div>
                </>
              )}

              {effectiveStatus === 'active' && (
                <p className="text-xs text-gray-500">{step.description}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
