'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { examApi } from '@/lib/api/exams.api';
import { uploadApi } from '@/lib/api/upload.api';
import clsx from 'clsx';

// ─── Types ────────────────────────────────────────────────────────────────────

type QType = 'multiple-choice' | 'essay';

interface QuestionDraft {
  id: string;
  type: QType;
  questionText: string;
  questionImage: string;   // URL after upload, empty string if none
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  points: number;
}

const newBlankQuestion = (): QuestionDraft => ({
  id: crypto.randomUUID(),
  type: 'multiple-choice',
  questionText: '',
  questionImage: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  explanation: '',
  points: 1,
});

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const LEVELS = ['أولى إعدادي','تانية إعدادي','تالتة إعدادي','أولى ثانوي','تانية ثانوي','تالتة ثانوي'];

interface Props {
  courseId?: string;
  initialData?: any;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ExamBuilder({ courseId, initialData }: Props) {
  const router = useRouter();
  const isEdit   = !!initialData;
  const isGlobal = !courseId;

  // Exam-level fields
  const [title,          setTitle]         = useState<string>(initialData?.title ?? '');
  const [description,    setDescription]   = useState<string>(initialData?.description ?? '');
  const [timeLimit,      setTimeLimit]      = useState<string>(initialData?.timeLimit?.toString() ?? '');
  const [passingScore,   setPassingScore]   = useState<string>(initialData?.passingScore?.toString() ?? '60');
  const [maxAttempts,    setMaxAttempts]    = useState<string>(initialData?.maxAttempts?.toString() ?? '1');
  const [shuffle,        setShuffle]        = useState<boolean>(initialData?.shuffleQuestions ?? false);
  const [level,          setLevel]          = useState<string>(initialData?.level ?? '');
  const [availableFrom,  setAvailableFrom]  = useState<string>(
    initialData?.availableFrom ? new Date(initialData.availableFrom).toISOString().slice(0,16) : ''
  );
  const [availableUntil, setAvailableUntil] = useState<string>(
    initialData?.availableUntil ? new Date(initialData.availableUntil).toISOString().slice(0,16) : ''
  );

  // Questions
  const [questions, setQuestions] = useState<QuestionDraft[]>(
    initialData?.questions?.map((q: any): QuestionDraft => ({
      id: crypto.randomUUID(),
      type: (q.type as QType) || 'multiple-choice',
      questionText: q.questionText ?? '',
      questionImage: q.questionImage ?? '',
      options: q.options?.length ? q.options : ['', '', '', ''],
      correctOptionIndex: q.correctOptionIndex ?? 0,
      explanation: q.explanation ?? '',
      points: q.points ?? 1,
    })) ?? [newBlankQuestion()]
  );
  const [expandedId, setExpandedId] = useState<string>(questions[0]?.id ?? '');
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState('');

  // ─── Question mutations ──────────────────────────────────────────────

  const updateQ = useCallback((id: string, patch: Partial<QuestionDraft>) =>
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, ...patch } : q)), []);

  const updateOption = useCallback((qId: string, oi: number, val: string) =>
    setQuestions(prev => prev.map(q => {
      if (q.id !== qId) return q;
      const options = [...q.options];
      options[oi] = val;
      return { ...q, options };
    })), []);

  const addOption = useCallback((qId: string) =>
    setQuestions(prev => prev.map(q =>
      q.id === qId && q.options.length < 6 ? { ...q, options: [...q.options, ''] } : q
    )), []);

  const removeOption = useCallback((qId: string, oi: number) =>
    setQuestions(prev => prev.map(q => {
      if (q.id !== qId || q.options.length <= 2) return q;
      const options = q.options.filter((_, i) => i !== oi);
      const correctOptionIndex = q.correctOptionIndex >= options.length ? options.length - 1 : q.correctOptionIndex;
      return { ...q, options, correctOptionIndex };
    })), []);

  const addQuestion = useCallback(() => {
    const q = newBlankQuestion();
    setQuestions(prev => [...prev, q]);
    setExpandedId(q.id);
  }, []);

  const removeQuestion = useCallback((id: string) =>
    setQuestions(prev => {
      if (prev.length <= 1) return prev;
      const next = prev.filter(q => q.id !== id);
      setExpandedId(next[next.length - 1]?.id ?? '');
      return next;
    }), []);

  const moveQuestion = useCallback((id: string, dir: 'up' | 'down') =>
    setQuestions(prev => {
      const idx  = prev.findIndex(q => q.id === id);
      const swap = dir === 'up' ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    }), []);

  // ─── Validation ──────────────────────────────────────────────────────

  const validate = (): string => {
    if (!title.trim()) return 'Exam title is required.';
    if (isGlobal && !level) return 'Please select a level for this exam.';
    if (availableFrom && availableUntil) {
      const s = new Date(availableFrom), e = new Date(availableUntil);
      if (e <= s) return 'End time must be after start time.';
    }
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim() && !q.questionImage)
        return `Question ${i + 1}: please enter question text or add an image.`;
      if (q.type === 'multiple-choice') {
        if (q.options.some(o => !o.trim()))
          return `Question ${i + 1}: all answer options must be filled in.`;
        if (q.correctOptionIndex >= q.options.length)
          return `Question ${i + 1}: please select a correct answer.`;
      }
    }
    return '';
  };

  // ─── Submit ──────────────────────────────────────────────────────────

  const handleSubmit = async (publish: boolean) => {
    const err = validate();
    if (err) { setError(err); return; }

    setSaving(true);
    setError('');
    try {
      const payload: any = {
        title: title.trim(),
        description: description.trim() || undefined,
        timeLimit: timeLimit ? parseInt(timeLimit, 10) : undefined,
        passingScore: parseInt(passingScore, 10),
        maxAttempts: parseInt(maxAttempts, 10),
        shuffleQuestions: shuffle,
        isPublished: publish,
        level: isGlobal ? level : undefined,
        availableFrom: availableFrom ? new Date(availableFrom).toISOString() : null,
        availableUntil: availableUntil ? new Date(availableUntil).toISOString() : null,
        questions: questions.map(({ id: _id, ...q }) => ({
          type: q.type,
          questionText: q.questionText.trim() || '-',
          questionImage: q.questionImage || undefined,
          options: q.type === 'multiple-choice' ? q.options.map(o => o.trim()) : [],
          correctOptionIndex: q.type === 'multiple-choice' ? q.correctOptionIndex : undefined,
          explanation: q.explanation.trim() || undefined,
          points: q.points,
        })),
      };

      if (isEdit) {
        courseId
          ? await examApi.updateCourseExam(courseId, initialData._id, payload)
          : await examApi.updateGlobalExam(initialData._id, payload);
      } else {
        courseId
          ? await examApi.createCourseExam(courseId, payload)
          : await examApi.createGlobalExam(payload);
      }

      router.push(courseId ? `/teacher/courses/${courseId}` : '/teacher/exams');
      router.refresh();
    } catch (e: any) {
      setError(e?.response?.data?.message ?? e?.message ?? 'Failed to save exam.');
    } finally {
      setSaving(false);
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
          <span className="text-red-500">⚠</span> {error}
        </div>
      )}

      {/* ── Exam Settings ───────────────────────────────────────────── */}
      <div className="card p-6 space-y-5">
        <h2 className="section-title">Exam Settings</h2>

        {/* Level (global exams only) */}
        {isGlobal && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Level <span className="text-red-500">*</span>
            </label>
            <select value={level} onChange={e => setLevel(e.target.value)} className="input-field">
              <option value="">Select level...</option>
              {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Exam Title <span className="text-red-500">*</span>
          </label>
          <input value={title} onChange={e => setTitle(e.target.value)} className="input-field"
            placeholder="e.g. Grammar Unit 3 Quiz" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Description (optional)</label>
          <textarea value={description} onChange={e => setDescription(e.target.value)}
            className="input-field resize-none" rows={2}
            placeholder="Brief description shown to students before starting" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Start Time (optional)</label>
            <input type="datetime-local" value={availableFrom} onChange={e => setAvailableFrom(e.target.value)}
              className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">End Time (optional)</label>
            <input type="datetime-local" value={availableUntil} onChange={e => setAvailableUntil(e.target.value)}
              className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Time Limit (minutes)</label>
            <input type="number" min="1" value={timeLimit} onChange={e => setTimeLimit(e.target.value)}
              className="input-field" placeholder="No limit" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Passing Score (%)</label>
            <input type="number" min="0" max="100" value={passingScore}
              onChange={e => setPassingScore(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Max Attempts (-1 = unlimited)</label>
            <input type="number" min="-1" value={maxAttempts}
              onChange={e => setMaxAttempts(e.target.value)} className="input-field" />
          </div>
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input type="checkbox" checked={shuffle} onChange={e => setShuffle(e.target.checked)}
            className="w-4 h-4 rounded accent-primary-600" />
          <span className="text-sm text-slate-700">Shuffle question order for each student</span>
        </label>
      </div>

      {/* ── Questions ───────────────────────────────────────────────── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="section-title">Questions ({questions.length})</h2>
          <div className="flex gap-4 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-primary-500 inline-block" />
              MCQ: {questions.filter(q => q.type === 'multiple-choice').length}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
              Essay: {questions.filter(q => q.type === 'essay').length}
            </span>
          </div>
        </div>

        {questions.map((q, qi) => (
          <QuestionCard
            key={q.id}
            question={q}
            index={qi}
            total={questions.length}
            isExpanded={expandedId === q.id}
            onToggle={() => setExpandedId(p => p === q.id ? '' : q.id)}
            onUpdate={patch => updateQ(q.id, patch)}
            onOptionChange={(oi, val) => updateOption(q.id, oi, val)}
            onAddOption={() => addOption(q.id)}
            onRemoveOption={oi => removeOption(q.id, oi)}
            onRemove={() => removeQuestion(q.id)}
            onMoveUp={() => moveQuestion(q.id, 'up')}
            onMoveDown={() => moveQuestion(q.id, 'down')}
          />
        ))}

        <button onClick={addQuestion} className="btn-secondary w-full py-3 border-dashed">
          + Add Question
        </button>
      </div>

      {/* ── Actions ─────────────────────────────────────────────────── */}
      <div className="flex gap-3 justify-end pt-2">
        <button onClick={() => handleSubmit(false)} disabled={saving} className="btn-secondary">
          Save as Draft
        </button>
        <button onClick={() => handleSubmit(true)} disabled={saving} className="btn-primary">
          {saving
            ? <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Saving…
              </span>
            : 'Publish Exam'
          }
        </button>
      </div>
    </div>
  );
}

// ─── Question Card ────────────────────────────────────────────────────────────

interface CardProps {
  question: QuestionDraft;
  index: number;
  total: number;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (p: Partial<QuestionDraft>) => void;
  onOptionChange: (oi: number, val: string) => void;
  onAddOption: () => void;
  onRemoveOption: (oi: number) => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function QuestionCard({
  question, index, total, isExpanded, onToggle,
  onUpdate, onOptionChange, onAddOption, onRemoveOption, onRemove,
  onMoveUp, onMoveDown,
}: CardProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadApi.uploadImage(file);
      onUpdate({ questionImage: res.url });
    } catch (err: any) {
      alert(err?.response?.data?.message ?? err?.message ?? 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const isEssay = question.type === 'essay';
  const previewText = question.questionText.trim() || (question.questionImage ? '📷 Image question' : '');

  // Badge color for type
  const typeBadge = isEssay
    ? 'bg-amber-100 text-amber-700'
    : 'bg-primary-100 text-primary-700';

  return (
    <div className={clsx('card overflow-hidden transition-all', isExpanded && 'shadow-md ring-1 ring-primary-200')}>
      {/* Header */}
      <div
        className="flex items-center gap-3 px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors select-none"
        onClick={onToggle}
      >
        <span className="w-7 h-7 bg-primary-600 text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">
          {index + 1}
        </span>

        <span className={clsx('text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0', typeBadge)}>
          {isEssay ? 'Essay' : 'MCQ'}
        </span>

        <p className={clsx('flex-1 text-sm truncate', previewText ? 'text-slate-800 font-medium' : 'text-slate-400 italic')}>
          {previewText || 'New question — click to edit'}
        </p>

        <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
          <button onClick={onMoveUp} disabled={index === 0}
            className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30 text-slate-500 text-xs transition-colors" title="Move up">↑</button>
          <button onClick={onMoveDown} disabled={index === total - 1}
            className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-30 text-slate-500 text-xs transition-colors" title="Move down">↓</button>
          {total > 1 && (
            <button onClick={onRemove}
              className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 text-xs ml-1 transition-colors" title="Remove question">✕</button>
          )}
        </div>
        <svg className={clsx('w-4 h-4 text-slate-400 transition-transform shrink-0', isExpanded && 'rotate-180')}
          fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Expanded body */}
      {isExpanded && (
        <div className="px-5 pb-6 space-y-5 border-t border-slate-100">

          {/* Type selector */}
          <div className="pt-4">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Question Type</label>
            <div className="flex gap-3">
              {(['multiple-choice', 'essay'] as QType[]).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdate({ type: t })}
                  className={clsx(
                    'flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all',
                    question.type === t
                      ? t === 'essay'
                        ? 'border-amber-500 bg-amber-50 text-amber-700'
                        : 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-slate-200 text-slate-500 hover:border-slate-300'
                  )}
                >
                  {t === 'multiple-choice' ? '☑ Multiple Choice (MCQ)' : '✍ Essay / Theoretical'}
                </button>
              ))}
            </div>
          </div>

          {/* Question text + image */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-semibold text-slate-700">
                Question Text {!question.questionImage && <span className="text-red-500">*</span>}
              </label>
              {/* Image upload */}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-1.5 text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors disabled:opacity-50"
              >
                {uploading
                  ? <><span className="w-3 h-3 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" /> Uploading...</>
                  : <>📷 {question.questionImage ? 'Change Image' : 'Add Image'}</>
                }
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden" onChange={handleImageUpload} />
            </div>

            {/* Image preview */}
            {question.questionImage && (
              <div className="mb-3 relative group inline-block">
                <img
                  src={question.questionImage}
                  alt="Question visual"
                  className="max-h-52 rounded-xl border border-slate-200 shadow-sm object-contain"
                />
                <button
                  type="button"
                  onClick={() => onUpdate({ questionImage: '' })}
                  className="absolute top-2 right-2 w-7 h-7 bg-red-500 text-white rounded-full text-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow"
                  title="Remove image"
                >✕</button>
              </div>
            )}

            <textarea
              value={question.questionText}
              onChange={e => onUpdate({ questionText: e.target.value })}
              className="input-field resize-none"
              rows={3}
              placeholder={question.questionImage ? "Question text (optional if image is self-explanatory)" : "Enter your question here…"}
            />
          </div>

          {/* MCQ options */}
          {question.type === 'multiple-choice' && (
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Answer Options <span className="text-red-500">*</span>
                <span className="text-slate-400 font-normal ml-1 text-xs">(click the radio button to mark the correct answer)</span>
              </label>
              <div className="space-y-2">
                {question.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${question.id}`}
                      checked={question.correctOptionIndex === oi}
                      onChange={() => onUpdate({ correctOptionIndex: oi })}
                      className="w-4 h-4 accent-green-600 shrink-0 cursor-pointer"
                      title="Mark as correct answer"
                    />
                    <span className={clsx(
                      'shrink-0 w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center',
                      question.correctOptionIndex === oi ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                    )}>
                      {OPTION_LETTERS[oi]}
                    </span>
                    <input
                      value={opt}
                      onChange={e => onOptionChange(oi, e.target.value)}
                      className="input-field flex-1 py-2.5"
                      placeholder={`Option ${OPTION_LETTERS[oi]}`}
                    />
                    {question.options.length > 2 && (
                      <button
                        onClick={() => onRemoveOption(oi)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                        title="Remove option"
                      >✕</button>
                    )}
                  </div>
                ))}
              </div>
              {question.options.length < 6 && (
                <button onClick={onAddOption}
                  className="mt-2 text-sm text-primary-600 hover:underline font-semibold">
                  + Add option
                </button>
              )}
            </div>
          )}

          {/* Essay hint */}
          {question.type === 'essay' && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
              <strong>Essay question:</strong> Students will see a large text area to write their answer. You can manually grade essay submissions later.
            </div>
          )}

          {/* Points + explanation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Points</label>
              <input
                type="number" min="1" max="100"
                value={question.points}
                onChange={e => onUpdate({ points: parseInt(e.target.value, 10) || 1 })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Explanation <span className="text-slate-400 font-normal">(shown after submission)</span>
              </label>
              <input
                value={question.explanation}
                onChange={e => onUpdate({ explanation: e.target.value })}
                className="input-field"
                placeholder="Optional explanation or answer hint…"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
