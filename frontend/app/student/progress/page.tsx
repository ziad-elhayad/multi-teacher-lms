import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Clock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'My Progress',
  description: 'Track your learning progress across all enrolled English courses.',
};

import api from '@/src/api/axios';

async function fetchProgress(token: string) {
  try {
    const [p, r]: any = await Promise.all([
      api.get('/progress/overview', { headers: { Cookie: `jwt=${token}` } }),
      api.get('/results/my',         { headers: { Cookie: `jwt=${token}` } }),
    ]);
    return { progresses: p.data?.progresses ?? [], results: r.data?.results ?? [] };
  } catch (error) {
    return { progresses: [], results: [] };
  }
}

export default async function ProgressPage() {
  const token = cookies().get('jwt')?.value;
  if (!token) redirect('/login');

  const { progresses, results } = await fetchProgress(token);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="page-title">My Progress</h1>
        <p className="text-[hsl(var(--muted-foreground))] text-sm mt-1 font-medium">Track your learning journey across all courses</p>
      </div>

      {/* Course Progress */}
      <section>
        <h2 className="section-title mb-4">Course Completion</h2>
        {progresses.length === 0 ? (
          <div className="bg-[hsl(var(--card))] rounded-[2.5rem] border border-[hsl(var(--border))] p-10 text-center shadow-premium">
            <p className="text-3xl mb-3">📊</p>
            <p className="text-[hsl(var(--muted-foreground))] font-bold">No enrolled courses yet.</p>
            <Link href="/student/courses" className="btn-primary mt-6 inline-flex px-8">Browse Courses</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {progresses.map((p: any) => {
              const pct = p.completionPercentage ?? 0;
              return (
                <div key={p._id} className="bg-[hsl(var(--card))] rounded-[2rem] border border-[hsl(var(--border))] p-6 shadow-sm">
                  <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                    <div>
                      <h3 className="font-black text-[hsl(var(--foreground))] text-lg">{p.course?.title}</h3>
                      <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-1">
                        {p.course?.level} · {p.course?.category}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {p.isCompleted
                        ? <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black rounded-lg border border-emerald-500/20 uppercase tracking-widest">Completed 🎉</span>
                        : <span className="px-3 py-1 bg-primary-500/10 text-primary-600 dark:text-primary-400 text-[10px] font-black rounded-lg border border-primary-500/20 uppercase tracking-widest">In Progress</span>}
                      <Link href={`/student/courses/${p.course?._id}`} className="btn-secondary text-[10px] uppercase tracking-widest font-black px-4 py-2">
                        Continue →
                      </Link>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-3 bg-[hsl(var(--muted))] rounded-full overflow-hidden border border-[hsl(var(--border))]">
                      <div
                        className="h-full rounded-full transition-all duration-1000 shadow-glow"
                        style={{
                          width: `${pct}%`,
                          background: pct === 100
                            ? 'linear-gradient(90deg, #10b981, #059669)'
                            : 'linear-gradient(90deg, hsl(var(--primary)), #a855f7)',
                        }}
                      />
                    </div>
                    <span className="text-sm font-black text-[hsl(var(--foreground))] w-10 text-right shrink-0">{pct}%</span>
                  </div>

                  {/* Stats row */}
                  <div className="flex items-center gap-6 mt-5 text-[10px] font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest">
                    <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {p.completedLessons?.length ?? 0} lessons completed</span>
                    <span className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-primary-500" /> {p.downloadedMaterials?.length ?? 0} materials stored</span>
                    {p.lastAccessed && (
                      <span className="flex items-center gap-1.5 ml-auto opacity-50"><Clock className="w-3 h-3" /> Played {new Date(p.lastAccessed).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Exam History */}
      <section>
        <h2 className="section-title mb-6 px-1">Academic Records</h2>
        {results.length === 0 ? (
          <div className="bg-[hsl(var(--card))] rounded-[2rem] border border-[hsl(var(--border))] p-8 text-center text-[hsl(var(--muted-foreground))] text-sm font-medium">
            No academic records yet. Complete an assessment to see your scores here.
          </div>
        ) : (
          <div className="bg-[hsl(var(--card))] rounded-[2.5rem] border border-[hsl(var(--border))] shadow-premium overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[hsl(var(--muted))]/50 border-b border-[hsl(var(--border))]">
                    <th className="text-left px-8 py-5 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">Assessment</th>
                    <th className="text-left px-8 py-5 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">Module</th>
                    <th className="text-left px-8 py-5 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">Performance</th>
                    <th className="text-left px-8 py-5 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">Credential</th>
                    <th className="text-left px-8 py-5 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[hsl(var(--border))]">
                  {results.map((r: any) => (
                    <tr key={r._id} className="hover:bg-[hsl(var(--muted))]/30 transition-colors group">
                      <td className="px-8 py-5 font-black text-[hsl(var(--foreground))] text-base group-hover:text-primary-600 transition-colors">{r.exam?.title ?? 'Academy Exam'}</td>
                      <td className="px-8 py-5 text-[hsl(var(--muted-foreground))] font-bold">{r.course?.title ?? '—'}</td>
                      <td className="px-8 py-5">
                        <span className={`text-lg font-black tracking-tighter ${r.score >= 80 ? 'text-emerald-600' : r.score >= 60 ? 'text-primary-600' : 'text-rose-600'}`}>
                          {r.score}%
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        {r.passed 
                          ? <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-600 text-[9px] font-black rounded-md border border-emerald-500/20 uppercase tracking-widest">DISTINCTION</span> 
                          : <span className="px-2.5 py-1 bg-rose-500/10 text-rose-600 text-[9px] font-black rounded-md border border-rose-500/20 uppercase tracking-widest">RESIT REQUIRED</span>}
                      </td>
                      <td className="px-8 py-5 text-[hsl(var(--muted-foreground))] font-mono text-[10px] font-bold">
                        {new Date(r.completedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
