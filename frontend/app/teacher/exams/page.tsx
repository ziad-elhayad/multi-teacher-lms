import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Trophy, Plus, FileText, Activity } from 'lucide-react';
import type { Exam } from '@/types';
import TeacherExamCard from '@/components/exams/TeacherExamCard';

export const metadata: Metadata = {
  title: 'Examination Protocol | Mr Abdallah Elhayad',
  description: 'Manage academic assessments and proctoring parameters.',
};

export const dynamic = 'force-dynamic';

import api from '@/src/api/axios';
import { getServerAuthUser } from '@/lib/server/auth';

async function fetchExams(token: string) {
  try {
    const res: any = await api.get('/exams', {
      headers: { Cookie: `jwt=${token}` },
    });
    return res.data?.exams || [];
  } catch (error) {
    return [];
  }
}

export default async function TeacherExamsPage() {
  const token = cookies().get('jwt')?.value;
  if (!token) redirect('/login');

  const user = await getServerAuthUser();
  const exams = await fetchExams(token);

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      <div className="flex items-center justify-between flex-wrap gap-6">
        <div>
          <h1 className="text-4xl font-black text-[hsl(var(--foreground))] tracking-tight font-display">Assessment Protocols</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1 text-sm font-bold uppercase tracking-[0.2em]">Managing {exams.length} Diagnostic Node{exams.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/teacher/exams/new" className="btn-primary flex items-center gap-3 !px-8 h-14 shadow-glow">
          <Plus className="w-5 h-5" /> Initialize Assessment
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
         <div className="p-6 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[2rem] flex items-center gap-5 shadow-sm">
            <div className="w-12 h-12 bg-primary-500/10 text-primary-600 rounded-xl flex items-center justify-center">
               <FileText className="w-6 h-6" />
            </div>
            <div>
               <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Active Exams</p>
               <p className="text-xl font-black text-[hsl(var(--foreground))]">{exams.length}</p>
            </div>
         </div>
         <div className="p-6 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[2rem] flex items-center gap-5 shadow-sm">
            <div className="w-12 h-12 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center">
               <Trophy className="w-6 h-6" />
            </div>
            <div>
               <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Avg Passing Rate</p>
               <p className="text-xl font-black text-[hsl(var(--foreground))]">0.0%</p>
            </div>
         </div>
         <div className="p-6 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[2rem] flex items-center gap-5 shadow-sm">
            <div className="w-12 h-12 bg-amber-500/10 text-amber-600 rounded-xl flex items-center justify-center">
               <Activity className="w-6 h-6" />
            </div>
            <div>
               <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest">Recent Activity</p>
               <p className="text-xl font-black text-[hsl(var(--foreground))]">0 Today</p>
            </div>
         </div>
      </div>

      {exams.length === 0 ? (
        <div className="bg-[hsl(var(--card))] rounded-[3.5rem] border border-[hsl(var(--border))] shadow-premium p-24 text-center">
          <div className="w-24 h-24 bg-[hsl(var(--muted))] rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 text-primary-500 opacity-20">
            <Trophy className="w-12 h-12" />
          </div>
          <h3 className="text-2xl font-black text-[hsl(var(--foreground))] mb-3 font-display">Repository Void</h3>
          <p className="text-[hsl(var(--muted-foreground))] text-base max-w-sm mx-auto font-medium mb-10 leading-relaxed">
            No diagnostic tools detected in current workspace. Initialize your first evaluation module to begin academic tracking.
          </p>
          <Link href="/teacher/exams/new" className="btn-primary px-10">Deploy Protocol</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {exams.map((exam: any) => (
            <TeacherExamCard key={exam._id} exam={exam} />
          ))}
        </div>
      )}
    </div>
  );
}
