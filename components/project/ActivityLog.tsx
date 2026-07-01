'use client';

import { Upload, MessageSquare, CheckCircle, Link2, Mail } from 'lucide-react';

export interface ActivityEvent {
  id: string;
  type: 'upload' | 'message' | 'complete' | 'link' | 'email';
  text: string;
  timestamp: string;
}

const ICON_MAP = {
  upload:   { icon: Upload,        bg: 'bg-hs-teal-50',   color: 'text-hs-teal-600'   },
  message:  { icon: MessageSquare, bg: 'bg-hs-purple-50', color: 'text-hs-purple-600' },
  complete: { icon: CheckCircle,   bg: 'bg-hs-green-50',  color: 'text-hs-green-600'  },
  link:     { icon: Link2,         bg: 'bg-gray-100',     color: 'text-gray-500'       },
  email:    { icon: Mail,          bg: 'bg-hs-amber-50',  color: 'text-hs-amber-600'  },
};

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'hoy';
  if (days === 1) return 'ayer';
  return `hace ${days} días`;
}

interface ActivityLogProps {
  events: ActivityEvent[];
}

export default function ActivityLog({ events }: ActivityLogProps) {
  return (
    <div className="flex flex-col gap-3">
      {events.map(({ id, type, text, timestamp }) => {
        const { icon: Icon, bg, color } = ICON_MAP[type];
        return (
          <div key={id} className="flex items-start gap-3">
            <div className={`w-7 h-7 rounded-full ${bg} flex items-center justify-center shrink-0`}>
              <Icon className={`w-3.5 h-3.5 ${color}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-700">{text}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{relativeTime(timestamp)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
