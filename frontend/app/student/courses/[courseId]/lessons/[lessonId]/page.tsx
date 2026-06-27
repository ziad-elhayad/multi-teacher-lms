'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { lessonApi } from '@/lib/api/lessons.api';
import Link from 'next/link';
import { ChevronLeft, Play, FileText, CheckCircle, Clock } from 'lucide-react';

// ── Segment tracker: records actual watch ranges, ignoring skips ───────────────
class SegmentTracker {
  private segments: Array<{ start: number; end: number }> = [];
  private segStart: number | null = null;
  private lastPos: number = 0;

  onTick(currentSeconds: number) {
    const JUMP_THRESHOLD = 2;

    if (this.segStart === null) {
      this.segStart = currentSeconds;
    } else if (currentSeconds < this.lastPos - JUMP_THRESHOLD || currentSeconds > this.lastPos + JUMP_THRESHOLD) {
      if (this.segStart !== null && this.lastPos > this.segStart) {
        this.segments.push({ start: this.segStart, end: this.lastPos });
      }
      this.segStart = currentSeconds;
    }
    this.lastPos = currentSeconds;
  }

  flush() {
    if (this.segStart !== null && this.lastPos > this.segStart) {
      this.segments.push({ start: this.segStart, end: this.lastPos });
      this.segStart = null;
    }
  }

  getMergedRanges(): Array<{ start: number; end: number }> {
    if (this.segments.length === 0) return [];
    const sorted = [...this.segments].sort((a, b) => a.start - b.start);
    const merged = [{ ...sorted[0] }];
    for (let i = 1; i < sorted.length; i++) {
      const last = merged[merged.length - 1];
      if (sorted[i].start <= last.end) {
        last.end = Math.max(last.end, sorted[i].end);
      } else {
        merged.push({ ...sorted[i] });
      }
    }
    return merged;
  }

  getTotalWatched(): number {
    return this.getMergedRanges().reduce((s, r) => s + (r.end - r.start), 0);
  }
}

