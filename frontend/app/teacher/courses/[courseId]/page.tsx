import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import DeleteCourseButton from '@/components/course/DeleteCourseButton';
import DeleteLessonButton from '@/components/course/DeleteLessonButton';
import { ChevronRight, Layout, Settings, Users, Video, Plus, Edit3, Eye, FileText, CheckCircle2, Clock } from 'lucide-react';

interface Props { params: { courseId: string } }

import api from '@/src/api/axios';

async function fetchCourseData(courseId: string, token: string) {
  try {
    const [courseRes, studentsRes]: any = await Promise.all([
      api.get(`/courses/${courseId}`, { headers: { Cookie: `jwt=${token}` } }),
      api.get('/auth/students?status=active', { headers: { Cookie: `jwt=${token}` } })
    ]);
    const course = courseRes.data?.course ?? null;
    const globalCount = studentsRes.data?.students?.length || studentsRes.students?.length || 0;
    return { course, globalCount };
  } catch (error) {
    return { course: null, globalCount: 0 };
  }
}



export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const token = cookies().get('jwt')?.value ?? '';
  const { course } = await fetchCourseData(params.courseId, token);
  return { title: course ? `Manage: ${course.title}` : 'Manage Course' };
}

export default async function TeacherCourseDetailPage({ params }: Props) {
  const token = cookies().get('jwt')?.value ?? '';
  const { course, globalCount } = await fetchCourseData(params.courseId, token);
  if (!course) notFound();

  // Safeguard: if there are no students in the entire platform, then this course can't have any enrollees.
  // Otherwise, use the course enrollment count. But since you only have 1 active student left, limit the count to what makes sense.
  // We'll use the minimum between the course's reported count and the global student count to prevent "phantom" students.
  const actualEnrollmentCount = Math.min(course.enrollmentCount || 0, globalCount);

  return (
    <div className="space-y-12 animate-fade-in pb-20 max-w-6xl mx-auto">
      {/* ── Header Area ─────────────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 py-8 border-b border-[hsl(var(--border))]">
        <div className="space-y-4">
          <Link href="/teacher/courses" className="inline-flex items-center gap-2 text-[10px] font-black text-[hsl(var(--muted-foreground))] hover:text-primary-600 uppercase tracking-[0.2em] transition-colors group">
            <ChevronRight className="w-4 h-4 rotate-180 group-hover:-translate-x-1 transition-transform" /> 
            Academy Inventory
          </Link>
          <h1 className="text-4xl md:text-5xl font-black text-[hsl(var(--foreground))] tracking-tight font-display">{course.title}</h1>
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border shadow-sm ${course.isPublished ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-amber-500/10 text-amber-600 border-amber-500/20'}`}>
              {course.isPublished ? 'Live Signal' : 'Draft Protocol'}
            </span>
            <span className="px-3 py-1.5 bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] text-[9px] font-black rounded-lg border border-[hsl(var(--border))] uppercase tracking-widest leading-none">{course.level || 'Standard'}</span>
            <span className="px-3 py-1.5 bg-primary-500/5 text-primary-500 text-[9px] font-black rounded-lg border border-primary-500/10 uppercase tracking-widest leading-none">{course.category}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3 flex-wrap">
           <Link href={`/teacher/courses/${course._id}/edit`} className="w-14 h-14 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-primary-600 hover:border-primary-500/30 transition-all shadow-sm active:scale-90">
              <Edit3 className="w-6 h-6" />
           </Link>
           <Link href={`/teacher/courses/${course._id}/students`} className="px-8 h-14 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl flex items-center gap-3 text-[10px] font-black text-[hsl(var(--foreground))] uppercase tracking-widest shadow-sm hover:shadow-md transition-all active:scale-95">
              <Users className="w-5 h-5 text-primary-500" />
              Users Database
           </Link>
           <DeleteCourseButton courseId={course._id} />
        </div>
      </div>

      {/* ── Status Grid ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-primary-600 rounded-[2.5rem] p-10 text-white shadow-glow flex flex-col justify-between h-56 transition-transform hover:scale-[1.02] active:scale-95 group overflow-hidden relative">
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-[4rem] group-hover:bg-white/20 transition-all" />
           <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Core Asset Initialization</p>
           <div>
              <h3 className="text-3xl font-black mb-1 font-display">Add Lesson</h3>
              <p className="text-xs text-primary-100 font-bold opacity-70">Initialize a new educational layer</p>
           </div>
           <Link href={`/teacher/courses/${course._id}/lessons/new`} className="mt-4 w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary-600 shadow-xl group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6" />
           </Link>
        </div>

        <div className="md:col-span-2 grid grid-cols-2 gap-6">
           <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[2.5rem] p-8 shadow-premium flex flex-col justify-center">
              <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-4">Total Enrollment</p>
              <div className="flex items-end gap-3 font-display">
                 <span className="text-5xl font-black text-[hsl(var(--foreground))] leading-none">{actualEnrollmentCount}</span>
                 <span className="text-sm font-black text-primary-500 uppercase tracking-widest mb-1.5">Students</span>
              </div>
           </div>
           <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[2.5rem] p-8 shadow-premium flex flex-col justify-center">
              <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-4">Lesson Layers</p>
              <div className="flex items-end gap-3 font-display">
                 <span className="text-5xl font-black text-[hsl(var(--foreground))] leading-none">{course.lessons?.length ?? 0}</span>
                 <span className="text-sm font-black text-emerald-500 uppercase tracking-widest mb-1.5">Segments</span>
              </div>
           </div>
        </div>
      </div>

      {/* ── Lessons Environment ────────────────────────────────────────────────────────── */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10 px-2">
          <div>
             <h2 className="text-3xl font-black text-[hsl(var(--foreground))] tracking-tight font-display uppercase">Structural Layers</h2>
             <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-1 opacity-70">Sequential Asset Management</p>
          </div>
          <Link
            href={`/teacher/courses/${course._id}/lessons/new`}
            className="h-12 px-8 bg-primary-500/10 text-primary-600 border border-primary-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-primary-500/20 transition-all active:scale-95 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Initialize Segment
          </Link>
        </div>

        {course.lessons?.length === 0 ? (
          <div className="bg-[hsl(var(--card))] rounded-[3.5rem] p-24 text-center border border-[hsl(var(--border))] shadow-premium">
            <Layout className="w-20 h-20 text-primary-500 opacity-20 mx-auto mb-8" />
            <h3 className="text-2xl font-black text-[hsl(var(--foreground))] mb-3 font-display uppercase">Atmospheric Void</h3>
            <p className="text-[hsl(var(--muted-foreground))] text-base max-w-sm mx-auto font-medium leading-relaxed mb-10">No educational assets have been mapped to this module. Initiate initialization to continue.</p>
            <Link href={`/teacher/courses/${course._id}/lessons/new`} className="btn-primary px-10">Deploy Segment</Link>
          </div>
        ) : (
          <div className="bg-[hsl(var(--card))] rounded-[3.5rem] border border-[hsl(var(--border))] shadow-premium overflow-hidden">
            <div className="divide-y divide-[hsl(var(--border))]">
              {course.lessons?.map((lesson: any, i: number) => (
                <div key={lesson._id} className="group flex flex-col md:flex-row items-start md:items-center gap-6 p-10 hover:bg-[hsl(var(--muted))]/50 transition-all relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-primary-600 scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />
                  
                  <div className="w-14 h-14 bg-[hsl(var(--muted))] rounded-2xl flex items-center justify-center text-[hsl(var(--muted-foreground))] font-black text-xs shrink-0 border border-[hsl(var(--border))] group-hover:border-primary-500/30 group-hover:text-primary-600 transition-all font-mono">
                    {(i + 1).toString().padStart(2, '0')}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xl font-black text-[hsl(var(--foreground))] font-display group-hover:text-primary-600 transition-colors truncate">
                      {lesson.title}
                    </h4>
                    <div className="flex items-center gap-4 mt-3 flex-wrap opacity-80 group-hover:opacity-100 transition-opacity">
                      {lesson.isPublished
                        ? <span className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 uppercase tracking-widest"><CheckCircle2 className="w-3.5 h-3.5" /> Published</span>
                        : <span className="flex items-center gap-1.5 text-[10px] font-black text-amber-600 uppercase tracking-widest"><Clock className="w-3.5 h-3.5" /> Draft Node</span>
                      }
                      <span className="w-1 h-1 rounded-full bg-[hsl(var(--border))]" />
                      {lesson.level && <span className="text-[10px] font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">{lesson.level}</span>}
                      {lesson.isPreview && <span className="text-[9px] bg-primary-500/10 text-primary-600 px-2 py-1 rounded-md font-black uppercase tracking-widest border border-primary-500/20">Preview Signal</span>}
                      {lesson.pdfFile && <span className="text-[9px] bg-rose-500/10 text-rose-600 px-2 py-1 rounded-md font-black uppercase tracking-widest border border-rose-500/20 flex items-center gap-1.5"><FileText className="w-3.5 h-3.5" /> Encrypted PDF</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 w-full md:w-auto mt-4 md:mt-0">
                    <Link
                      href={`/teacher/courses/${course._id}/lessons/${lesson._id}/edit`}
                      className="flex-1 md:flex-none h-12 px-8 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl text-[10px] font-black text-[hsl(var(--foreground))] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-primary-500/5 hover:text-primary-600 hover:border-primary-500/30 transition-all active:scale-90"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Reconfigure
                    </Link>
                    <Link
                      href={`/teacher/courses/${course._id}/lessons/${lesson._id}/preview`}
                      className="h-12 w-12 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-primary-600 hover:border-primary-500/30 transition-all active:scale-90"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <DeleteLessonButton courseId={course._id} lessonId={lesson._id} lessonTitle={lesson.title} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
