'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { lessonApi } from '@/lib/api/lessons.api';
import Link from 'next/link';
import { ChevronLeft, Play, Clock, CheckCircle } from 'lucide-react';

export default function VideoLessonPage() {
  const params = useParams();
  const router = useRouter();
  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);
  const [played, setPlayed] = useState(0);
  const startTime = useRef(Date.now());
  const markedRef = useRef(false);

  useEffect(() => {
    lessonApi
      .getLesson(params.courseId as string, params.lessonId as string)
      .then((r) => setLesson(r.data.lesson))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params]);

  const handleProgress = ({ played: p }: { played: number }) => {
    setPlayed(p);
    if (p >= 0.8 && !markedRef.current) {
      markedRef.current = true;
      const watchTime = Math.round((Date.now() - startTime.current) / 1000);
      lessonApi
        .completeLesson(params.courseId as string, params.lessonId as string, watchTime)
        .then(() => setCompleted(true))
        .catch(() => { });
    }
  };

  const videoUrl = lesson?.videoUrl
    ? lesson.videoUrl
    : null;

  if (loading) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center space-y-4">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-white/40 text-xs font-black uppercase tracking-[0.4em] animate-pulse">Initializing Theater...</p>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-10 text-center">
      <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500 mb-6">
         <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
      </div>
      <h2 className="text-white text-2xl font-black mb-2 tracking-tight">Signal Interrupted</h2>
      <p className="text-white/40 font-medium max-w-sm">{error}</p>
    </div>
  );

  if (!lesson) return null;

  return (
    <div className="min-h-screen bg-black flex flex-col pt-20">
      {/* Navigation Header */}
      <div className="container mx-auto px-6 py-6 flex items-center justify-between">
        <Link
          href={`/student/courses/${params.courseId}`}
          className="flex items-center gap-3 text-white/50 hover:text-white transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </div>
          <span className="text-xs font-black uppercase tracking-[0.2em]">Exit Theater</span>
        </Link>
        <div className="flex items-center gap-4 bg-white/5 px-6 py-2.5 rounded-2xl border border-white/5 backdrop-blur-xl">
          <div className="flex flex-col items-end">
            <span className="text-[9px] font-black text-primary-400 uppercase tracking-widest mb-1">Now Playing</span>
            <span className="text-white text-sm font-bold truncate max-w-[200px]">{lesson.title}</span>
          </div>
          {completed && (
            <div className="w-8 h-8 bg-emerald-500 text-white rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <CheckCircle className="w-5 h-5" />
            </div>
          )}
        </div>
      </div>

      {/* Theater View */}
      <div className="flex-1 flex flex-col justify-center bg-black relative mb-12">
        <div className="container mx-auto px-6 max-w-6xl aspect-video relative group">
          <div className="absolute -inset-4 bg-primary-600/10 blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000 -z-10" />
          {videoUrl ? (
            <video
              src={videoUrl}
              controls
              autoPlay
              playsInline
              onTimeUpdate={(e) => {
                const el = e.currentTarget;
                if (!el.duration) return;
                const p = el.currentTime / el.duration;
                handleProgress({ played: Number.isFinite(p) ? p : 0 });
              }}
              className="w-full h-full object-contain bg-black shadow-[0_0_100px_rgba(0,0,0,0.5)] rounded-2xl"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/20 border border-white/5 bg-slate-900/40 backdrop-blur-2xl rounded-[3rem] p-12 text-center">
              <Play className="w-20 h-20 mb-6 opacity-5" />
              <p className="text-xl font-black tracking-tight text-white/40">Cinema content missing</p>
              <p className="text-sm mt-3 opacity-30 font-medium">Please notify your instructor that the video source is unavailable.</p>
            </div>
          )}
        </div>
      </div>

      {/* Progress Footer */}
      <div className="bg-black/80 backdrop-blur-3xl border-t border-white/5 py-8 mt-auto">
        <div className="container mx-auto px-6 max-w-6xl flex items-center gap-8">
          <div className="flex-1">
            <div className="flex justify-between text-[10px] font-black text-white/30 uppercase tracking-[0.2em] mb-3">
              <span>Engagement Progress</span>
              <span className="text-primary-400">{Math.round(played * 100)}%</span>
            </div>
            <div className="h-2.5 bg-white/5 rounded-full overflow-hidden border border-white/10 p-0.5">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(124,58,237,0.5)]"
                style={{ width: `${played * 100}%` }}
              />
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 bg-white/5 px-6 py-4 rounded-3xl border border-white/5">
            <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-primary-400">
              <Clock className="w-5 h-5" />
            </div>
            <div className="text-right">
              <p className="text-[9px] font-black text-white/20 uppercase tracking-widest leading-none mb-1.5">Theater Status</p>
              <p className="text-white text-xs font-black tracking-widest">{completed ? 'COMPLETED' : 'IN PROGRESS'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
