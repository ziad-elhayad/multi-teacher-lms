import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Trophy, Activity, Target, ShieldCheck } from 'lucide-react';
import api from '@/src/api/axios';
import ExamListItem from '@/components/exams/ExamListItem';

export const metadata: Metadata = {
  title: 'Diagnostic Protocols | Mr Abdallah Elhayad',
  description: 'Participate in secure academic evaluations and track your linguistic growth.',
};

async function fetchExamsAndUser(token: string) {
  try {
    const [examsRes, userRes, resultsRes]: any = await Promise.all([
      api.get('/exams', { headers: { Cookie: `jwt=${token}` } }),
      api.get('/auth/me', { headers: { Cookie: `jwt=${token}` } }),
      api.get('/results/my', { headers: { Cookie: `jwt=${token}` } }),
    ]);

    const user = userRes.data?.user ?? null;
    const exams = examsRes.data?.exams ?? [];
    const results = resultsRes.data?.results ?? [];

    const attemptCounts = results.reduce((acc: Record<string, number>, r: any) => {
      const eid = r.exam?._id || r.exam;
      if (!eid) return acc;
      acc[eid] = (acc[eid] || 0) + 1;
      return acc;
    }, {});

    return { exams, user, attemptCounts };
  } catch {
    return { exams: [], user: null, attemptCounts: {} as Record<string, number> };
  }
}

export default async function StudentExamsPage() {
  const token = cookies().get('jwt')?.value;
  if (!token) redirect('/login');

  const { exams, user, attemptCounts } = await fetchExamsAndUser(token);

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-[hsl(var(--border))] pb-10">
        <div>
          <h1 className="text-4xl font-black text-[hsl(var(--foreground))] tracking-tight font-display">Diagnostic Protocols</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-2 text-sm font-bold uppercase tracking-[0.2em]">Secure Session: <span className="text-primary-500 font-black">Authorized</span> • Status: <span className="text-emerald-500 font-black">Ready</span></p>
        </div>
        
        <div className="flex items-center gap-6">
            <div className="hidden lg:flex flex-col items-end">
               <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest leading-none mb-1.5">Assigned Level</p>
               <p className="text-sm font-black text-[hsl(var(--foreground))] uppercase tracking-widest leading-none">{user?.level || 'Academic Standard'}</p>
            </div>
            <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center text-white shadow-glow animate-pulse-slow">
               <Target className="w-7 h-7" />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <div className="p-6 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[2rem] flex items-center gap-4 shadow-sm group hover:scale-[1.02] transition-all">
            <div className="w-12 h-12 bg-primary-500/10 text-primary-600 rounded-xl flex items-center justify-center border border-primary-500/20 group-hover:bg-primary-600 group-hover:text-white transition-colors">
               <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
               <p className="text-[8px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1 leading-none">Security Status</p>
               <p className="text-xs font-black text-[hsl(var(--foreground))] uppercase tracking-widest leading-none">Encrypted</p>
            </div>
         </div>
         <div className="p-6 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[2rem] flex items-center gap-4 shadow-sm group hover:scale-[1.02] transition-all">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center border border-emerald-500/20 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
               <Activity className="w-6 h-6" />
            </div>
            <div>
               <p className="text-[8px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1 leading-none">Active Matrix</p>
               <p className="text-xs font-black text-[hsl(var(--foreground))] uppercase tracking-widest leading-none">{exams.length} Diagnostic Elements</p>
            </div>
         </div>
      </div>

      {exams.length === 0 ? (
        <div className="bg-[hsl(var(--card))] rounded-[3.5rem] p-24 text-center border border-[hsl(var(--border))] shadow-premium">
          <div className="w-24 h-24 bg-[hsl(var(--muted))] rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 text-primary-500 opacity-20">
            <Trophy className="w-12 h-12" />
          </div>
          <h3 className="text-3xl font-black text-[hsl(var(--foreground))] mb-3 tracking-tight font-display uppercase">Protocol Void</h3>
          <p className="text-[hsl(var(--muted-foreground))] text-base max-w-md mx-auto font-medium leading-relaxed">
            No secure assessments are currently broadcasting to your terminal. Authenticate with your course instructors for next-phase deployment.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {exams.map((exam: any) => (
            <ExamListItem
              key={exam._id}
              courseId={exam.course?._id || exam.course}
              exam={exam}
              attemptCount={attemptCounts?.[exam._id] || 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
