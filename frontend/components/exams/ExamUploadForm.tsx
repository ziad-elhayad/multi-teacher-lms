'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Trophy,
  Trash2,
  PlusCircle,
  FileText,
  Clock,
  CheckCircle,
  Plus,
  AlertCircle,
  HelpCircle,
  Hash,
  Save,
  Check,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { examApi } from '@/lib/api/exams.api';
import { uploadApi } from '@/lib/api/upload.api';
import type { CreateExamPayload } from '@/types';

interface QuestionForm {
  type: 'multiple-choice' | 'essay';
  questionText: string;
  imageFile: File | null;
  previewUrl: string | null;
  options: string[];
  correctOptionIndex: number;
  points: number;
}

export default function ExamUploadForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string>('');

  const [examData, setExamData] = useState({
    title: '',
    description: '',
    timeLimit: 30,
    passingScore: 60,
    maxAttempts: 1,
    availableFrom: '',
    availableUntil: '',
  });

  const [questions, setQuestions] = useState<QuestionForm[]>([
    { type: 'multiple-choice', questionText: '', imageFile: null, previewUrl: null, options: ['', ''], correctOptionIndex: 0, points: 1 }
  ]);

  const handleAddQuestion = () => {
    setQuestions([...questions, { type: 'multiple-choice', questionText: '', imageFile: null, previewUrl: null, options: ['', ''], correctOptionIndex: 0, points: 1 }]);
  };

  const handleRemoveQuestion = (index: number) => {
    if (questions.length === 1) return;
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleQuestionChange = (index: number, field: keyof QuestionForm, value: any) => {
    const updated = [...questions];
    if (field === 'imageFile') {
      const file = value as File | null;
      updated[index] = {
        ...updated[index],
        imageFile: file,
        previewUrl: file ? URL.createObjectURL(file) : null
      };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setQuestions(updated);
  };

  const handleOptionChange = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex] = value;
    setQuestions(updated);
  };

  const handleAddOption = (qIndex: number) => {
    if (questions[qIndex].options.length >= 6) return;
    const updated = [...questions];
    updated[qIndex].options.push('');
    setQuestions(updated);
  };

  const handleRemoveOption = (qIndex: number, oIndex: number) => {
    if (questions[qIndex].options.length <= 2) return;
    const updated = [...questions];
    updated[qIndex].options = updated[qIndex].options.filter((_, i) => i !== oIndex);
    if (updated[qIndex].correctOptionIndex >= updated[qIndex].options.length) {
      updated[qIndex].correctOptionIndex = 0;
    }
    setQuestions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLevel) return setError('Please select an atmospheric level.');
    if (questions.some(q => !q.questionText || (q.type === 'multiple-choice' && q.options.some(o => !o)))) {
      return setError('Please provide full data for all diagnostic nodes.');
    }
    
    setIsSubmitting(true);
    setError(null);

    try {
      const processedQuestions = await Promise.all(
        questions.map(async (q) => {
          let imageUrl = undefined;
          if (q.imageFile) {
            const res = await uploadApi.uploadImage(q.imageFile);
            imageUrl = res.url;
          }
          return {
            type: q.type,
            questionText: q.questionText,
            questionImage: imageUrl,
            options: q.type === 'multiple-choice' ? q.options : [],
            correctOptionIndex: q.type === 'multiple-choice' ? q.correctOptionIndex : undefined,
            points: q.points
          };
        })
      );

      const payload: CreateExamPayload = {
        ...examData,
        level: selectedLevel as any,
        questions: processedQuestions
      } as any;

      if (examData.availableFrom) (payload as any).availableFrom = new Date(examData.availableFrom).toISOString();
      else (payload as any).availableFrom = null;
      if (examData.availableUntil) (payload as any).availableUntil = new Date(examData.availableUntil).toISOString();
      else (payload as any).availableUntil = null;

      await examApi.createExam(payload);
      router.push('/teacher/exams');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to initialize assessment.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-12 animate-fade-in pb-20">
      {/* 1. Basic Information */}
      <section className="bg-[hsl(var(--card))] rounded-[2rem] md:rounded-[3.5rem] p-6 md:p-12 border border-[hsl(var(--border))] shadow-premium relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-2 h-full bg-primary-600 transition-all group-hover:w-3" />
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-8 md:mb-12">
          <div className="w-16 h-16 shrink-0 bg-primary-500/10 rounded-[2rem] flex items-center justify-center text-primary-600 border border-primary-500/20 shadow-sm">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-[hsl(var(--foreground))] tracking-tighter font-display uppercase">Module Configuration</h2>
            <p className="text-[10px] font-black text-primary-500 uppercase tracking-[0.3em] mt-1.5 leading-none">Diagnostic Node Parameters</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="md:col-span-2 space-y-2">
             <label className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em] ml-2">Academic Tier Assignment</label>
             <select
                required
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full bg-[hsl(var(--muted))]/40 border border-[hsl(var(--border))] rounded-2xl h-14 px-6 text-sm font-black text-[hsl(var(--foreground))] outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500/30 transition-all appearance-none uppercase tracking-widest"
              >
                <option value="">Select Protocol Level</option>
                {['أولى إعدادي', 'تانية إعدادي', 'تالتة إعدادي', 'أولى ثانوي', 'تانية ثانوي', 'تالتة ثانوي'].map(lvl => <option key={lvl} value={lvl}>{lvl}</option>)}
              </select>
           </div>

           <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em] ml-2">Protocol Identifier (Title)</label>
              <input
                required
                type="text"
                placeholder="ENTRY: ASSESSMENT_CODE_ALPHA"
                value={examData.title}
                onChange={(e) => setExamData({ ...examData, title: e.target.value })}
                className="w-full bg-[hsl(var(--muted))]/40 border border-[hsl(var(--border))] rounded-2xl h-14 px-6 text-sm font-black text-[hsl(var(--foreground))] outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500/30 transition-all placeholder:opacity-30"
              />
           </div>

           <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em] ml-2">Mission Briefing (Description)</label>
              <textarea
                rows={4}
                placeholder="Clarify assessment objectives and constraints..."
                value={examData.description}
                onChange={(e) => setExamData({ ...examData, description: e.target.value })}
                className="w-full bg-[hsl(var(--muted))]/40 border border-[hsl(var(--border))] rounded-[2rem] p-6 text-sm font-black text-[hsl(var(--foreground))] outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500/30 transition-all resize-none min-h-[140px] placeholder:opacity-30"
              />
           </div>

           <div className="space-y-2">
              <label className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em] ml-2">Deployment Start (Optional)</label>
              <input
                type="datetime-local"
                value={examData.availableFrom}
                onChange={(e) => setExamData({ ...examData, availableFrom: e.target.value })}
                className="w-full bg-[hsl(var(--muted))]/40 border border-[hsl(var(--border))] rounded-2xl h-14 px-6 text-sm font-black text-[hsl(var(--foreground))] outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500/30 transition-all"
              />
           </div>

           <div className="space-y-2">
              <label className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em] ml-2">Deployment Termination (Optional)</label>
              <input
                type="datetime-local"
                value={examData.availableUntil}
                onChange={(e) => setExamData({ ...examData, availableUntil: e.target.value })}
                className="w-full bg-[hsl(var(--muted))]/40 border border-[hsl(var(--border))] rounded-2xl h-14 px-6 text-sm font-black text-[hsl(var(--foreground))] outline-none focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500/30 transition-all"
              />
           </div>

           <div className="grid grid-cols-1 sm:grid-cols-3 md:col-span-2 gap-6 pt-6 border-t border-[hsl(var(--border))]">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest ml-1"><Clock className="w-3 h-3 text-primary-500" /> Pulse (Mins)</label>
                <input
                  type="number"
                  value={examData.timeLimit}
                  onChange={(e) => setExamData({ ...examData, timeLimit: parseInt(e.target.value) })}
                  className="w-full bg-[hsl(var(--muted))]/40 border border-[hsl(var(--border))] rounded-xl h-12 px-5 text-sm font-black text-[hsl(var(--foreground))] outline-none focus:border-primary-500/40"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest ml-1"><CheckCircle className="w-3 h-3 text-emerald-500" /> Threshold (%)</label>
                <input
                  type="number"
                  value={examData.passingScore}
                  onChange={(e) => setExamData({ ...examData, passingScore: parseInt(e.target.value) })}
                  className="w-full bg-[hsl(var(--muted))]/40 border border-[hsl(var(--border))] rounded-xl h-12 px-5 text-sm font-black text-[hsl(var(--foreground))] outline-none focus:border-emerald-500/40"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest ml-1"><FileText className="w-3 h-3 text-amber-500" /> Max Syncs</label>
                <input
                  type="number"
                  value={examData.maxAttempts}
                  onChange={(e) => setExamData({ ...examData, maxAttempts: parseInt(e.target.value) })}
                  className="w-full bg-[hsl(var(--muted))]/40 border border-[hsl(var(--border))] rounded-xl h-12 px-5 text-sm font-black text-[hsl(var(--foreground))] outline-none focus:border-amber-500/40"
                />
              </div>
           </div>
        </div>
      </section>

      {/* 2. Questions Section */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 px-4">
          <div className="space-y-1">
             <h2 className="text-2xl font-black text-[hsl(var(--foreground))] tracking-tighter font-display uppercase">Structural Matrix</h2>
             <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Diagnostic Logic Nodes</p>
          </div>
          <button
            type="button"
            onClick={handleAddQuestion}
            className="h-14 px-10 bg-primary-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-glow hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
          >
            <Plus className="w-5 h-5" /> Initialize Node
          </button>
        </div>

        <div className="space-y-8">
          {questions.map((question, qIndex) => (
            <div
              key={qIndex}
               className="bg-[hsl(var(--card))] rounded-[2rem] md:rounded-[3.5rem] p-6 md:p-10 border border-[hsl(var(--border))] shadow-premium hover:border-primary-500/20 transition-all relative group/q h-full"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 md:mb-10 pb-6 border-b border-[hsl(var(--border))] gap-4">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 shrink-0 bg-primary-600/10 rounded-xl flex items-center justify-center text-primary-600 border border-primary-500/20 font-black text-xs font-mono">
                      {(qIndex + 1).toString().padStart(2, '0')}
                   </div>
                   <span className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest leading-tight">Node Encryption Active</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveQuestion(qIndex)}
                  className="w-12 h-12 bg-[hsl(var(--muted))] hover:bg-rose-500/10 text-[hsl(var(--muted-foreground))] hover:text-rose-500 border border-[hsl(var(--border))] rounded-xl flex items-center justify-center transition-all active:scale-90 shrink-0 self-end sm:self-auto"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-8 md:space-y-10">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest ml-1">Node Type</label>
                       <select
                          value={question.type}
                          onChange={(e) => handleQuestionChange(qIndex, 'type', e.target.value)}
                          className="w-full bg-[hsl(var(--muted))]/30 border border-[hsl(var(--border))] rounded-xl h-12 px-5 text-xs font-black text-[hsl(var(--foreground))] uppercase tracking-widest outline-none focus:border-primary-500/30"
                        >
                          <option value="multiple-choice">Multiple-Choice Sequence</option>
                          <option value="essay">Linguistic Essay Response</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                       <label className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest ml-1">Visual Reference (Optional)</label>
                       <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleQuestionChange(qIndex, 'imageFile', e.target.files?.[0] || null)}
                          className="block w-full text-[10px] text-[hsl(var(--muted-foreground))] file:mr-4 file:h-12 file:px-6 file:rounded-xl file:border-0 file:text-[9px] file:font-black file:bg-primary-600 file:text-white file:uppercase file:tracking-widest cursor-pointer hover:file:opacity-90 transition-all"
                        />
                    </div>
                 </div>

                 <div className="space-y-4">
                    {question.previewUrl && (
                      <div className="relative w-full max-w-[500px] h-64 rounded-[2.5rem] overflow-hidden border border-[hsl(var(--border))] shadow-soft mx-auto">
                        <Image src={question.previewUrl} alt="Matrix Sub-module" fill className="object-contain bg-black/40" unoptimized />
                      </div>
                    )}
                    <textarea
                      required
                      placeholder="DECODE PROBLEM HERE: Input tactical question components..."
                      value={question.questionText}
                      onChange={(e) => handleQuestionChange(qIndex, 'questionText', e.target.value)}
                      className="w-full text-2xl font-black text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))]/20 bg-transparent border-none focus:ring-0 p-0 resize-none min-h-[100px] font-display"
                    />
                 </div>

                 {question.type === 'multiple-choice' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-8 border-t border-[hsl(var(--border))]">
                       {question.options.map((option, oIndex) => (
                         <div key={oIndex} className="relative group/opt">
                            <div className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all ${
                                question.correctOptionIndex === oIndex 
                                ? 'bg-emerald-500/5 border-emerald-500/40 shadow-sm' 
                                : 'bg-[hsl(var(--muted))]/20 border-[hsl(var(--border))]'
                              }`}>
                               <button
                                 type="button"
                                 onClick={() => handleQuestionChange(qIndex, 'correctOptionIndex', oIndex)}
                                 className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-[10px] transition-all border ${
                                   question.correctOptionIndex === oIndex
                                   ? 'bg-emerald-600 border-emerald-500 text-white shadow-glow'
                                   : 'bg-[hsl(var(--card))] border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-emerald-500/40'
                                 }`}
                               >
                                 {question.correctOptionIndex === oIndex ? <Check className="w-4 h-4" /> : String.fromCharCode(65 + oIndex)}
                               </button>
                               <input
                                 type="text"
                                 required
                                 placeholder={`Coordinate Node ${String.fromCharCode(65 + oIndex)}`}
                                 value={option}
                                 onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                 className="flex-1 bg-transparent border-none focus:ring-0 p-0 text-sm font-black text-[hsl(var(--foreground))] placeholder:opacity-20"
                               />
                               {question.options.length > 2 && (
                                 <button
                                   type="button"
                                   onClick={() => handleRemoveOption(qIndex, oIndex)}
                                   className="opacity-0 group-hover/opt:opacity-100 w-8 h-8 rounded-lg hover:bg-rose-500/10 hover:text-rose-600 transition-all flex items-center justify-center"
                                 >
                                   <Trash2 className="w-4 h-4" />
                                 </button>
                               )}
                            </div>
                         </div>
                       ))}
                       {question.options.length < 6 && (
                         <button
                           type="button"
                           onClick={() => handleAddOption(qIndex)}
                           className="p-5 rounded-2xl border-2 border-dashed border-[hsl(var(--border))] text-[hsl(var(--muted-foreground))] hover:border-primary-500/40 hover:text-primary-600 hover:bg-primary-500/5 transition-all text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
                         >
                           <PlusCircle className="w-4 h-4" /> Expansion Required
                         </button>
                       )}
                    </div>
                 )}

                 {question.type === 'essay' && (
                    <div className="p-10 bg-[hsl(var(--muted))]/20 border border-dashed border-[hsl(var(--border))] rounded-[2.5rem] text-center">
                       <FileText className="w-12 h-12 text-primary-500 opacity-20 mx-auto mb-4" />
                       <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.3em] max-w-xs mx-auto">Linguistic output terminal will be provided for student input.</p>
                    </div>
                 )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {error && (
        <div className="p-8 bg-rose-500/10 border border-rose-500/20 rounded-[2.5rem] flex items-center gap-6 animate-shake">
          <div className="w-14 h-14 bg-rose-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-rose-500/20">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
             <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest leading-none mb-1.5">System Exception</p>
             <p className="text-sm font-black text-rose-600">{error}</p>
          </div>
        </div>
      )}

      <div className="flex items-center gap-6 pt-10 border-t border-[hsl(var(--border))]">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 h-20 bg-primary-600 hover:bg-primary-700 text-white rounded-[2.5rem] text-xs font-black uppercase tracking-[0.4em] flex items-center justify-center gap-4 shadow-glow hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 group"
        >
          {isSubmitting ? 'Relaying Signals…' : 'Finalize Assessment'}
          <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="h-20 px-12 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[2.5rem] text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.3em] hover:text-[hsl(var(--foreground))] hover:border-primary-500/30 transition-all active:scale-95"
        >
          Terminate
        </button>
      </div>
    </form>
  );
}
