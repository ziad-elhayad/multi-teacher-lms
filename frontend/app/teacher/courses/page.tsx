import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import DeleteCourseButton from '@/components/course/DeleteCourseButton';
import { Book, Users, Layers, ExternalLink, Settings, Edit3, Plus } from 'lucide-react';

export const metadata: Metadata = { title: 'Academy Inventory | Mr Abdallah Elhayad' };

export const dynamic = 'force-dynamic';

import api from '@/src/api/axios';

async function fetchMyCourses(token: string) {
  try {
    const res: any = await api.get('/courses?limit=100', {
      headers: { Cookie: `jwt=${token}` },
    });
    return res.data?.courses ?? [];
  } catch (error) {
    return [];
  }
}

export default async function TeacherCoursesPage() {
  const token = cookies().get('jwt')?.value;
  if (!token) redirect('/login');
  
  const [courses, allStudentsRes]: any = await Promise.all([
     fetchMyCourses(token),
     api.get('/auth/students?status=active', { headers: { Cookie: `jwt=${token}` } })
  ]);

  const activeStudentsCount = allStudentsRes.data?.students?.length || allStudentsRes.students?.length || 0;

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      <div className="flex items-center justify-between flex-wrap gap-6">
        <div>
          <h1 className="text-4xl font-black text-[hsl(var(--foreground))] tracking-tight font-display">Academy Inventory</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1 text-sm font-bold uppercase tracking-[0.2em]">
            Managing {courses.length} Active Node{courses.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/teacher/courses/new" className="btn-primary flex items-center gap-2 !px-8 h-14 shadow-glow">
          <Plus className="w-5 h-5" /> Initialize New Module
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="bg-[hsl(var(--card))] rounded-[3rem] p-24 text-center border border-[hsl(var(--border))] shadow-premium">
          <div className="w-24 h-24 bg-primary-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-primary-500 opacity-20">
             <Book className="w-12 h-12" />
          </div>
          <h3 className="text-2xl font-black text-[hsl(var(--foreground))] mb-2 font-display">No Modules Detected</h3>
          <p className="text-[hsl(var(--muted-foreground))] text-base mb-10 max-w-sm mx-auto font-medium">Your course repository is currently empty. Initialize your first educational module to proceed.</p>
          <Link href="/teacher/courses/new" className="btn-primary px-10">Deploy Course</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {courses.map((course: any) => (
            <div
              key={course._id}
              className="group flex flex-col bg-[hsl(var(--card))] rounded-[2.5rem] overflow-hidden border border-[hsl(var(--border))] transition-all duration-500 hover:shadow-2xl hover:border-primary-500/20 hover:-translate-y-2"
            >
              <div className="relative h-56 overflow-hidden bg-[hsl(var(--muted))]">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-70 group-hover:opacity-90 transition-opacity" />
                <Link href={`/teacher/courses/${course._id}`} className="block h-full">
                  {course.thumbnailUrl ? (
                    <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-primary-500/20">
                       <Layers className="w-16 h-16" />
                    </div>
                  )}
                </Link>
                
                <div className="absolute top-5 left-5 z-20">
                  <span className="px-3 py-1.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-[10px] font-black text-white uppercase tracking-widest">
                    {course.level}
                  </span>
                </div>

                <div className="absolute top-5 right-5 z-20">
                  {!course.isPublished ? (
                    <span className="px-3 py-1.5 bg-amber-500 border border-amber-400 text-black text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg">
                      Draft Node
                    </span>
                  ) : (
                    <span className="px-3 py-1.5 bg-emerald-500 border border-emerald-400 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg">
                      Active Signal
                    </span>
                  )}
                </div>

                <div className="absolute bottom-6 left-6 right-6 z-20">
                   <h3 className="font-display text-xl font-black text-white leading-tight line-clamp-2 drop-shadow-md">
                    {course.title}
                  </h3>
                </div>
              </div>

              <div className="p-8 flex flex-col flex-1">
                <p className="text-[11px] text-[hsl(var(--muted-foreground))] line-clamp-2 leading-relaxed font-bold uppercase tracking-wide opacity-70 mb-8 border-l-2 border-primary-500/30 pl-4">
                  {course.description || "No description provided for this academic module."}
                </p>

                <div className="mt-auto grid grid-cols-2 gap-4 pt-6 border-t border-[hsl(var(--border))]">
                   <div className="flex flex-col">
                      <span className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1">Enrolled Nodes</span>
                      <span className="text-sm font-black text-[hsl(var(--foreground))] flex items-center gap-2"><Users className="w-3.5 h-3.5 text-primary-500" /> {activeStudentsCount === 0 ? 0 : course.enrollmentCount}</span>
                   </div>
                   <div className="flex flex-col border-l border-[hsl(var(--border))] pl-4">
                      <span className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1">Lesson Assets</span>
                      <span className="text-sm font-black text-[hsl(var(--foreground))] flex items-center gap-2"><Layers className="w-3.5 h-3.5 text-emerald-500" /> {course.lessons?.length || 0} Layers</span>
                   </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <Link href={`/teacher/courses/${course._id}`} className="flex-1 h-12 bg-primary-600 hover:bg-primary-700 text-white text-[10px] font-black uppercase tracking-widest rounded-[1rem] flex items-center justify-center gap-2 transition-all shadow-glow active:scale-95">
                    <Settings className="w-4 h-4" /> Manage
                  </Link>
                  <Link href={`/teacher/courses/${course._id}/edit`} className="w-12 h-12 bg-[hsl(var(--muted))] hover:bg-primary-500/10 text-[hsl(var(--muted-foreground))] hover:text-primary-600 border border-[hsl(var(--border))] flex items-center justify-center rounded-[1rem] transition-all active:scale-90">
                    <Edit3 className="w-4 h-4" />
                  </Link>
                  <DeleteCourseButton courseId={course._id} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
