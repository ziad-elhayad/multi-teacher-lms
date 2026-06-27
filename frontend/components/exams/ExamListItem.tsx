import Link from 'next/link';
import type { Exam } from '@/types';
import { FileText, Clock, AlertCircle, ArrowRight } from 'lucide-react';

interface Props {
  courseId: string;
  exam: Exam;
  attemptCount?: number;
  href?: string;
}

export default function ExamListItem({ courseId, exam, attemptCount = 0, href }: Props) {
  const maxAttempts = exam.maxAttempts ?? 1;
  const attemptsUsedUp = maxAttempts !== -1 && attemptCount >= maxAttempts;
  const now = new Date();
  const startsAt = exam.availableFrom ? new Date(exam.availableFrom) : null;
  const endsAt = exam.availableUntil ? new Date(exam.availableUntil) : null;

  const notStarted = !!(startsAt && !Number.isNaN(startsAt.getTime()) && now < startsAt);
  const ended = !!(endsAt && !Number.isNaN(endsAt.getTime()) && now > endsAt);
  const timeLocked = notStarted || ended;

  const disabled = attemptsUsedUp || timeLocked;

  const statusText =
    attemptsUsedUp ? 'Protocol Submitted' :
    ended ? 'Timeline Expired' :
    notStarted ? 'Encryption Locked' :
    'Enter Assessment';

  const helperText =
    ended ? 'Window ended' :
    notStarted ? `Scheduled: ${startsAt?.toLocaleDateString()}` :
    null;

  return (
    <Link
      href={href ?? `/student/courses/${courseId}/exams/${exam._id}`}
      aria-disabled={disabled}
      className={`bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-5 flex items-center gap-5 transition-all duration-300 group ${
        disabled ? 'opacity-40 pointer-events-none' : 'hover:border-primary-500/30 hover:shadow-lg'
      }`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${disabled ? 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]' : 'bg-primary-500/10 text-primary-500 group-hover:bg-primary-500 group-hover:text-white group-hover:scale-110 shadow-sm'}`}>
        <FileText className="w-6 h-6" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className="font-black text-[hsl(var(--foreground))] text-base truncate">{exam.title}</p>
          {attemptsUsedUp && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          )}
        </div>
        <div className="flex items-center gap-4 text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest flex-wrap">
          <span className="flex items-center gap-1.5"><div className="w-1 h-1 rounded-full bg-[hsl(var(--muted-foreground))]/30" /> Minimum: {exam.passingScore}%</span>
          {exam.timeLimit ? <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> {exam.timeLimit} Minutes</span> : null}
          {attemptCount > 0 ? <span className="text-emerald-600">Verification: {attemptCount}x Completed</span> : (
             <span>Allocations: {maxAttempts === -1 ? 'Unlimited' : maxAttempts}</span>
          )}
          {helperText ? <span className="flex items-center gap-1.5 text-amber-600"><AlertCircle className="w-3 h-3" /> {helperText}</span> : null}
        </div>
      </div>

      <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
         disabled 
           ? 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] font-bold' 
           : 'bg-primary-600 text-white shadow-glow group-hover:px-6'
      }`}>
        {statusText}
      </div>
    </Link>
  );
}
