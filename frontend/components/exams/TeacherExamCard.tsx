import Link from 'next/link';
import { CalendarClock, CheckCircle2, Pencil, FileText, BarChart, Settings } from 'lucide-react';
import type { Exam } from '@/types';
import DeleteExamButton from '@/components/exams/DeleteExamButton';

function fmt(dt?: string) {
  if (!dt) return null;
  const d = new Date(dt);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function TeacherExamCard({ exam }: { exam: Exam & { course?: any; questionCount?: number } }) {
  const schedule =
    fmt(exam.availableFrom) || fmt(exam.availableUntil)
      ? `${fmt(exam.availableFrom) ?? '—'} to ${fmt(exam.availableUntil) ?? '—'}`
      : null;

  const manageHref = exam.course?._id
    ? `/teacher/courses/${exam.course._id}/exams/${exam._id}`
    : `/teacher/exams/${exam._id}`;

  return (
    <div className="bg-[hsl(var(--card))] rounded-[2.5rem] overflow-hidden border border-[hsl(var(--border))] shadow-premium hover:shadow-2xl hover:border-primary-500/30 transition-all duration-300 group flex flex-col">
      <div className="p-8 pb-0">
        <div className="flex items-start justify-between gap-4">
          <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center text-white shadow-glow group-hover:rotate-6 transition-transform">
            <FileText className="w-7 h-7" />
          </div>
          <div className="flex flex-col items-end gap-1.5">
            {exam.isPublished ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-black uppercase tracking-widest border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" /> Live Protocol
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1.5 rounded-xl bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] text-[9px] font-black uppercase tracking-widest border border-[hsl(var(--border))]">
                Draft Node
              </span>
            )}
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <h3 className="text-xl font-black text-[hsl(var(--foreground))] tracking-tight line-clamp-2 font-display">{exam.title}</h3>
          <p className="text-sm text-[hsl(var(--muted-foreground))] font-bold line-clamp-2 opacity-80 leading-relaxed">{exam.description || "No tactical description provided."}</p>
        </div>

        <div className="mt-8 space-y-4 pt-6 border-t border-[hsl(var(--border))]">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="px-3 py-1 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] text-[10px] font-black rounded-lg border border-[hsl(var(--border))] uppercase tracking-widest">
              {exam.level || 'Standard'}
            </span>
            {exam.course?.title ? (
               <span className="px-3 py-1 bg-primary-500/5 text-primary-500 text-[10px] font-black rounded-lg border border-primary-500/10 uppercase tracking-widest truncate max-w-[120px]">
                  {exam.course.title}
               </span>
            ) : null}
          </div>
          
          {schedule ? (
            <div className="flex items-center gap-3 bg-[hsl(var(--muted))]/50 p-3 rounded-2xl border border-[hsl(var(--border))]">
              <CalendarClock className="w-4 h-4 text-primary-500" />
              <span className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">{schedule}</span>
            </div>
          ) : (
               <div className="flex items-center gap-3 bg-[hsl(var(--muted))]/30 p-3 rounded-2xl border border-[hsl(var(--border))]">
                  <BarChart className="w-4 h-4 text-emerald-500" />
                  <span className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Ongoing Access Mode</span>
               </div>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-col flex-1 justify-end">
        <div className="flex gap-3 px-8 pb-6">
          <Link href={manageHref} className="btn-primary flex-1 !py-4 text-[10px] flex items-center justify-center gap-2 shadow-glow">
            <Settings className="w-4 h-4" /> Manage Protocol
          </Link>
          <Link href={`/teacher/exams/${exam._id}/results`} className="w-14 h-14 bg-[hsl(var(--muted))] hover:bg-emerald-500/10 text-[hsl(var(--muted-foreground))] hover:text-emerald-600 border border-[hsl(var(--border))] flex items-center justify-center rounded-[1rem] transition-all active:scale-90">
               <BarChart className="w-5 h-5" />
          </Link>
        </div>
        
        <div className="border-t border-rose-500/10 bg-rose-500/5">
          <DeleteExamButton examId={exam._id} examTitle={exam.title} />
        </div>
      </div>
    </div>
  );
}
