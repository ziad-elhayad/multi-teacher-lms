'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CalendarClock, Clock, AlertTriangle, ShieldCheck,
  Play, ArrowLeft, Loader2, BookOpen, Award, Hash,
  CheckCircle2, Eye,
} from 'lucide-react';
import { examApi } from '@/lib/api/exams.api';

interface Props {
  exam: any;
  completedResult: any | null;
  attemptCount: number;
}

function fmtDate(dt?: string | null) {
  if (!dt) return 'Open (no limit)';
  const d = new Date(dt);
  if (isNaN(d.getTime())) return 'Open (no limit)';
  return d.toLocaleString('en-GB', {
    weekday: 'short', day: '2-digit', month: 'short',
    year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function fmtDuration(min?: number | null) {
  if (!min) return 'Unlimited';
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)}h ${min % 60 ? `${min % 60}m` : ''}`.trim();
}

export default function ExamIntro({ exam, completedResult, attemptCount }: Props) {
  const router    = useRouter();
  const [starting, setStarting] = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  const now          = new Date();
  const fromDate     = exam.availableFrom  ? new Date(exam.availableFrom)  : null;
  const untilDate    = exam.availableUntil ? new Date(exam.availableUntil) : null;
  const notYetOpen   = fromDate  && now < fromDate;
  const alreadyClosed = untilDate && now > untilDate;
  const isAvailable  = !notYetOpen && !alreadyClosed;

  const maxAttempts  = exam.maxAttempts ?? 1;
  const hasMoreAttempts = maxAttempts === -1 || attemptCount < maxAttempts;
  const canStart     = isAvailable && hasMoreAttempts && !completedResult;

  const totalPoints  = exam.questions?.reduce((s: number, q: any) => s + (q.points || 1), 0) || 0;
  const mcqCount     = exam.questions?.filter((q: any) => q.type !== 'essay').length || 0;
  const essayCount   = exam.questions?.filter((q: any) => q.type === 'essay').length || 0;

  const handleStart = async () => {
    if (!canStart || starting) return;
    setStarting(true);
    setError(null);
    try {
      await examApi.startExam(exam._id);
      router.push(`/student/exams/${exam._id}/take`);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? err?.message ?? 'Could not start exam.');
      setStarting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 animate-fade-in-up">
      <button onClick={() => router.back()}
        className="mb-6 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-slate-700 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-[hsl(var(--card))] rounded-3xl border border-[hsl(var(--border))] shadow-xl overflow-hidden">
        {/* top bar */}
        <div className={`h-1.5 w-full ${completedResult ? 'bg-emerald-500' : 'bg-gradient-to-r from-primary-600 to-primary-400'}`} />

        {/* Title */}
        <div className="p-8 border-b border-[hsl(var(--border))]">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-3 py-1 bg-primary-100 text-primary-700 text-xs font-bold uppercase tracking-widest rounded-full">
              Exam
            </span>
            {exam.level && (
              <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">{exam.level}</span>
            )}
            {completedResult && (
              <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-bold rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Completed
              </span>
            )}
          </div>
          <h1 className="text-3xl font-black text-[hsl(var(--foreground))] leading-tight">{exam.title}</h1>
          {exam.description && (
            <p className="mt-2 text-sm text-slate-500 leading-relaxed">{exam.description}</p>
          )}
        </div>

        {/* Already completed banner */}
        {completedResult && (
          <div className="p-6 bg-emerald-50 border-b border-emerald-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex-1">
                <h3 className="font-black text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> You have already completed this exam
                </h3>
                <p className="text-sm text-emerald-600 mt-1">
                  Your score: <strong className="text-xl">{completedResult.score}%</strong>
                  {' '}— {completedResult.passed ? '✓ Passed' : '✗ Not Passed'}
                  {' '} · Submitted on{' '}
                  {new Date(completedResult.completedAt).toLocaleDateString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric'
                  })}
                </p>
              </div>
              <button
                onClick={() => router.push(`/student/results`)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 text-white text-sm font-black hover:bg-emerald-700 transition-colors">
                <Eye className="w-4 h-4" /> View Results
              </button>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="p-8 grid grid-cols-2 md:grid-cols-4 gap-6 border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]/20">
          <Stat icon={<Hash className="w-4 h-4 text-primary-500" />} label="Questions" value={String(exam.questions?.length || 0)}
            sub={mcqCount > 0 && essayCount > 0 ? `${mcqCount} MCQ + ${essayCount} Essay` : mcqCount > 0 ? 'Multiple choice' : 'Essay'} />
          <Stat icon={<Award className="w-4 h-4 text-amber-500" />} label="Total Marks" value={String(totalPoints)}
            sub={`Pass at ${exam.passingScore || 60}%`} />
          <Stat icon={<Clock className="w-4 h-4 text-rose-500" />} label="Duration" value={fmtDuration(exam.timeLimit)}
            sub={exam.timeLimit ? 'Timed' : 'No limit'} />
          <Stat icon={<BookOpen className="w-4 h-4 text-emerald-500" />} label="Attempts"
            value={maxAttempts === -1 ? '∞' : String(maxAttempts)}
            sub={`Used: ${attemptCount}`} />
        </div>

        {/* Time window */}
        <div className="p-8 border-b border-[hsl(var(--border))]">
          <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Exam Window</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <TimeBlock
              icon={<CalendarClock className="w-5 h-5 text-emerald-500" />}
              label="Opens" value={fmtDate(exam.availableFrom)} color="emerald" />
            <TimeBlock
              icon={<CalendarClock className="w-5 h-5 text-rose-500" />}
              label="Closes" value={fmtDate(exam.availableUntil)} color="rose" />
          </div>
          {notYetOpen && (
            <div className="flex items-center gap-2 text-amber-700 bg-amber-50 border border-amber-200 px-4 py-3 rounded-xl text-sm font-semibold">
              ⏳ Exam not open yet. Available from {fmtDate(exam.availableFrom)}.
            </div>
          )}
          {alreadyClosed && (
            <div className="flex items-center gap-2 text-slate-600 bg-slate-100 border border-slate-200 px-4 py-3 rounded-xl text-sm font-semibold">
              🔒 Exam window has closed.
            </div>
          )}
          {isAvailable && !completedResult && (
            <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl text-sm font-semibold">
              ✅ Exam is currently open. You can start now.
            </div>
          )}
        </div>

        {/* Rules */}
        {!completedResult && (
          <div className="p-8 border-b border-[hsl(var(--border))]">
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
                <h4 className="text-sm font-black text-rose-600 uppercase tracking-widest">Important Rules</h4>
              </div>
              <ul className="space-y-2 text-sm text-rose-700">
                <li className="flex gap-2"><ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  Exam must be done in <strong>fullscreen mode</strong> — exiting will auto-submit.</li>
                <li className="flex gap-2"><ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  Switching tabs or apps will <strong>auto-submit</strong> your exam immediately.</li>
                <li className="flex gap-2"><ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <strong>Copy, paste, right-click</strong> and keyboard shortcuts are disabled.</li>
                <li className="flex gap-2"><ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  Once started, you <strong>cannot pause or re-enter</strong> the exam.</li>
                {exam.timeLimit && (
                  <li className="flex gap-2"><ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                    Auto-submitted when the <strong>{exam.timeLimit}-minute timer</strong> reaches zero.</li>
                )}
              </ul>
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="p-8">
          {error && (
            <div className="mb-4 text-sm font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-4 py-3 rounded-xl">
              ⚠ {error}
            </div>
          )}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-400">
              {completedResult
                ? 'You have already completed this exam.'
                : 'Make sure you have a stable internet connection before starting.'
              }
            </p>
            {canStart ? (
              <button onClick={handleStart} disabled={starting}
                className="btn-primary !py-4 px-10 text-sm font-black uppercase tracking-widest shadow-lg gap-2 flex items-center disabled:opacity-60">
                {starting
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Starting…</>
                  : <><Play className="w-4 h-4 fill-white" /> Start Exam</>
                }
              </button>
            ) : completedResult ? (
              <button onClick={() => router.push('/student/results')}
                className="flex items-center gap-2 btn-secondary !py-4 px-10 text-sm font-black uppercase">
                <Eye className="w-4 h-4" /> View My Results
              </button>
            ) : (
              <div className="px-8 py-4 rounded-2xl bg-slate-100 text-slate-400 font-black uppercase tracking-widest text-sm border">
                {notYetOpen ? 'Not Open Yet' : alreadyClosed ? 'Closed' : 'Not Available'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub?: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 text-slate-500">
        {icon}
        <span className="text-xs font-black uppercase tracking-widest">{label}</span>
      </div>
      <p className="text-3xl font-black text-[hsl(var(--foreground))]">{value}</p>
      {sub && <p className="text-xs text-slate-400 font-medium">{sub}</p>}
    </div>
  );
}

function TimeBlock({ icon, label, value, color }: {
  icon: React.ReactNode; label: string; value: string; color: 'emerald' | 'rose';
}) {
  const cls = color === 'emerald' ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200';
  return (
    <div className={`flex items-center gap-4 p-4 rounded-2xl border ${cls}`}>
      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">{icon}</div>
      <div>
        <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-0.5">{label}</p>
        <p className="text-sm font-bold text-[hsl(var(--foreground))]">{value}</p>
      </div>
    </div>
  );
}
