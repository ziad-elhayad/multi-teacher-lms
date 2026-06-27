'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  ArrowLeft, Loader2, Save, CheckCircle2, XCircle, 
  User, Calendar, Trophy, AlertCircle, HelpCircle, Eye, Info
} from 'lucide-react';
import Image from 'next/image';
import api from '@/src/api/axios';
import { toast } from 'react-hot-toast';

export default function GradeResultPage() {
  const router = useRouter();
  const params = useParams();
  const resultId = params.resultId as string;

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [grades, setGrades] = useState<Record<string, { pointsEarned: number; isCorrect: boolean }>>({});

  useEffect(() => {
    async function fetchResult() {
      try {
        const res: any = await api.get(`/results/${resultId}`);
        const resultData = res.data?.result;
        setResult(resultData);
        
        // Initialize grades state with current values
        const initialGrades: any = {};
        resultData?.answers.forEach((ans: any) => {
           initialGrades[ans.questionId] = {
              pointsEarned: ans.pointsEarned || 0,
              isCorrect: ans.isCorrect || false
           };
        });
        setGrades(initialGrades);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to sync with result node');
      } finally {
        setLoading(false);
      }
    }
    if (resultId) fetchResult();
  }, [resultId]);

  const handleGradeChange = (qId: string, field: 'pointsEarned' | 'isCorrect', value: any) => {
    setGrades(prev => ({
      ...prev,
      [qId]: {
        ...prev[qId],
        [field]: value
      }
    }));
  };

  const handleQuickGrade = (qId: string, maxPoints: number, isCorrect: boolean) => {
     setGrades(prev => ({
        ...prev,
        [qId]: {
           pointsEarned: isCorrect ? maxPoints : 0,
           isCorrect
        }
     }));
  };

  const saveGrades = async () => {
    setSaving(true);
    try {
      const payload = {
        grades: Object.entries(grades).map(([qId, data]) => ({
          questionId: qId,
          ...data
        }))
      };
      
      await api.patch(`/results/${resultId}/grade`, payload);
      toast.success('Assessment evaluated successfully');
      
      // Refresh local state
      const res: any = await api.get(`/results/${resultId}`);
      setResult(res.data?.result);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Assessment finalization failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[hsl(var(--muted-foreground))]">Intercepting Result Packets...</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-[2rem] flex items-center justify-center mx-auto">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-[hsl(var(--foreground))]">Result Packet Lost</h2>
        <p className="text-[hsl(var(--muted-foreground))] font-medium">{error || "The result data could not be retrieved from the main server."}</p>
        <button onClick={() => router.back()} className="btn-secondary !px-10">Return to View</button>
      </div>
    );
  }

  const examQuestions = result.exam?.questions || [];
  const studentAnswers = result.answers || [];

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      <div className="flex items-center justify-between flex-wrap gap-6">
        <div className="space-y-2">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[hsl(var(--muted-foreground))] hover:text-primary-500 transition-colors">
            <ArrowLeft className="w-3 h-3" /> Assessment Metrics
          </button>
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-primary-600 rounded-[1.25rem] flex items-center justify-center text-white font-black text-xl shadow-glow">
                {result.student?.name?.charAt(0) || '?'}
             </div>
             <div>
                <h1 className="text-3xl font-black text-[hsl(var(--foreground))] tracking-tight font-display">{result.student?.name}</h1>
                <p className="text-[hsl(var(--muted-foreground))] text-[10px] font-black uppercase tracking-[0.2em]">{result.exam?.title}</p>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
           {/* Current Score Pill */}
           <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl px-6 py-3 flex items-center gap-4 shadow-sm">
              <Trophy className={`w-5 h-5 ${result.passed ? 'text-emerald-500' : 'text-rose-500'}`} />
              <div>
                 <p className={`text-xl font-black ${result.passed ? 'text-emerald-500' : 'text-rose-500'}`}>{result.score}%</p>
                 <p className="text-[8px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Protocol Grade</p>
              </div>
           </div>
           
           <button 
             onClick={saveGrades} 
             disabled={saving}
             className="btn-primary h-14 !px-10 shadow-glow disabled:opacity-50 flex items-center gap-3 transition-all active:scale-95"
           >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Save Assessment
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
         {/* Questions Column */}
         <div className="lg:col-span-2 space-y-8">
            {examQuestions.map((q: any, i: number) => {
               const studentAns = studentAnswers.find((a: any) => a.questionId.toString() === q._id.toString());
               const isEssay = q.type === 'essay';
               const currentGrade = grades[q._id];
               
               return (
                  <div key={q._id} className={`bg-[hsl(var(--card))] rounded-[2rem] border overflow-hidden shadow-sm transition-all duration-300 ${isEssay ? 'border-amber-500/20' : 'border-[hsl(var(--border))]'}`}>
                     {/* Header */}
                     <div className={`px-8 py-5 border-b flex items-center justify-between ${isEssay ? 'bg-amber-500/5 border-amber-500/10' : 'bg-[hsl(var(--muted))]/30 border-[hsl(var(--border))]'}`}>
                        <div className="flex items-center gap-3">
                           <span className="w-8 h-8 bg-[hsl(var(--muted))] rounded-lg flex items-center justify-center text-[10px] font-black text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))]">
                              {i + 1}
                           </span>
                           <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md border ${isEssay ? 'bg-amber-100 text-amber-700 border-amber-200' : 'bg-blue-100 text-blue-700 border-blue-200'}`}>
                              {isEssay ? '✍ Essay Node' : '☑ Logical Selector'}
                           </span>
                        </div>
                        <div className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">
                           Value: {q.points || 1} Unit
                        </div>
                     </div>

                     <div className="p-8 space-y-6">
                        {/* Question Media */}
                        {q.questionImage && (
                           <div className="relative aspect-video rounded-2xl overflow-hidden border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/20">
                              <Image src={q.questionImage} alt="Tactical Stimulus" fill className="object-contain p-4" unoptimized />
                           </div>
                        )}

                        {/* Question Content */}
                        <div className="space-y-2">
                           <p className="text-lg font-bold text-[hsl(var(--foreground))] leading-relaxed">{q.questionText}</p>
                           {!isEssay && q.options && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4">
                                 {q.options.map((opt: string, idx: number) => {
                                    const isCorrect = idx === q.correctOptionIndex;
                                    const isSelected = idx === studentAns?.selectedOptionIndex;
                                    return (
                                       <div 
                                         key={idx} 
                                         className={`p-4 rounded-xl border-2 flex items-center gap-3 transition-all ${
                                            isCorrect 
                                               ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600' 
                                               : isSelected && !isCorrect 
                                                  ? 'border-rose-500/30 bg-rose-500/5 text-rose-600'
                                                  : 'border-[hsl(var(--border))] bg-[hsl(var(--muted))]/20 opacity-60'
                                         }`}
                                       >
                                          <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[9px] font-black border ${
                                             isCorrect ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))]'
                                          }`}>
                                             {String.fromCharCode(65 + idx)}
                                          </div>
                                          <span className="text-xs font-bold">{opt}</span>
                                          {isCorrect && <CheckCircle2 className="w-4 h-4 ml-auto" />}
                                          {isSelected && !isCorrect && <XCircle className="w-4 h-4 ml-auto" />}
                                       </div>
                                    );
                                 })}
                              </div>
                           )}
                        </div>

                        {/* Student Response */}
                        <div className="space-y-4 pt-6 border-t border-[hsl(var(--border))]">
                           <div className="flex items-center gap-2">
                              <Info className="w-4 h-4 text-primary-500" />
                              <span className="text-[10px] font-black uppercase tracking-widest text-[hsl(var(--muted-foreground))]">Detected Response</span>
                           </div>
                           
                           {isEssay ? (
                              <div className="bg-[hsl(var(--muted))]/30 border-2 border-[hsl(var(--border))] rounded-2xl p-6 text-sm font-medium leading-relaxed text-[hsl(var(--foreground))] min-h-[100px]">
                                 {studentAns?.essayAnswer || <span className="italic opacity-40">No response data intercepted.</span>}
                              </div>
                           ) : (
                              <div className="p-4 rounded-xl bg-[hsl(var(--muted))]/30 border border-[hsl(var(--border))] flex items-center gap-4">
                                 {studentAns?.selectedOptionIndex !== undefined && studentAns.selectedOptionIndex !== -1 ? (
                                    <>
                                       <div className={`px-3 py-1 rounded-md text-xs font-black border ${studentAns.isCorrect ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-rose-500/10 text-rose-600 border-rose-500/20'}`}>
                                          Option {String.fromCharCode(65 + studentAns.selectedOptionIndex)}
                                       </div>
                                       <span className={`text-xs font-bold ${studentAns.isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                                          {studentAns.isCorrect ? '✓ Verification Successful' : '✗ Protocol Deficit'}
                                       </span>
                                    </>
                                 ) : (
                                    <span className="text-xs font-bold text-rose-500 italic">No selection intercepted.</span>
                                 )}
                              </div>
                           )}
                        </div>

                        {/* Grading Controls (Only for Essay or override) */}
                        {isEssay && (
                           <div className="space-y-6 pt-6 border-t border-[hsl(var(--border))] bg-amber-500/5 -mx-8 -mb-8 p-8">
                              <div className="flex items-center justify-between">
                                 <h4 className="text-xs font-black uppercase tracking-widest text-amber-700">Grading Parameters</h4>
                                 <div className="flex items-center gap-2">
                                    <button 
                                      onClick={() => handleQuickGrade(q._id, q.points || 1, true)}
                                      className="px-3 py-1.5 bg-emerald-500 text-white text-[9px] font-black uppercase rounded-lg shadow-sm hover:translate-y-[-1px] transition-all"
                                    >
                                       Quick Full Mark
                                    </button>
                                    <button 
                                      onClick={() => handleQuickGrade(q._id, 0, false)}
                                      className="px-3 py-1.5 bg-rose-500 text-white text-[9px] font-black uppercase rounded-lg shadow-sm hover:translate-y-[-1px] transition-all"
                                    >
                                       Quick Zero
                                    </button>
                                 </div>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                 <div className="space-y-2">
                                    <label className="text-[9px] font-black uppercase text-amber-800 tracking-wider">Score Value</label>
                                    <div className="relative">
                                       <input 
                                          type="number" 
                                          min={0} 
                                          max={q.points || 1}
                                          value={currentGrade?.pointsEarned ?? 0}
                                          onChange={(e) => handleGradeChange(q._id, 'pointsEarned', parseFloat(e.target.value))}
                                          className="w-full h-12 bg-white border border-amber-200 rounded-xl px-4 text-sm font-bold focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition-all"
                                       />
                                       <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-amber-500 opacity-40">/ {q.points || 1}</span>
                                    </div>
                                 </div>
                                 
                                 <div className="col-span-2 space-y-2">
                                    <label className="text-[9px] font-black uppercase text-amber-800 tracking-wider">Validation State</label>
                                    <div className="flex gap-3">
                                       <button 
                                         onClick={() => handleGradeChange(q._id, 'isCorrect', true)}
                                         className={`flex-1 h-12 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest transition-all ${currentGrade?.isCorrect ? 'bg-emerald-500 border-emerald-500 text-white shadow-glow' : 'bg-white border-amber-200 text-amber-700 hover:border-emerald-500/50'}`}
                                       >
                                          Pass
                                       </button>
                                       <button 
                                         onClick={() => handleGradeChange(q._id, 'isCorrect', false)}
                                         className={`flex-1 h-12 rounded-xl border-2 font-black text-[10px] uppercase tracking-widest transition-all ${!currentGrade?.isCorrect ? 'bg-rose-500 border-rose-500 text-white shadow-glow' : 'bg-white border-amber-200 text-amber-700 hover:border-rose-500/50'}`}
                                       >
                                          Fail
                                       </button>
                                    </div>
                                 </div>
                              </div>
                           </div>
                        )}
                     </div>
                  </div>
               );
            })}
         </div>

         {/* Info Column */}
         <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-8">
            <div className="bg-[hsl(var(--card))] rounded-[2.5rem] border border-[hsl(var(--border))] shadow-premium p-8 space-y-8">
               <h3 className="text-sm font-black uppercase tracking-widest text-[hsl(var(--foreground))]">Session Telemetry</h3>
               
               <div className="space-y-6">
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-[hsl(var(--muted))] rounded-xl flex items-center justify-center text-[hsl(var(--muted-foreground))]">
                        <Calendar className="w-5 h-5" />
                     </div>
                     <div>
                        <p className="text-[8px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Submission Time</p>
                        <p className="text-xs font-bold text-[hsl(var(--foreground))]">{result.completedAt ? new Date(result.completedAt).toLocaleString() : 'N/A'}</p>
                     </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-[hsl(var(--muted))] rounded-xl flex items-center justify-center text-[hsl(var(--muted-foreground))]">
                        <HelpCircle className="w-5 h-5" />
                     </div>
                     <div>
                        <p className="text-[8px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Attempt Number</p>
                        <p className="text-xs font-bold text-[hsl(var(--foreground))]">{result.attemptNumber || 1}</p>
                     </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-[hsl(var(--muted))] rounded-xl flex items-center justify-center text-[hsl(var(--muted-foreground))]">
                        <Eye className="w-5 h-5" />
                     </div>
                     <div>
                        <p className="text-[8px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Violations Detected</p>
                        <p className={`text-xs font-bold ${result.violations?.length > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                           {result.violations?.length || 0} Incident{result.violations?.length !== 1 ? 's' : ''}
                        </p>
                     </div>
                  </div>
               </div>

               <div className="pt-8 border-t border-[hsl(var(--border))] space-y-4">
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] font-black uppercase text-[hsl(var(--muted-foreground))] tracking-wider">Raw Units Earned</span>
                     <span className="text-sm font-black text-[hsl(var(--foreground))]">{result.earnedPoints || 0} / {result.totalPoints || 0}</span>
                  </div>
                  <div className="w-full h-2 bg-[hsl(var(--muted))] rounded-full overflow-hidden border border-[hsl(var(--border))]">
                     <div 
                        className={`h-full bg-primary-500 shadow-glow transition-all duration-1000`} 
                        style={{ width: `${result.score}%` }} 
                     />
                  </div>
               </div>
            </div>
            
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-[2rem] p-6 flex flex-col items-center gap-4 text-center">
               <Trophy className="w-10 h-10 text-amber-600 opacity-30" />
               <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest leading-relaxed">
                  Finalizing this assessment will update the student&apos;s global progress and reflect on their personal performance node.
               </p>
            </div>
         </div>
      </div>
    </div>
  );
}
