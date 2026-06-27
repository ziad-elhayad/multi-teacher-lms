'use client';

import {
  useState, useEffect, useCallback, useRef,
} from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Clock, CheckCircle, ChevronLeft, ChevronRight,
  Trophy, BarChart3, ShieldCheck, AlertTriangle, Loader2,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { examApi } from '@/lib/api/exams.api';
import { useExamProctoring } from '@/components/exam/useExamProctoring';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

interface Props { courseId: string; exam: any; }

// ─── Result Review Screen ─────────────────────────────────────────────────────
function ResultReview({ result, onBack }: { result: any; onBack: () => void }) {
  const questions: any[] = result.examQuestions ?? [];
  const userAnswers: any[] = result.answers ?? [];

  return (
    <div className="max-w-3xl mx-auto pb-20 animate-fade-in-up px-4">
      <div className="flex items-center justify-between py-6">
        <div>
          <h2 className="text-2xl font-black text-[hsl(var(--foreground))]">Exam Review</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Score: <strong>{result.score}%</strong>
            {result.correctAnswers !== undefined && ` · ${result.correctAnswers}/${result.totalQuestions} correct`}
          </p>
        </div>
        <button onClick={onBack} className="btn-secondary text-sm px-4 py-2">← Back</button>
      </div>

      <div className="space-y-4">
        {questions.map((q: any, i: number) => {
          const ua = userAnswers.find(
            (a: any) => String(a.questionId) === String(q._id)
          );
          const isEssay    = q.type === 'essay';
          const isCorrect  = ua?.isCorrect ?? false;
          const selIdx     = ua?.selectedOptionIndex;
          const correctIdx = q.correctOptionIndex;

          return (
            <div key={String(q._id ?? i)}
              className={`rounded-2xl border p-5 ${
                isEssay
                  ? 'border-amber-200 bg-amber-50/40'
                  : isCorrect
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : 'border-rose-200 bg-rose-50/30'
              }`}>

              {/* Question header */}
              <div className="flex items-start gap-3 mb-4">
                <span className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-white text-xs font-black
                  ${isEssay ? 'bg-amber-400' : isCorrect ? 'bg-emerald-500' : 'bg-rose-500'}`}>
                  {i + 1}
                </span>
                <div className="flex-1">
                  {q.questionImage && (
                    <div className="mb-3 rounded-xl overflow-hidden border max-w-sm">
                      <Image src={q.questionImage} alt="Q" width={500} height={250}
                        className="w-full object-contain max-h-48" unoptimized />
                    </div>
                  )}
                  <p className="font-semibold text-[hsl(var(--foreground))] leading-relaxed">
                    {q.questionText && q.questionText !== '-' ? q.questionText : ''}
                  </p>
                </div>
                {!isEssay && (
                  <span className={`shrink-0 text-xs font-black uppercase px-2.5 py-1 rounded-lg
                    ${isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {isCorrect ? '✓ Correct' : '✗ Wrong'}
                  </span>
                )}
                {isEssay && (
                  <span className="shrink-0 text-xs font-black uppercase px-2.5 py-1 rounded-lg bg-amber-100 text-amber-700">
                    ✍ Essay
                  </span>
                )}
              </div>

              {/* Answers */}
              <div className="ml-11 space-y-2">
                {isEssay ? (
                  <>
                    <p className="text-xs font-black uppercase tracking-widest text-amber-600 mb-1.5">Your Answer</p>
                    <div className="bg-white border border-amber-200 rounded-xl p-4 text-sm text-slate-700 leading-relaxed min-h-[60px]">
                      {ua?.essayAnswer
                        ? ua.essayAnswer
                        : <em className="text-slate-400">No answer submitted</em>
                      }
                    </div>
                    <p className="text-xs text-amber-600 font-semibold italic mt-1">
                      ⏳ Pending teacher review — this question will be graded manually.
                    </p>
                  </>
                ) : (
                  <>
                    {q.options?.map((opt: string, oi: number) => {
                      const isSel = selIdx === oi;
                      const isCorr = correctIdx === oi;
                      return (
                        <div key={oi} className={`flex items-center gap-3 p-3 rounded-xl border text-sm transition-all
                          ${isCorr
                            ? 'border-emerald-400 bg-emerald-50 font-semibold text-emerald-800'
                            : isSel && !isCorr
                              ? 'border-rose-400 bg-rose-50 text-rose-800'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}>
                          <span className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0
                            ${isCorr ? 'bg-emerald-500 text-white' : isSel ? 'bg-rose-400 text-white' : 'bg-slate-100 text-slate-400'}`}>
                            {LETTERS[oi]}
                          </span>
                          <span className="flex-1">{opt}</span>
                          {isCorr && <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />}
                          {isSel && !isCorr && <span className="text-rose-500 text-sm shrink-0 font-bold">✗ Your answer</span>}
                        </div>
                      );
                    })}
                    {/* Explanation */}
                    {q.explanation && (
                      <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700">
                        <strong>💡 Explanation:</strong> {q.explanation}
                      </div>
                    )}
                    {/* No answer */}
                    {selIdx === undefined || selIdx === -1 ? (
                      <p className="text-xs text-slate-400 italic mt-1">— No answer selected</p>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Result Screen ────────────────────────────────────────────────────────────
function ResultScreen({
  result, courseId, examId, onReview, onRetry,
}: {
  result: any; courseId: string; examId: string;
  onReview: () => void; onRetry?: () => void;
}) {
  const router = useRouter();

  return (
    <div className="max-w-xl mx-auto px-4 py-8 animate-fade-in-up">
      <div className="bg-[hsl(var(--card))] rounded-3xl border border-[hsl(var(--border))] shadow-xl overflow-hidden">
        <div className={`h-2 w-full ${result.passed ? 'bg-emerald-500' : 'bg-rose-500'}`} />
        <div className="p-8 text-center">
          <div className={`w-20 h-20 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-xl
            ${result.passed ? 'bg-emerald-500' : 'bg-rose-500'}`}>
            <Trophy className="w-10 h-10 text-white" />
          </div>

          <h2 className="text-3xl font-black text-[hsl(var(--foreground))] mb-1">
            {result.passed ? '🎉 Passed!' : 'Not Passed'}
          </h2>
          <p className="text-slate-500 text-sm mb-8">Exam submitted and graded.</p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="p-5 rounded-2xl bg-[hsl(var(--muted))] border border-[hsl(var(--border))]">
              <BarChart3 className="w-5 h-5 mx-auto mb-2 text-primary-500" />
              <p className="text-3xl font-black text-[hsl(var(--foreground))]">{result.score}%</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Score</p>
            </div>
            <div className="p-5 rounded-2xl bg-[hsl(var(--muted))] border border-[hsl(var(--border))]">
              <CheckCircle className="w-5 h-5 mx-auto mb-2 text-emerald-500" />
              <p className="text-3xl font-black text-[hsl(var(--foreground))]">
                {result.correctAnswers ?? '?'}/{result.totalQuestions ?? '?'}
              </p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Correct</p>
            </div>
          </div>

          <div className={`p-4 rounded-2xl border mb-6 text-sm font-semibold
            ${result.passed ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-rose-50 border-rose-200 text-rose-700'}`}>
            {result.passed
              ? `✓ You passed — above the ${result.passingScore}% passing threshold.`
              : `✗ You needed ${result.passingScore}%, you scored ${result.score}%.`
            }
            {result.violationsCount > 0 && (
              <div className="text-rose-600 font-black mt-1">
                ⚠ {result.violationsCount} integrity violation{result.violationsCount !== 1 ? 's' : ''} recorded.
              </div>
            )}
          </div>

          {/* Essay notice */}
          {result.examQuestions?.some((q: any) => q.type === 'essay') && (
            <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 font-semibold">
              📝 This exam has essay questions that will be graded manually by the teacher. Your final score may change.
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button onClick={onReview} className="btn-primary py-4 font-black text-sm uppercase tracking-widest">
              Review My Answers
            </button>
            <button
              onClick={() => router.push(courseId ? `/student/courses/${courseId}` : '/student/exams')}
              className="py-4 rounded-2xl border-2 border-[hsl(var(--border))] font-black text-sm uppercase tracking-widest hover:bg-[hsl(var(--muted))] transition-colors"
            >
              Back to {courseId ? 'Course' : 'Exams'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main ExamTaker ───────────────────────────────────────────────────────────
export default function ExamTaker({ courseId, exam }: Props) {
  const router = useRouter();

  const [currentIdx,    setCurrentIdx]   = useState(0);
  const [answers,       setAnswers]       = useState<Record<string, number | string>>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const saved = localStorage.getItem(`exam_draft_${exam._id}`);
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });
  const [timeLeft,      setTimeLeft]      = useState<number | null>(
    exam.timeLimit ? exam.timeLimit * 60 : null
  );
  const [submitting,    setSubmitting]    = useState(false);
  const [submitError,   setSubmitError]   = useState('');
  const [result,        setResult]        = useState<any>(null);
  const [showReview,    setShowReview]    = useState(false);

  const submittedRef   = useRef(false);
  const violationsRef  = useRef<Array<{ type: string; at: number }>>([]);

  const totalQ  = exam.questions.length;
  const answered = Object.keys(answers).length;
  const currentQ = exam.questions[currentIdx];

  // ── Auto-save ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (result || typeof window === 'undefined') return;
    localStorage.setItem(`exam_draft_${exam._id}`, JSON.stringify(answers));
  }, [answers, exam._id, result]);

  // ── Warn on page leave ─────────────────────────────────────────────────────
  useEffect(() => {
    if (result) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'If you leave, your exam will be auto-submitted with your current answers. Are you sure?';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [result]);

  // ── Submit handler ─────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async () => {
    if (submittedRef.current || submitting) return;
    
    // Safety check: is there anything to submit?
    if (!exam._id) {
       toast.error("Internal Error: Missing Exam Identity");
       return;
    }

    submittedRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    
    try {
      proctor.markDone();
      
      const payloadAnswers = Object.entries(answers).map(([questionId, value]) =>
        typeof value === 'number'
          ? { questionId, selectedOptionIndex: value }
          : { questionId, essayAnswer: String(value) }
      );

      const timeTaken = exam.timeLimit ? exam.timeLimit * 60 - (timeLeft ?? 0) : 0;

      const res: any = await examApi.submitExam(exam._id, {
        answers: payloadAnswers,
        timeTakenSeconds: Math.max(0, timeTaken),
        violations: violationsRef.current,
      });

      const resultData = res?.data?.result ?? res?.result ?? res;
      
      if (!resultData) {
         throw new Error("The server accepted the submission but returned an empty response packet.");
      }

      setResult(resultData);
      proctor.exitFullscreen();
      
      if (typeof window !== 'undefined') {
         localStorage.removeItem(`exam_draft_${exam._id}`);
      }
      
      toast.success("Assessment Protocol Finalized Successfully");
    } catch (err: any) {
      console.error('Submission defect details:', err);
      const msg = err?.response?.data?.message ?? err?.message ?? 'Node synchronization failure. Protocol submission rejected.';
      setSubmitError(msg);
      toast.error(msg);
      submittedRef.current = false;
      setSubmitting(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, exam._id, exam.timeLimit, submitting, timeLeft]);

  // ── Proctoring ─────────────────────────────────────────────────────────────
  const proctor = useExamProctoring({
    enabled: !result && !submitting,
    onViolation: (v) => {
      violationsRef.current.push({ type: v.type, at: v.at });
      handleSubmit();
    },
  });

  // Enter fullscreen on mount
  useEffect(() => {
    if (!result) proctor.requestFullscreen();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-enter if lost
  useEffect(() => {
    if (!result && !proctor.isFullscreen) proctor.requestFullscreen();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [proctor.isFullscreen, result]);

  // ── Timer ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (timeLeft === null || result) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    const t = setInterval(() => setTimeLeft(p => Math.max(0, (p ?? 0) - 1)), 1000);
    return () => clearInterval(t);
  }, [timeLeft, result, handleSubmit]);

  // ── Availability window auto-close ─────────────────────────────────────────
  useEffect(() => {
    if (!exam.availableUntil || result) return;
    const until = new Date(exam.availableUntil);
    if (isNaN(until.getTime())) return;
    const ms = Math.max(0, until.getTime() - Date.now() - 1000);
    const t = setTimeout(() => { if (!submittedRef.current) handleSubmit(); }, ms);
    return () => clearTimeout(t);
  }, [exam.availableUntil, result, handleSubmit]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60), sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  // ── Render: submitting splash ──────────────────────────────────────────────
  if (submitting && !result) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 animate-fade-in-up">
        <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
        </div>
        <p className="text-lg font-black text-[hsl(var(--foreground))]">Submitting your exam…</p>
        <p className="text-sm text-slate-500">Please wait, do not close this page.</p>
      </div>
    );
  }

  // ── Render: Review screen ──────────────────────────────────────────────────
  if (showReview && result) {
    return <ResultReview result={result} onBack={() => setShowReview(false)} />;
  }

  // ── Render: Result screen ──────────────────────────────────────────────────
  if (result) {
    return (
      <ResultScreen
        result={result}
        courseId={courseId}
        examId={exam._id}
        onReview={() => setShowReview(true)}
      />
    );
  }

  // ══════════════════════════════════════════════════════════════════════════════
  // ACTIVE EXAM UI
  // ══════════════════════════════════════════════════════════════════════════════
  const isEssay  = currentQ?.type === 'essay';
  const selOpt   = answers[currentQ?._id] as number | undefined;
  const essayVal = (answers[currentQ?._id] as string) ?? '';
  const progress = ((currentIdx + 1) / totalQ) * 100;

  return (
    <div className="max-w-5xl mx-auto px-4 py-4 space-y-4">

      {/* ── Proctoring status bar ─────────────────────────────────────────── */}
      <div className={`rounded-2xl border px-5 py-3 flex items-center justify-between gap-3 flex-wrap
        ${proctor.isFullscreen
          ? 'bg-emerald-50 border-emerald-200'
          : 'bg-rose-50 border-rose-300'}`}>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${proctor.isFullscreen ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          <span className="text-xs font-black uppercase tracking-widest text-slate-700">
            {proctor.isFullscreen ? '🔒 Secure Exam Session' : '⚠ Fullscreen Required'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {!proctor.isFullscreen && (
            <button onClick={() => proctor.requestFullscreen()}
              className="px-3 py-1.5 bg-rose-500 text-white text-xs font-black rounded-lg hover:bg-rose-600">
              Enter Fullscreen
            </button>
          )}
          <span className="text-xs text-slate-400 font-semibold hidden sm:flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Anti-cheating active
          </span>
        </div>
      </div>

      {/* Submit error */}
      {submitError && (
        <div className="bg-rose-50 border border-rose-300 text-rose-700 text-sm font-semibold px-4 py-3 rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" /> {submitError}
          <button className="ml-auto underline text-xs" onClick={() => { submittedRef.current = false; setSubmitError(''); }}>Try again</button>
        </div>
      )}

      {/* ── Exam header ───────────────────────────────────────────────────── */}
      <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl px-5 py-4
        flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div>
          <h1 className="text-base font-black text-[hsl(var(--foreground))] truncate">{exam.title}</h1>
          <p className="text-xs text-slate-400 font-semibold mt-0.5">
            {answered}/{totalQ} answered
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          {/* Timer */}
          {timeLeft !== null && (
            <div className={`flex items-center gap-2 px-4 py-2 rounded-2xl border font-black tabular-nums text-lg
              ${timeLeft < 120 ? 'bg-rose-100 border-rose-300 text-rose-600' :
                timeLeft < 300 ? 'bg-amber-50 border-amber-200 text-amber-600' :
                'bg-[hsl(var(--muted))] border-[hsl(var(--border))] text-[hsl(var(--foreground))]'}`}>
              <Clock className={`w-4 h-4 ${timeLeft < 120 ? 'animate-pulse' : ''}`} />
              {formatTime(timeLeft)}
            </div>
          )}
          {/* Progress ring */}
          <div className="relative w-12 h-12">
            <svg className="-rotate-90 w-12 h-12" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--border))" strokeWidth="5" />
              <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--primary))" strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 20}`}
                strokeDashoffset={`${2 * Math.PI * 20 * (1 - progress / 100)}`}
                className="transition-all duration-500" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-black">{currentIdx + 1}/{totalQ}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main body ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start">

        {/* Question nav */}
        <div className="lg:col-span-1">
          <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl p-4 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Questions</p>
            <div className="grid grid-cols-5 lg:grid-cols-4 gap-1.5">
              {exam.questions.map((_: any, idx: number) => {
                const qId   = exam.questions[idx]._id;
                const done  = answers[qId] !== undefined;
                const cur   = idx === currentIdx;
                return (
                  <button key={idx} onClick={() => setCurrentIdx(idx)}
                    className={`aspect-square rounded-xl text-xs font-black transition-all
                      ${cur ? 'bg-primary-600 text-white shadow'
                        : done ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                        : 'bg-[hsl(var(--muted))] text-slate-400 hover:bg-slate-200 border border-[hsl(var(--border))]'}`}>
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Submit in sidebar */}
            <div className="mt-4 pt-4 border-t border-[hsl(var(--border))]">
              {answered < totalQ && (
                <p className="text-xs text-center text-amber-600 font-semibold mb-2">
                  {totalQ - answered} unanswered
                </p>
              )}
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50
                  ${answered === totalQ
                    ? 'bg-primary-600 text-white hover:bg-primary-700 shadow'
                    : 'bg-[hsl(var(--muted))] text-slate-500 border border-[hsl(var(--border))] hover:bg-slate-200'}`}>
                Submit Exam
              </button>
            </div>
          </div>
        </div>

        {/* Question panel */}
        <div className="lg:col-span-3">
          <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl shadow-sm overflow-hidden">

            {/* Question header */}
            <div className="px-6 py-4 border-b border-[hsl(var(--border))] flex items-center justify-between">
              <span className="text-xs font-black uppercase text-primary-600 bg-primary-50 border border-primary-100 px-3 py-1 rounded-full">
                Question {currentIdx + 1} of {totalQ}
              </span>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-lg
                  ${isEssay ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                  {isEssay ? '✍ Essay' : '☑ MCQ'}
                </span>
                <span className="text-xs text-slate-400 font-semibold">
                  {currentQ?.points ?? 1} pt{(currentQ?.points ?? 1) > 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Question image */}
              {currentQ?.questionImage && (
                <div className="rounded-2xl overflow-hidden border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/30 flex justify-center p-3">
                  <Image src={currentQ.questionImage} alt="Question" width={600} height={300}
                    className="max-h-60 object-contain rounded-xl" unoptimized />
                </div>
              )}

              {/* Question text */}
              {currentQ?.questionText && currentQ.questionText !== '-' && (
                <h2 className="text-xl font-bold text-[hsl(var(--foreground))] leading-relaxed">
                  {currentQ.questionText}
                </h2>
              )}

              {/* Essay */}
              {isEssay ? (
                <textarea
                  value={essayVal}
                  onChange={e => {
                    const val = e.target.value;
                    setAnswers(prev => ({ ...prev, [currentQ._id]: val }));
                  }}
                  placeholder="Write your full answer here. Be detailed and clear…"
                  className="w-full min-h-[200px] bg-[hsl(var(--muted))]/40 border-2 border-[hsl(var(--border))]
                    focus:border-primary-400 focus:bg-[hsl(var(--card))] rounded-2xl p-5
                    text-[hsl(var(--foreground))] text-base resize-y transition-all outline-none
                    placeholder:text-slate-400 font-medium"
                />
              ) : (
                /* MCQ options */
                <div className="space-y-3">
                  {currentQ?.options?.map((opt: string, oi: number) => {
                    const sel = selOpt === oi;
                    return (
                      <button key={oi} onClick={() => setAnswers(prev => ({ ...prev, [currentQ._id]: oi }))}
                        className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all group
                          ${sel
                            ? 'border-primary-500 bg-primary-50 shadow'
                            : 'border-[hsl(var(--border))] bg-[hsl(var(--muted))]/20 hover:border-primary-300 hover:bg-primary-50/40'}`}>
                        <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center font-black text-base transition-all
                          ${sel ? 'bg-primary-600 text-white' : 'bg-[hsl(var(--card))] text-slate-400 border border-[hsl(var(--border))] group-hover:text-primary-500'}`}>
                          {LETTERS[oi]}
                        </div>
                        <span className={`flex-1 font-semibold text-base ${sel ? 'text-[hsl(var(--foreground))]' : 'text-slate-600'}`}>
                          {opt}
                        </span>
                        {sel && <CheckCircle className="w-5 h-5 text-primary-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Nav footer */}
            <div className="px-6 pb-5 flex items-center justify-between gap-3">
              <button
                onClick={() => setCurrentIdx(p => Math.max(0, p - 1))}
                disabled={currentIdx === 0}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black uppercase text-slate-500
                  hover:text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))] disabled:opacity-30 transition-all">
                <ChevronLeft className="w-4 h-4" /> Prev
              </button>

              {currentIdx < totalQ - 1 ? (
                <button
                  onClick={() => setCurrentIdx(p => Math.min(totalQ - 1, p + 1))}
                  className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black uppercase
                    bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100 transition-all">
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex items-center gap-2 btn-primary px-6 py-2.5 text-xs disabled:opacity-50">
                  <Trophy className="w-4 h-4" /> Submit Exam
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
