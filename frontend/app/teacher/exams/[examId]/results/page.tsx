'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { 
  BarChart, ArrowLeft, Loader2, User, Trophy, 
  Calendar, CheckCircle2, ChevronRight, AlertTriangle, Search, Filter 
} from 'lucide-react';
import api from '@/src/api/axios';

export default function ExamResultsPage() {
  const router = useRouter();
  const params = useParams();
  const examId = params.examId as string;

  const [results, setResults] = useState<any[]>([]);
  const [exam, setExam] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function fetchData() {
      try {
        const [resultsRes, examRes]: any = await Promise.all([
          api.get(`/results/exam/${examId}/all`),
          api.get(`/exams/${examId}`)
        ]);
        
        setResults(resultsRes.data?.results || []);
        setExam(examRes.data?.exam || null);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch assessment data');
      } finally {
        setLoading(false);
      }
    }
    if (examId) fetchData();
  }, [examId]);

  const filteredResults = results.filter(r => 
    r.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.student?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[hsl(var(--muted-foreground))]">Retrieving Assessment Node Data...</p>
      </div>
    );
  }

  if (error || !exam) {
    return (
      <div className="max-w-2xl mx-auto py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-rose-500/10 text-rose-500 rounded-[2rem] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-[hsl(var(--foreground))]">Access Denied or Not Found</h2>
        <p className="text-[hsl(var(--muted-foreground))] font-medium">{error || "The assessment module could not be located."}</p>
        <button onClick={() => router.back()} className="btn-secondary !px-10">Return to Command Center</button>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      <div className="flex items-center justify-between flex-wrap gap-6">
        <div className="space-y-2">
          <button onClick={() => router.back()} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[hsl(var(--muted-foreground))] hover:text-primary-500 transition-colors">
            <ArrowLeft className="w-3 h-3" /> Back to Assessment
          </button>
          <h1 className="text-4xl font-black text-[hsl(var(--foreground))] tracking-tight font-display">Performance Metrics</h1>
          <p className="text-[hsl(var(--muted-foreground))] text-sm font-bold uppercase tracking-[0.2em]">{exam.title}</p>
        </div>
        
        <div className="flex items-center gap-4">
           {/* Stats summary */}
           <div className="hidden lg:flex items-center gap-6 pr-6 border-r border-[hsl(var(--border))]">
              <div className="text-right">
                 <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Total Attempts</p>
                 <p className="text-xl font-black text-[hsl(var(--foreground))]">{results.length}</p>
              </div>
              <div className="text-right">
                 <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Avg Score</p>
                 <p className="text-xl font-black text-emerald-500">
                    {results.length > 0 ? (results.reduce((s, r) => s + r.score, 0) / results.length).toFixed(1) : '0'}%
                 </p>
              </div>
           </div>
           
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(var(--muted-foreground))] group-focus-within:text-primary-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search Student..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 pr-6 h-14 w-64 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 outline-none transition-all"
              />
           </div>
        </div>
      </div>

      <div className="bg-[hsl(var(--card))] rounded-[2.5rem] border border-[hsl(var(--border))] shadow-premium overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]/30">
                <th className="px-8 py-6 text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Student Identity</th>
                <th className="px-8 py-6 text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Performance</th>
                <th className="px-8 py-6 text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest text-center">Outcome</th>
                <th className="px-8 py-6 text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Temporal Stamp</th>
                <th className="px-8 py-6 text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {filteredResults.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center">
                    <div className="max-w-xs mx-auto space-y-4">
                      <div className="w-16 h-16 bg-[hsl(var(--muted))] rounded-2xl flex items-center justify-center mx-auto text-[hsl(var(--muted-foreground))] opacity-30">
                        <User className="w-8 h-8" />
                      </div>
                      <p className="text-sm font-bold text-[hsl(var(--muted-foreground))]">No evaluation data intercepted in current range.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredResults.map((res: any) => (
                  <tr key={res._id} className="hover:bg-[hsl(var(--muted))]/20 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary-500/10 text-primary-600 flex items-center justify-center font-black text-xs">
                          {res.student?.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-black text-[hsl(var(--foreground))]">{res.student?.name || 'Unknown Subject'}</p>
                          <p className="text-[10px] font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-tight">{res.student?.level || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                       <div className="space-y-1.5 flex flex-col justify-center">
                          <div className="flex items-center justify-between w-32">
                             <span className="text-[10px] font-black uppercase text-[hsl(var(--muted-foreground))]">Node Score</span>
                             <span className={`text-xs font-black ${res.score >= (exam.passingScore || 50) ? 'text-emerald-500' : 'text-rose-500'}`}>{res.score}%</span>
                          </div>
                          <div className="w-32 h-1.5 bg-[hsl(var(--muted))] rounded-full overflow-hidden border border-[hsl(var(--border))]">
                             <div 
                                className={`h-full transition-all duration-1000 ${res.score >= (exam.passingScore || 50) ? 'bg-emerald-500' : 'bg-rose-500'}`} 
                                style={{ width: `${res.score}%` }} 
                             />
                          </div>
                       </div>
                    </td>
                    <td className="px-8 py-6 text-center">
                       {res.passed ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                             <CheckCircle2 className="w-3 h-3" /> Qualified
                          </span>
                       ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10px] font-black uppercase tracking-widest border border-rose-500/20">
                             <AlertTriangle className="w-3 h-3" /> Insufficient
                          </span>
                       )}
                    </td>
                    <td className="px-8 py-6 text-sm font-bold text-[hsl(var(--muted-foreground))]">
                       <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 opacity-50" />
                          {res.completedAt ? new Date(res.completedAt).toLocaleString() : 'Active...'}
                       </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <Link 
                         href={`/teacher/results/${res._id}/grade`}
                         className="inline-flex items-center justify-center w-10 h-10 bg-[hsl(var(--muted))] hover:bg-primary-500 text-[hsl(var(--muted-foreground))] hover:text-white rounded-xl transition-all shadow-sm active:scale-95"
                       >
                          <ChevronRight className="w-5 h-5" />
                       </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
