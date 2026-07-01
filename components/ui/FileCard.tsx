'use client';

import { FileText, File, Image, PenTool, Download, Trash2 } from 'lucide-react';
import type { FileItem } from '@/lib/mock-data';

const TYPE_ICON: Record<FileItem['type'], React.ReactNode> = {
  pdf:   <FileText className="w-5 h-5 text-red-500" />,
  doc:   <FileText className="w-5 h-5 text-blue-500" />,
  img:   <Image className="w-5 h-5 text-green-500" />,
  fig:   <PenTool className="w-5 h-5 text-hs-purple-600" />,
  other: <File className="w-5 h-5 text-gray-400" />,
};

interface FileCardProps {
  file: FileItem;
  showDelete?: boolean;
  onDelete?: (id: string) => void;
}

export default function FileCard({ file, showDelete = false, onDelete }: FileCardProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-[rgba(0,0,0,0.08)] hover:bg-gray-50 transition-colors group">
      <div className="w-9 h-9 rounded-md bg-gray-50 flex items-center justify-center shrink-0 border border-[rgba(0,0,0,0.06)]">
        {TYPE_ICON[file.type]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-800 truncate font-medium">{file.name}</p>
        <p className="text-[11px] text-gray-400">{file.size} · {file.uploadedAt}</p>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
          <Download className="w-3.5 h-3.5" />
        </button>
        {showDelete && onDelete && (
          <button
            onClick={() => onDelete(file.id)}
            className="p-1.5 rounded-md hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
