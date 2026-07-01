'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import type { Comment } from '@/lib/mock-data';

interface CommentThreadProps {
  comments: Comment[];
  ownerName?: string;
  onSend?: (text: string) => Promise<Comment | null>;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('es-AR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function CommentThread({ comments: initial, ownerName = 'Maki', onSend }: CommentThreadProps) {
  const [comments, setComments] = useState<Comment[]>(initial);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    const draft = text.trim();
    setText('');
    try {
      if (onSend) {
        const saved = await onSend(draft);
        if (saved) setComments(prev => [...prev, saved]);
      } else {
        await new Promise((r) => setTimeout(r, 600));
        setComments(prev => [...prev, {
          id: `c-${Date.now()}`,
          authorName: ownerName,
          authorInitials: ownerName.slice(0, 2).toUpperCase(),
          authorRole: 'owner' as const,
          text: draft,
          timestamp: new Date().toISOString(),
        }]);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
        {comments.map((c) => (
          <div key={c.id} className={`flex gap-2.5 ${c.isAutomatic ? 'opacity-60' : ''}`}>
            <Avatar
              initials={c.authorInitials}
              size="sm"
              colorIndex={c.authorRole === 'owner' ? 0 : 1}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-0.5">
                <span className="text-xs font-medium text-gray-800">{c.authorName}</span>
                {c.isAutomatic && (
                  <span className="text-[9px] bg-hs-amber-50 text-hs-amber-600 px-1.5 py-0.5 rounded-full">
                    Recordatorio automático
                  </span>
                )}
                <span className="text-[10px] text-gray-400 ml-auto">{formatTime(c.timestamp)}</span>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">{c.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 mt-1 border border-[rgba(0,0,0,0.1)] rounded-lg px-3 py-2 focus-within:border-hs-purple-400 transition-colors">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
          placeholder="Escribe un mensaje..."
          className="flex-1 text-sm outline-none placeholder:text-gray-400 bg-transparent"
        />
        <button
          onClick={send}
          disabled={!text.trim() || sending}
          className="p-1.5 rounded-md bg-hs-purple-600 text-white hover:bg-hs-purple-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