// ─────────────────────────────────────────────────────────────────────────────

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();

  // State
  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);
  const [played, setPlayed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);

  // Refs
  const tracker = useRef(new SegmentTracker());
  const markedRef = useRef(false);
  const syncRef = useRef({
    courseId: params.courseId as string,
    lessonId: params.lessonId as string,
  });

  useEffect(() => {
    syncRef.current.courseId = params.courseId as string;
    syncRef.current.lessonId = params.lessonId as string;
  }, [params.courseId, params.lessonId]);

  /** Send current tracked segments to the backend */
  const syncProgress = useCallback(() => {
    tracker.current.flush();
    const ranges = tracker.current.getMergedRanges();
    const watchedSecs = tracker.current.getTotalWatched();
    const { courseId, lessonId } = syncRef.current;

    if (watchedSecs === 0 && ranges.length === 0) return;

    lessonApi
      .completeLesson(courseId, lessonId, Math.round(watchedSecs), Math.round(duration || 0), ranges)
      .catch(() => { });
  }, [duration]);

  // Initial Fetch
  useEffect(() => {
    lessonApi
      .getLesson(params.courseId as string, params.lessonId as string)
      .then((r) => setLesson(r.data.lesson))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    return () => {
      syncProgress();
    };
  }, [params.courseId, params.lessonId, syncProgress]);

  // Periodic Sync (Every 10 seconds of playback)
  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(syncProgress, 10000);
    return () => clearInterval(interval);
  }, [playing, syncProgress]);

  // Final Sync on Page Unload
  useEffect(() => {
    const handleUnload = () => syncProgress();
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [syncProgress]);

  // Event Handlers
  const handleDuration = (d: number) => {
    setDuration(d);
    // Proactively sync duration to backend so "Duration unknown" disappears
    const { courseId, lessonId } = syncRef.current;
    if (d > 0) {
      lessonApi.completeLesson(courseId, lessonId, 0, Math.round(d), [])
        .catch(() => { });
    }
  };

  const handleProgress = (state: { played: number; playedSeconds: number }) => {
    setPlayed(state.played);
    tracker.current.onTick(state.playedSeconds);

    if (state.played >= 0.8 && !markedRef.current) {
      markedRef.current = true;
      setCompleted(true);
    }
  };

  const handlePlay = () => setPlaying(true);
  const handlePause = () => {
    setPlaying(false);
    syncProgress();
  };

  const handleEnded = () => {
    setPlaying(false);
    syncProgress();
    setCompleted(true);
  };

  // ── Render Logic ───────────────────────────────────────────────────────────

  const videoUrl = lesson?.videoUrl
    ? lesson.videoUrl
    : null;

  const pdfUrl = lesson?.pdfFile?.filename
    ? `/api/v1/courses/${params.courseId as string}/lessons/${params.lessonId as string}/pdf`
    : null;

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
      <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest animate-pulse">Syncing Learning Node...</p>
    </div>
  );

  if (error) return (
    <div className="p-12 text-center bg-rose-500/10 rounded-[2.5rem] border border-rose-500/20 shadow-premium">
      <div className="w-16 h-16 bg-rose-500 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-glow">
         <AlertCircle className="w-8 h-8" />
      </div>
      <h2 className="text-xl font-black text-rose-600 mb-2 tracking-tight">Signal Interrupted</h2>
      <p className="text-rose-600/60 font-medium mb-8">{error}</p>
      <Link href={`/student/courses/${params.courseId}`} className="btn-secondary px-8 py-3 text-[10px] font-black uppercase tracking-widest inline-flex gap-2">
         <ChevronLeft className="w-4 h-4" /> Return to Course
      </Link>
    </div>
  );

  if (!lesson) return null;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <nav>
        <Link href={`/student/courses/${params.courseId}`} className="group flex items-center gap-3 text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest hover:text-primary-600 transition-colors">
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Module Overview
        </Link>
      </nav>

      <div className="bg-[hsl(var(--card))] rounded-[2.5rem] overflow-hidden border border-[hsl(var(--border))] shadow-premium">
        <div className="aspect-video bg-black relative shadow-inner">
          {videoUrl ? (
            <video
              src={videoUrl}
              controls
              playsInline
              onPlay={handlePlay}
              onPause={handlePause}
              onEnded={handleEnded}
              onLoadedMetadata={(e) => handleDuration(e.currentTarget.duration || 0)}
              onTimeUpdate={(e) => {
                const el = e.currentTarget;
                if (!el.duration) return;
                handleProgress({ played: el.currentTime / el.duration, playedSeconds: el.currentTime });
              }}
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/10 p-12 text-center">
              <Play className="w-20 h-20 mb-6 opacity-5" />
              <p className="text-xl font-black text-white/20 tracking-tight">No visual signal available.</p>
              <p className="text-sm mt-3 opacity-30 font-medium">Please review materials or enter theater mode if available.</p>
            </div>
          )}
          
          {/* Quick Theatre Access Link */}
          <Link 
            href={`/student/courses/${params.courseId}/lessons/${params.lessonId}/video`}
            className="absolute top-6 right-6 px-4 py-2.5 bg-black/40 backdrop-blur-md text-white/60 hover:text-white hover:bg-black/60 rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/5 transition-all flex items-center gap-2 group"
          >
             <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
             Enter Cinema Mode
          </Link>
        </div>

        <div className="p-10 md:p-12">
          <div className="flex items-start justify-between gap-8 flex-wrap">
            <div className="flex-1 min-w-[300px]">
              <div className="flex items-center gap-3 mb-4">
                 <span className="px-3 py-1 bg-primary-500/10 text-primary-500 text-[9px] font-black rounded-lg border border-primary-500/20 uppercase tracking-widest">Active Lesson</span>
                 {completed && (
                   <span className="px-3 py-1 bg-emerald-500/10 text-emerald-600 text-[9px] font-black rounded-lg border border-emerald-500/20 uppercase tracking-widest flex items-center gap-1.5">
                     <CheckCircle className="w-3 h-3" /> Credential Earned
                   </span>
                 )}
              </div>
              <h1 className="font-display text-4xl font-black text-[hsl(var(--foreground))] tracking-tight leading-tight">{lesson.title}</h1>
              {lesson.description && (
                <p className="mt-6 text-lg text-[hsl(var(--muted-foreground))] leading-relaxed max-w-4xl font-medium opacity-80">{lesson.description}</p>
              )}
            </div>
          </div>

          <div className="mt-12 p-8 bg-[hsl(var(--muted))]/50 rounded-[2rem] border border-[hsl(var(--border))] group">
            <div className="flex justify-between text-[10px] font-black text-[hsl(var(--muted-foreground))] mb-4 uppercase tracking-[0.2em] px-1">
              <span className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-ping" />
                Real-Time Engagement Tracker
              </span>
              <span className="text-primary-600 dark:text-primary-400">{Math.round(played * 100)}% Synchronized</span>
            </div>
            <div className="h-4 bg-[hsl(var(--card))] rounded-full overflow-hidden border border-[hsl(var(--border))] p-0.5">
              <div
                className="h-full bg-gradient-to-r from-primary-600 to-primary-400 rounded-full transition-all duration-1000 shadow-glow"
                style={{ width: `${played * 100}%` }}
              />
            </div>
          </div>

          {pdfUrl && (
            <div className="mt-8 p-8 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-[2.5rem] shadow-premium hover:shadow-2xl hover:border-primary-500/30 transition-all flex items-center justify-between group flex-wrap gap-6">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-rose-500/10 text-rose-500 flex items-center justify-center rounded-2xl text-3xl group-hover:bg-rose-500 group-hover:text-white transition-all duration-500 shadow-sm">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xs font-black text-[hsl(var(--foreground))] uppercase tracking-[0.2em] mb-1.5">Intellectual Assets</h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] font-bold truncate max-w-[200px] md:max-w-md">{lesson.pdfFile?.originalName || 'Module Handout (PDF)'}</p>
                </div>
              </div>
              <a
                href={`/pdf-viewer?url=${encodeURIComponent(pdfUrl)}&title=${encodeURIComponent(lesson.pdfFile?.originalName || 'Lesson PDF')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary !px-8 h-14 flex items-center gap-3 text-[10px] font-black uppercase tracking-widest group/btn"
              >
                Launch Viewer <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AlertCircle(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
    )
}

function ArrowRight(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
        </svg>
    )
}
