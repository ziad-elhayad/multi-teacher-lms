import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Book, Filter, Search, Award, PlayCircle, Layers, Plus } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Academy Catalog | Mr Abdallah Elhayad',
  description: 'Explore our specialized linguistic modules and English proficiency paths.',
};

import api from '@/src/api/axios';
import { cookies } from 'next/headers';
import { getServerAuthUser } from '@/lib/server/auth';
import DeleteCourseButton from '@/components/course/DeleteCourseButton';

async function fetchCourses(searchParams: Record<string, string>, token?: string) {
  try {
    const params = new URLSearchParams(searchParams).toString();
    const res: any = await api.get(`/courses?${params}`, {
      headers: token ? { Cookie: `jwt=${token}` } : {},
    });
    return { courses: res.data?.courses ?? [], meta: res.meta ?? null };
  } catch (error) {
    return { courses: [], meta: null };
  }
}

const LEVELS = ['أولى إعدادي', 'تانية إعدادي', 'تالتة إعدادي', 'أولى ثانوي', 'تانية ثانوي', 'تالتة ثانوي'];
const CATEGORIES = ['grammar', 'speaking', 'writing', 'reading', 'listening', 'vocabulary', 'general'];

interface Props { searchParams: Record<string, string> }

export default async function BrowseCoursesPage({ searchParams }: Props) {
  const token = cookies().get('jwt')?.value;
  const user = await getServerAuthUser();
  const { courses, meta } = await fetchCourses(searchParams, token);

  const isManagement = user?.role === 'teacher' || user?.role === 'admin';

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-[hsl(var(--foreground))] tracking-tight font-display">Academy Catalog</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1 text-sm font-bold uppercase tracking-[0.2em]">
            {meta?.total ?? courses.length} Specialized Path{courses.length !== 1 ? 's' : ''} Online
          </p>
        </div>

        {isManagement && (
          <Link href="/teacher/courses/new" className="btn-primary h-14 !px-8 flex items-center gap-3 shadow-glow">
            <Plus className="w-5 h-5" /> Initialize Path
          </Link>
        )}
      </div>

      {/* Premium Multi-Filter */}
      <div className="bg-[hsl(var(--card))] p-6 rounded-[2.5rem] border border-[hsl(var(--border))] shadow-premium flex flex-col lg:flex-row items-start lg:items-center gap-8">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center text-white shadow-glow">
             <Filter className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[hsl(var(--foreground))]">Search Protocol</span>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={isManagement ? '/teacher/courses' : '/student/courses'}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all duration-300 ${!searchParams.level && !searchParams.category ? 'bg-primary-600 text-white border-primary-500 shadow-glow' : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))] hover:bg-primary-500/10 hover:text-primary-600'}`}
          >
            All Nodes
          </Link>
          <div className="w-px h-6 bg-[hsl(var(--border))] mx-2 hidden lg:block" />
          {LEVELS.map((l) => (
            <Link key={l} href={`${isManagement ? '/teacher/courses' : '/student/courses'}?level=${l}`}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all duration-300 ${searchParams.level === l ? 'bg-primary-600 text-white border-primary-500 shadow-glow' : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))] hover:bg-primary-500/10 hover:text-primary-600'}`}>
              {l}
            </Link>
          ))}
          <div className="w-px h-6 bg-[hsl(var(--border))] mx-2 hidden lg:block" />
          {CATEGORIES.map((c) => (
            <Link key={c} href={`${isManagement ? '/teacher/courses' : '/student/courses'}?category=${c}`}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all duration-300 ${searchParams.category === c ? 'bg-primary-600 text-white border-primary-500 shadow-glow' : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))] hover:bg-primary-500/10 hover:text-primary-600'}`}>
              {c}
            </Link>
          ))}
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="bg-[hsl(var(--card))] rounded-[3.5rem] p-24 text-center border border-[hsl(var(--border))] shadow-premium">
          <div className="w-24 h-24 bg-[hsl(var(--muted))] rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 text-primary-500 opacity-20">
             <Search className="w-12 h-12" />
          </div>
          <p className="text-[hsl(var(--foreground))] font-black text-2xl font-display mb-2">Zero Signals Detected</p>
          <p className="text-[hsl(var(--muted-foreground))] text-base font-medium mb-10">No academy paths match your current logical filters. Reset protocol to continue.</p>
          <Link href={isManagement ? '/teacher/courses' : '/student/courses'} className="btn-primary px-10">Reset Protocol</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {courses.map((course: any) => (
            <div
              key={course._id}
              className="group flex flex-col bg-[hsl(var(--card))] rounded-[3rem] overflow-hidden border border-[hsl(var(--border))] transition-all duration-500 hover:shadow-2xl hover:border-primary-500/30 hover:-translate-y-3"
            >
              <div className="relative h-56 overflow-hidden bg-[hsl(var(--muted))]">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-70 group-hover:opacity-90 transition-opacity" />

                <Link href={isManagement ? `/teacher/courses/${course._id}` : `/student/courses/${course._id}`} className="block h-full">
                  {course.thumbnailUrl ? (
                    <Image
                      src={course.thumbnailUrl}
                      alt={course.title}
                      fill
                      className="object-cover transition-transform duration-1000 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-primary-500/20">
                      <Book className="w-16 h-16" />
                    </div>
                  )}
                </Link>

                <div className="absolute top-6 left-6 z-20 flex flex-col gap-2">
                  <div className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest text-white shadow-lg backdrop-blur-md border border-white/20 ${
                      course.category === 'grammar' ? 'bg-primary-600/60' :
                      course.category === 'speaking' ? 'bg-emerald-600/60' :
                      course.category === 'writing' ? 'bg-rose-600/60' : 'bg-slate-900/60'
                    }`}>
                    {course.category}
                  </div>
                </div>

                <div className="absolute bottom-6 left-6 right-6 z-20">
                  <div className="flex items-center gap-3 mb-3">
                     <span className="px-3 py-1 bg-white/10 backdrop-blur-md border border-white/20 rounded-lg text-[8px] font-black text-white uppercase tracking-widest">
                       {course.level}
                     </span>
                     {!course.isPublished && (
                       <span className="px-3 py-1 bg-amber-500 text-black text-[8px] font-black uppercase tracking-widest rounded-lg shadow-lg">
                         Draft Node
                       </span>
                     )}
                  </div>
                  <h3 className="font-display text-xl font-black text-white leading-tight line-clamp-2 drop-shadow-md group-hover:text-primary-300 transition-colors">
                    {course.title}
                  </h3>
                </div>
              </div>

              <div className="p-8 flex flex-col flex-1">
                <p className="text-[11px] text-[hsl(var(--muted-foreground))] line-clamp-2 leading-relaxed font-bold uppercase tracking-wide opacity-70 mb-8 border-l-2 border-primary-500/30 pl-4">
                  {course.description || "No tactical description provided for this academic path."}
                </p>

                <div className="mt-auto flex items-center justify-between pt-6 border-t border-[hsl(var(--border))]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-600/10 flex items-center justify-center text-[10px] font-black text-primary-600 border border-primary-500/20">
                      {course.teacher?.name?.[0] || 'A'}
                    </div>
                    <div>
                        <p className="text-[8px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest leading-none mb-1">Lead Instructor</p>
                        <p className="text-xs font-black text-[hsl(var(--foreground))] truncate max-w-[120px]">
                        {course.teacher?.name}
                        </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 px-3 py-1.5 bg-[hsl(var(--muted))] rounded-xl border border-[hsl(var(--border))]">
                    <Layers className="w-3.5 h-3.5 text-primary-500" />
                    <span className="text-[9px] font-black text-[hsl(var(--foreground))] uppercase tracking-widest">
                      {course.lessons?.length || 0} Layers
                    </span>
                  </div>
                </div>

                {isManagement ? (
                  <div className="mt-8 flex gap-3">
                    <Link
                      href={`/teacher/courses/${course._id}`}
                      className="flex-1 h-12 bg-primary-600 hover:bg-primary-700 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center shadow-glow group-hover:shadow-primary-500/40 transition-all"
                    >
                      Management Interface
                    </Link>
                    <DeleteCourseButton courseId={course._id} />
                  </div>
                ) : (
                  <Link
                    href={`/student/courses/${course._id}`}
                    className="mt-8 w-full h-14 bg-primary-600 hover:bg-primary-700 text-white text-xs font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-3 shadow-glow group-hover:scale-[1.02] transition-all"
                  >
                    <PlayCircle className="w-6 h-6" /> Access Intelligence Path
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
