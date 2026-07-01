'use client';

import { Lock } from 'lucide-react';

interface ClientTopbarProps {
  email: string;
}

export default function ClientTopbar({ email }: ClientTopbarProps) {
  return (
    <header className="bg-white border-b border-[rgba(0,0,0,0.08)] sticky top-0 z-10">
      <div className="max-w-4xl mx-auto px-6 h-12 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Lock className="w-3.5 h-3.5 text-hs-green-600" />
          <span>Acceso seguro via MagicLink</span>
          <span className="text-gray-300">·</span>
          <span className="text-gray-700">{email}</span>
        </div>
        <span className="text-[11px] text-gray-400">Solo lectura de tu proyecto</span>
      </div>
    </header>
  );
}
