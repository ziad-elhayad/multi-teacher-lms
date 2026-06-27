'use client';

import Link from 'next/link';
import { FileText, Play, Download, ChevronRight, Video, BookOpen, CheckCircle, PlayCircle } from 'lucide-react';

interface LessonCardProps {
  lesson: {
    _id: string;
    courseId?: string;
    course?: any;
    title: string;
    description?: string;
    videoUrl?: string;
    videoFile?: { filename: string };
    pdfFile?: { filename: string; originalName: string; size: number };
    createdAt?: string;
    level?: string;
  };
  mode?: 'student' | 'teacher';
}

export default function LessonCard({ lesson, mode = 'student' }: LessonCardProps) {
  // Extract course ID safely from 'course' property
  const cid = (typeof lesson.course === 'object' && lesson.course !== null)
    ? (lesson.course as any)._id
    : (lesson as any).courseId || lesson.course;

  const videoPath = mode === 'teacher'
    ? `/teacher/lessons/${lesson._id}/preview?courseId=${cid || ''}`
    : `/student/courses/${cid || 'general'}/lessons/${lesson._id}/video`;

  const pdfUrl = (lesson as any).pdfFile?.filename && cid
    ? `/api/v1/courses/${cid}/lessons/${lesson._id}/pdf`
    : (lesson as any).pdfUrl;

  return (
    <div className="bg-[hsl(var(--card))] rounded-3xl overflow-hidden border border-[hsl(var(--border))] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col h-full">
      {/* Thumbnail */}
      <div className="aspect-video relative overflow-hidden bg-[hsl(var(--muted))]">
        {lesson.videoUrl ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-[hsl(var(--card))]/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-500">
              <Play className="w-6 h-6 text-primary-600 fill-current" />
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Video className="w-12 h-12 text-[hsl(var(--muted-foreground))] opacity-20" />
          </div>
        )}
        <div className="absolute top-4 right-4">
          <span className="px-3 py-1.5 bg-black/60 backdrop-blur-md text-white text-[10px] font-black rounded-lg uppercase tracking-widest">
            {(lesson as any).duration || '00:00'}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-3 mb-4">
          <span className="px-3 py-1 bg-primary-500/10 text-primary-700 dark:text-primary-400 text-[10px] font-black rounded-md uppercase tracking-wide border border-primary-500/20">
            Lesson {(lesson as any).order || 0}
          </span>
          {(lesson as any).isCompleted && (
            <span className="flex items-center gap-1.5 text-emerald-600 font-extrabold text-[10px] uppercase tracking-widest bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20">
              <CheckCircle className="w-3.5 h-3.5" /> Completed
            </span>
          )}
        </div>

        <h3 className="text-[17px] font-bold text-[hsl(var(--foreground))] mb-3 line-clamp-2 leading-tight group-hover:text-primary-600 transition-colors">
          {lesson.title}
        </h3>
        
        <p className="text-sm text-[hsl(var(--muted-foreground))] line-clamp-2 mb-6 font-medium leading-relaxed">
          {lesson.description}
        </p>

        <div className="flex items-center gap-2 pt-6 border-t border-[hsl(var(--border))] mt-auto">
          {lesson.videoUrl ? (
            <Link
              href={videoPath}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-primary-600 hover:bg-black text-white text-[11px] font-bold uppercase tracking-widest rounded-2xl transition-all shadow-glow active:scale-95"
            >
              <PlayCircle className="w-4 h-4" /> Watch Lesson
            </Link>
          ) : (
            <button
              disabled
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] text-[11px] font-bold uppercase tracking-widest rounded-2xl cursor-not-allowed"
            >
              Available Soon
            </button>
          )}
          
          {pdfUrl && (
            <a
              href={`/pdf-viewer?url=${encodeURIComponent(pdfUrl)}&title=${encodeURIComponent((lesson as any).pdfFile?.originalName || 'Lesson PDF')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-12 h-12 flex items-center justify-center rounded-2xl bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:text-primary-600 hover:border-primary-500/20 border border-[hsl(var(--border))] transition-all"
            >
              <FileText className="w-5 h-5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
