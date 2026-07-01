'use client';

import Link from 'next/link';
import { MessageSquare, Paperclip, Calendar } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import Avatar from '@/components/ui/Avatar';
import type { Project } from '@/lib/mock-data';

interface ProjectCardProps {
  project: Project;
}

const PROGRESS_COLORS: Record<Project['status'], string> = {
  active: '#534AB7',
  review: '#854F0B',
  done:   '#3B6D11',
  paused: '#9CA3AF',
};

export default function ProjectCard({ project }: ProjectCardProps) {
  const totalFiles = project.steps.reduce((a, s) => a + s.files.length, 0);
  const totalComments = project.steps.reduce((a, s) => a + s.comments.length, 0);

  return (
    <Link href={`/proyectos/${project.id}`}>
      <div className="p-4 rounded-lg border border-[rgba(0,0,0,0.08)] hover:bg-gray-50 transition-colors cursor-pointer">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: project.color }} />
              <h3 className="text-sm font-medium text-gray-900 truncate">{project.name}</h3>
            </div>
            <div className="flex items-center gap-1.5 pl-3.5">
              <Avatar initials={project.client.initials} size="sm" colorIndex={0} />
              <span className="text-xs text-gray-400">{project.client.name}</span>
            </div>
          </div>
          <Badge variant={project.status} />
        </div>

        <div className="mb-3">
          <ProgressBar value={project.progress} color={PROGRESS_COLORS[project.status]} height="xs" showLabel />
        </div>

        <div className="flex items-center gap-4 text-[11px] text-gray-400">
          <span className="flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {project.dueDate}
          </span>
          <span className="flex items-center gap-1">
            <Paperclip className="w-3 h-3" />
            {totalFiles} archivos
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare className="w-3 h-3" />
            {totalComments} mensajes
          </span>
        </div>
      </div>
    </Link>
  );
}
