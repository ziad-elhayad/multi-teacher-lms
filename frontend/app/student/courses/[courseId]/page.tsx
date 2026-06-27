import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import LessonCard from '@/components/lessons/LessonCard';
import { ChevronRight, School, Book, FileText, Download, Play, Layers, Award, Sparkles } from 'lucide-react';
import api from '@/src/api/axios';

interface Props { params: { courseId: string } }

async function fetchCourse(courseId: string, token?: string) {
  try {
    const res: any = await api.get(`/courses/${courseId}`, {
      headers: token ? { Cookie: `jwt=${token}` } : {},
    });
    return res.data?.course ?? null;
  } catch (error) {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await fetchCourse(params.courseId);
  if (!course) return { title: 'Module Not Detected' };
  return {
    title: `${course.title} | Academy Catalog`,
    description: course.description.slice(0, 160),
  };
}

export default async function CourseDetailPage({ params }: Props) {
  const token = cookies().get('jwt')?.value;
  const course = await fetchCourse(params.courseId, token);
  if (!course) notFound();

  return (
    <div className="space-y-12 animate-fade-in pb-20 max-w-6xl mx-auto">
      {/* ── High-Fidelity Header ─────────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-[3.5rem] bg-slate-900 border border-slate-800 shadow-2xl">
         {/* Background Glow */}
         <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-600/20 blur-[120px] -z-0 pointer-events-none" />
         <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-emerald-600/10 blur-[100px] -z-0 pointer-events-none" />
         
         <div className="relative z-10 p-10 md:p-14">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
               <div className="space-y-6 flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                     <span className="px-4 py-1.5 bg-primary-600 border border-primary-500 text-white text-[9px] font-black uppercase tracking-widest rounded-xl shadow-glow">
                        Module Type: {course.category}
                     </span>
                     <span className="px-4 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 text-white text-[9px] font-black uppercase tracking-widest rounded-xl">
                        Path: {course.level}
                     </span>
                  </div>
                  
                  <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight font-display">
                     {course.title}
                  </h1>
                  
                  <p className="max-w-2xl text-lg text-slate-300 font-bold leading-relaxed line-clamp-3 opacity-90">
                     {course.description}
                  </p>
                  
                  <div className="flex items-center gap-8 py-6 border-t border-white/10">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
                           <School className="w-5 h-5 text-primary-400" />
                        </div>
                        <div>
                           <p className="text-[8px] font-black text-white/40 uppercase tracking-widest leading-none mb-1">Lead Instructor</p>
                           <p className="text-xs font-black text-white uppercase tracking-widest">{course.teacher?.name}</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
                           <Layers className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                           <p className="text-[8px] font-black text-white/40 uppercase tracking-widest leading-none mb-1">Structural Depth</p>
                           <p className="text-xs font-black text-white uppercase tracking-widest">{course.lessons?.length || 0} Lessons</p>
                        </div>
                     </div>
                  </div>
               </div>
               
               <div className="shrink-0">
                  <div className="w-20 h-20 bg-primary-600 rounded-[2rem] flex items-center justify-center text-white shadow-glow group hover:scale-110 transition-transform">
                     <Play className="w-8 h-8 ml-1" />
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* ── Program Curriculum ────────────────────────────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-8 px-2">
          <div className="flex items-center gap-4">
             <div className="w-10 h-10 bg-primary-600/10 text-primary-600 rounded-xl flex items-center justify-center border border-primary-500/20">
                <Book className="w-5 h-5" />
             </div>
             <h2 className="text-2xl font-black text-[hsl(var(--foreground))] tracking-tight font-display uppercase">Structural Matrix</h2>
          </div>
          <span className="px-4 py-2 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] text-[10px] font-black uppercase tracking-widest rounded-full border border-[hsl(var(--border))]">
             {course.lessons?.length || 0} Layer Codes
          </span>
        </div>

        {course.lessons?.length === 0 ? (
          <div className="p-24 text-center bg-[hsl(var(--card))] rounded-[3.5rem] border border-[hsl(var(--border))] shadow-premium">
            <Sparkles className="w-16 h-16 text-primary-500 opacity-20 mx-auto mb-6" />
            <p className="text-[hsl(var(--foreground))] font-black text-2xl font-display uppercase">Transmission Offline</p>
            <p className="text-[hsl(var(--muted-foreground))] text-sm font-bold mt-2 font-mono uppercase tracking-widest opacity-60">The curriculum matrix is being synchronized by the instructor.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {course.lessons?.map((lesson: any) => (
              <LessonCard
                key={lesson._id}
                lesson={{
                  ...lesson,
                  courseId: course._id
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── Tactical Materials ────────────────────────────────────────────────────────── */}
      {course.materials?.length > 0 && (
        <section className="animate-fade-in-up">
           <div className="flex items-center gap-4 mb-8 px-2">
             <div className="w-10 h-10 bg-rose-500/10 text-rose-600 rounded-xl flex items-center justify-center border border-rose-500/20">
                <Award className="w-5 h-5" />
             </div>
             <h2 className="text-2xl font-black text-[hsl(var(--foreground))] tracking-tight font-display uppercase">Academic Assets</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {course.materials?.map((mat: any) => (
              <div
                key={mat._id}
                className="bg-[hsl(var(--card))] p-6 rounded-[2.5rem] flex flex-col sm:flex-row items-center gap-6 border border-[hsl(var(--border))] hover:border-primary-500/30 transition-all duration-500 group shadow-premium hover:shadow-xl hover:-translate-y-1"
              >
                <div className="w-14 h-14 bg-rose-500/10 text-rose-600 rounded-2xl flex items-center justify-center shrink-0 border border-rose-500/20 group-hover:bg-rose-500 transition-colors group-hover:text-white group-hover:rotate-6">
                   <FileText className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0 text-center sm:text-left">
                  <p className="font-black text-[hsl(var(--foreground))] text-lg truncate font-display group-hover:text-primary-600 transition-colors uppercase tracking-tight">{mat.title}</p>
                  <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] mt-1 uppercase tracking-widest opacity-60">Encrypted Data Signal • {mat.fileType || 'PDF'}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
                  <Link
                    href={`/pdf-viewer?url=${encodeURIComponent(`/api/v1/courses/${course._id}/materials/${mat._id}/download`)}&title=${encodeURIComponent(mat.title || 'Material PDF')}`}
                    target="_blank"
                    className="flex-1 sm:flex-none h-11 px-6 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-glow active:scale-95"
                  >
                    Authorize
                  </Link>
                  <a
                    href={`/api/v1/courses/${course._id}/materials/${mat._id}/download`}
                    className="h-11 w-11 bg-[hsl(var(--muted))] border border-[hsl(var(--border))] rounded-xl flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-primary-600 hover:border-primary-500/30 transition-all active:scale-90"
                    download
                  >
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
