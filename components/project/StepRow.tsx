'use client';

import { useState } from 'react';
import { ChevronDown, Check, Clock, AlertCircle } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import type { Step, StepStatus } from '@/lib/mock-data';

function StepIcon({ number, status }: { number: number; status: StepStatus }) {
  if (status === 'done') {
    return (
      <div className="w-7 h-7 rounded-full bg-hs-green-50 flex items-center justify-center shrink-0">
        <Check className="w-3.5 h-3.5 text-hs-green-600" />
      </div>
    );
  }
  if (status === 'review') {
    return (
      <div className="w-7 h-7 rounded-full bg-hs-amber-50 flex items-center justify-center shrink-0">
        <span className="text-xs font-medium text-hs-amber-600">{number}</span>
      </div>
    );
  }
  if (status === 'active') {
    return (
      <div className="w-7 h-7 rounded-full bg-hs-purple-50 flex items-center justify-center shrink-0">
        <span className="text-xs font-medium text-hs-purple-600">{number}</span>
      </div>
    );
  }
  return (
    <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
      <span className="text-xs text-gray-400">{number}</span>
    </div>
  );
}

interface StepRowProps {
  step: Step;
  isOpen: boolean;
  onToggle: () => void;
  projectId: string;
}

export default function StepRow({ step, isOpen, onToggle, projectId }: StepRowProps) {
  return (
    <div className="border border-[rgba(0,0,0,0.08)] rounded-lg overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
      >
        <StepIcon number={step.number} status={step.status} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">{step.name}</p>
          {step.completedAt && (
            <p className="text-[11px] text-gray-400 mt-0.5">Completado el {step.completedAt}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={step.status} />
          <ChevronDown
            className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {isOpen && (
        <div className="px-4 pb-4 border-t border-[rgba(0,0,0,0.06)] pt-3">
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">{step.description}</p>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-[11px] text-gray-400">
              <Clock className="w-3 h-3" />
              Vence {step.dueDate}
            </span>
            <span className="text-gray-200">·</span>
            <span className="text-[11px] text-gray-400">{step.files.length} archivos</span>
            <span className="text-gray-200">·</span>
            <span className="text-[11px] text-gray-400">{step.comments.length} comentarios</span>
          </div>
          <div className="flex gap-2 mt-3">
            <a
              href={`/proyectos/${projectId}/pasos/${step.id}`}
              className="px-3 py-1.5 text-xs border border-[rgba(0,0,0,0.12)] rounded-md hover:bg-gray-50 transition-colors text-gray-700"
            >
              Ver detalle
            </a>
            {step.status !== 'done' && (
              <button className="px-3 py-1.5 text-xs bg-hs-purple-600 text-white rounded-md hover:bg-hs-purple-800 transition-colors">
                {step.status === 'review' ? 'Aprobar paso' : 'Marcar en revisión'}
              </button>
            )}
            {step.status === 'review' && (
              <button className="px-3 py-1.5 text-xs border border-hs-green-600 text-hs-green-600 rounded-md hover:bg-hs-green-50 transition-colors">
                Marcar completado
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
