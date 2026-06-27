'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Mail,
  MessageSquare,
  Users,
  ChevronDown,
  ChevronUp,
  PlayCircle,
  BookOpen,
  Eye,
  EyeOff,
  TrendingUp,
  Award,
  BarChart2,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { progressApi } from '@/lib/api/progress.api';
import { followUpsApi, FollowUpType } from '@/lib/api/followups.api';

// ─── Types ────────────────────────────────────────────────────────────────────

type TrackingStudent = {
  _id: string;
  name: string;
  email: string;
  level?: string;
  lastLogin?: string;
  lastAccessed?: string | null;
  completedLessons: number;
  videosWatched?: number;
  totalWatchTimeSeconds?: number;
  examsTaken?: number;
  avgExamScore?: number;
  lastExam?: { score: number; passed: boolean; completedAt: string } | null;
  totalLessons: number;
  completionRate: number;
  status: 'pending' | 'in progress' | 'completed';
  needsAttention?: boolean;
};

type VideoEntry = {
  _id: string;
  title: string;
  order?: number;
  courseTitle: string;
  courseId: string;
  watchPercent: number;       // 0–100, skip-aware
  watchedSeconds: number;
  totalDurationSeconds: number;
  completedAt: string | null;
  hasRecord: boolean;
};

type ExamEntry = {
  _id: string;
  examTitle: string;
  courseTitle: string;
  score: number;
  passed: boolean;
  totalQuestions: number;
  correctAnswers: number;
  completedAt: string;
  attemptNumber: number;
};

type MissingExam = {
  _id: string;
  title: string;
  courseTitle: string;
};

type DetailedStudentData = {
  student: any;
  videos: {
    all: VideoEntry[];
    fullyWatched: VideoEntry[];
    partiallyWatched: VideoEntry[];
    notWatched: VideoEntry[];
  };
  exams: {
    taken: ExamEntry[];
    missing: MissingExam[];
  };
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatSeconds(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function watchColor(pct: number): { bar: string; badge: string; text: string } {
  if (pct >= 90) return { bar: 'bg-emerald-500', badge: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', text: 'text-emerald-500' };
  if (pct >= 50) return { bar: 'bg-primary-500',  badge: 'bg-primary-500/10 text-primary-600 border-primary-500/20',   text: 'text-primary-500' };
  if (pct >= 1)  return { bar: 'bg-amber-500',   badge: 'bg-amber-500/10 text-amber-600 border-amber-500/20',       text: 'text-amber-500' };
  return             { bar: 'bg-[hsl(var(--muted))]',      badge: 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))]',       text: 'text-[hsl(var(--muted-foreground))]' };
}

// ─── Video Row ────────────────────────────────────────────────────────────────

function VideoRow({ v }: { v: VideoEntry }) {
  const colors = watchColor(v.watchPercent);
  const hasTime = v.totalDurationSeconds > 0;

  return (
    <li className="flex flex-col gap-2 px-5 py-4 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/30 hover:bg-[hsl(var(--muted))]/60 transition-all group overflow-hidden relative">
      <div className="absolute top-0 left-0 w-1 h-full bg-primary-600 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className={`shrink-0 w-2 h-2 rounded-full shadow-sm ${v.hasRecord ? (v.watchPercent >= 90 ? 'bg-emerald-500' : 'bg-primary-500') : 'bg-[hsl(var(--muted-foreground))] opacity-30'}`} />
          <span className="text-sm font-black text-[hsl(var(--foreground))] truncate tracking-tight">{v.title}</span>
        </div>
        <span className={`shrink-0 text-[9px] font-black uppercase px-2.5 py-1 rounded-lg border shadow-sm ${colors.badge}`}>
          {v.watchPercent}%
        </span>
      </div>

      <div className="w-full h-1.5 bg-[hsl(var(--muted))] rounded-full overflow-hidden border border-[hsl(var(--border))]">
        <div className={`h-full rounded-full transition-all ${colors.bar} shadow-glow`} style={{ width: `${v.watchPercent}%` }} />
      </div>

      <div className="flex items-center gap-4 text-[10px] text-[hsl(var(--muted-foreground))] font-black uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">
        {v.hasRecord && hasTime && (
          <>
            <span className={colors.text}>
              {formatSeconds(v.watchedSeconds)} Recorded
            </span>
            <span>/</span>
            <span>{formatSeconds(v.totalDurationSeconds)} Length</span>
          </>
        )}
        {!v.hasRecord && <span className="italic">No Pulse Detected</span>}
        {v.hasRecord && !hasTime && <span className="italic text-amber-500">Duration Uncalibrated</span>}
        {v.completedAt && (
          <span className="ml-auto text-[9px]">{formatDate(v.completedAt)}</span>
        )}
      </div>
    </li>
  );
}

// ─── Exam Row ─────────────────────────────────────────────────────────────────

function ExamRow({ e }: { e: ExamEntry }) {
  const isPassed = e.passed;
  return (
    <li className="flex flex-col gap-2 px-5 py-4 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/30 hover:bg-[hsl(var(--muted))]/60 transition-all group overflow-hidden relative">
      <div className="absolute top-0 left-0 w-1 h-full bg-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Award className={`w-4 h-4 shrink-0 ${isPassed ? 'text-emerald-500' : 'text-rose-500'}`} />
          <span className="text-sm font-black text-[hsl(var(--foreground))] truncate tracking-tight font-display">{e.examTitle}</span>
        </div>
        <span className={`shrink-0 text-[10px] font-black uppercase px-3 py-1.5 rounded-lg border shadow-sm ${
          isPassed
            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
            : 'bg-rose-500/10 text-rose-600 border-rose-500/20'
        }`}>
          {e.score}% Performance · {isPassed ? 'Distinction' : 'Resit'}
        </span>
      </div>
      <div className="flex items-center gap-4 text-[10px] text-[hsl(var(--muted-foreground))] font-black uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">
        <span>{e.correctAnswers}/{e.totalQuestions} Matched</span>
        {e.attemptNumber > 1 && <span>Retry #{e.attemptNumber}</span>}
        <span className="ml-auto truncate max-w-[100px]">{e.courseTitle}</span>
        <span>{formatDate(e.completedAt)}</span>
      </div>
    </li>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function StudentTrackingSection({
  title = 'Student Synchronization Status',
  subtitle = 'Real-time Engagement • Precision Analytics • Performance Nodes',
  initial = [],
  compact = false,
  refreshIntervalMs = 20_000,
}: {
  title?: string;
  subtitle?: string;
  initial?: TrackingStudent[];
  compact?: boolean;
  refreshIntervalMs?: number;
}) {
  const [students,          setStudents]          = useState<TrackingStudent[]>(initial);
  const [isLoading,         setIsLoading]         = useState(false);
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [detailedCache,     setDetailedCache]     = useState<Record<string, DetailedStudentData>>({});
  const [loadingDetails,    setLoadingDetails]    = useState<string | null>(null);
  const [videoFilter,       setVideoFilter]       = useState<'all' | 'watched' | 'not_watched'>('all');

  const [action, setAction] = useState<{
    student: TrackingStudent;
    type: FollowUpType;
    message: string;
    isSubmitting: boolean;
    error?: string;
    success?: string;
  } | null>(null);

  // ── Polling ─────────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await progressApi.getTrackingOverview();
      setStudents(res.data.tracking as TrackingStudent[]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initial?.length === 0) void load();
    const id = window.setInterval(() => void load(), refreshIntervalMs);
    return () => window.clearInterval(id);
  }, [load, refreshIntervalMs, initial]);

  const visible = useMemo(
    () => (compact ? students.slice(0, 10) : students),
    [students, compact]
  );

  const toggleStudent = async (studentId: string) => {
    if (expandedStudentId === studentId) {
      setExpandedStudentId(null);
      return;
    }
    setExpandedStudentId(studentId);
    if (!detailedCache[studentId]) {
      setLoadingDetails(studentId);
      try {
        const res = await progressApi.getStudentProgress(studentId);
        setDetailedCache((prev) => ({ ...prev, [studentId]: res.data as any }));
      } finally {
        setLoadingDetails(null);
      }
    }
  };

  return (
    <section className="space-y-8">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-4">
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-[hsl(var(--foreground))] tracking-tighter font-display uppercase">{title}</h2>
          <p className="text-[10px] font-black text-primary-500 uppercase tracking-[0.3em]">{subtitle}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="px-5 py-2 bg-[hsl(var(--muted))] rounded-full border border-[hsl(var(--border))] flex items-center gap-3">
             <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
             <span className="text-[10px] font-black text-[hsl(var(--foreground))] uppercase tracking-widest whitespace-nowrap">
               {isLoading ? 'Relaying Signals…' : `${students.length} Registered Nodes`}
             </span>
          </div>
          {compact && (
            <Link
              href="/teacher/tracking"
              className="px-6 py-2 bg-primary-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-glow hover:scale-105 transition-all"
            >
              Full Protocol
            </Link>
          )}
        </div>
      </div>

      {students.length === 0 ? (
        <div className="bg-[hsl(var(--card))] rounded-[3.5rem] p-32 text-center border border-[hsl(var(--border))] shadow-premium">
          <ShieldCheck className="w-24 h-24 text-primary-500 opacity-20 mx-auto mb-10" />
          <h3 className="text-3xl font-black text-[hsl(var(--foreground))] font-display uppercase">Atmospheric Void</h3>
          <p className="text-[hsl(var(--muted-foreground))] text-base max-w-sm mx-auto font-medium leading-relaxed mt-4">Node registry is currently empty. Academy manifestation required.</p>
        </div>
      ) : (
        <div className="bg-[hsl(var(--card))] rounded-[3.5rem] border border-[hsl(var(--border))] shadow-premium overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[hsl(var(--muted))]/50 border-b border-[hsl(var(--border))]">
                <tr>
                  <th className="px-10 py-8 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em]">Student Interface</th>
                  <th className="px-10 py-8 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em]">Academic Tier</th>
                  <th className="px-10 py-8 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em]">Visual Consumption</th>
                  <th className="px-10 py-8 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em]">Diagnostic Node</th>
                  <th className="px-10 py-8 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em]">System Status</th>
                  <th className="px-10 py-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[hsl(var(--border))]">
                {visible.map((student) => {
                  const isExpanded      = expandedStudentId === student._id;
                  const details         = detailedCache[student._id];
                  const isLoadingRow    = loadingDetails === student._id;

                  return (
                    <React.Fragment key={student._id}>
                      <tr
                        className={`group transition-all cursor-pointer ${isExpanded ? 'bg-primary-500/5' : 'hover:bg-[hsl(var(--muted))]/30'}`}
                        onClick={() => toggleStudent(student._id)}
                      >
                        {/* Name */}
                        <td className="px-10 py-8">
                          <div className="flex items-center gap-5">
                            <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center shrink-0 border border-primary-500/20 text-white font-black text-xs shadow-glow group-hover:rotate-6 transition-transform">
                              {student.name.substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-black text-[hsl(var(--foreground))] text-lg font-display group-hover:text-primary-600 transition-colors uppercase tracking-tight">{student.name}</p>
                              <p className="text-[10px] font-bold text-[hsl(var(--muted-foreground))] uppercase tracking-widest opacity-60">{student.email}</p>
                            </div>
                          </div>
                        </td>

                        {/* Level */}
                        <td className="px-10 py-8">
                          <span className="text-[10px] font-black text-[hsl(var(--foreground))] px-4 py-2 bg-[hsl(var(--muted))] rounded-xl border border-[hsl(var(--border))] uppercase tracking-widest leading-none shadow-sm">
                            {student.level || 'Standard Tier'}
                          </span>
                        </td>

                        {/* Videos */}
                        <td className="px-10 py-8">
                          <div className="w-48 space-y-3">
                            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-1.5">
                              <span className="text-[hsl(var(--muted-foreground))]">{student.completionRate}% Sync</span>
                              <span className="text-primary-600 font-display">{student.completedLessons}/{student.totalLessons}</span>
                            </div>
                            <div className="h-2 w-full bg-[hsl(var(--muted))] rounded-full overflow-hidden border border-[hsl(var(--border))]">
                              <div
                                className={`h-full rounded-full transition-all duration-1000 shadow-glow ${
                                  student.completionRate < 30 && student.totalLessons > 0
                                    ? 'bg-rose-500'
                                    : 'bg-primary-600'
                                }`}
                                style={{ width: `${Math.min(100, Math.max(0, student.completionRate))}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* Exams */}
                        <td className="px-10 py-8">
                          {student.examsTaken ? (
                            <div className="flex items-center gap-3">
                               <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20 text-emerald-600">
                                  <Zap className="w-5 h-5 shadow-sm" />
                               </div>
                               <div>
                                  <p className="text-sm font-black text-[hsl(var(--foreground))] uppercase tracking-tight">{student.examsTaken} Metrics</p>
                                  {student.avgExamScore !== undefined && (
                                    <p className={`text-[10px] font-black uppercase tracking-widest ${student.avgExamScore >= 60 ? 'text-emerald-500' : 'text-rose-500'}`}>
                                      Efficiency: {student.avgExamScore}%
                                    </p>
                                  )}
                               </div>
                            </div>
                          ) : (
                            <span className="text-[10px] text-[hsl(var(--muted-foreground))] italic uppercase tracking-widest opacity-40">Zero Signals Detected</span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="px-10 py-8">
                          <div className="flex items-center gap-3">
                            <span className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border shadow-sm ${
                              student.status === 'completed'
                                ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                                : student.status === 'in progress'
                                ? 'bg-primary-500/10 text-primary-600 border-primary-500/20'
                                : 'bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))]'
                            }`}>
                              {student.status === 'in progress' ? 'Synchronizing' : student.status}
                            </span>
                            {student.needsAttention && student.totalLessons > 0 && (
                              <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
                            )}
                          </div>
                        </td>

                        <td className="px-10 py-8 text-right">
                          <div className={`p-4 rounded-xl transition-all ${isExpanded ? 'bg-primary-600 text-white scale-110 shadow-glow' : 'text-[hsl(var(--muted-foreground))] group-hover:text-primary-600'}`}>
                            {isExpanded ? <ChevronUp className="w-6 h-6" /> : <ChevronDown className="w-6 h-6" />}
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="p-0">
                            <div className="bg-gradient-to-b from-primary-500/5 to-[hsl(var(--background))] p-14 animate-fade-in-up">
                              {isLoadingRow ? (
                                <div className="flex flex-col items-center justify-center py-20 gap-6">
                                  <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
                                  <span className="text-[10px] text-primary-500 font-black uppercase tracking-[0.4em]">Deciphering Node Data…</span>
                                </div>
                              ) : details ? (
                                <div className="space-y-12 max-w-7xl mx-auto">
                                  {/* Interaction HUD */}
                                  <div className="flex items-center gap-4 flex-wrap border-b border-[hsl(var(--border))] pb-10 mb-6">
                                    <button
                                      onClick={(e) => { e.stopPropagation(); setAction({ student, type: 'feedback', message: '', isSubmitting: false }); }}
                                      className="h-14 px-8 bg-amber-500 rounded-2xl text-[10px] font-black uppercase tracking-widest text-black flex items-center gap-3 shadow-lg hover:shadow-amber-500/30 transition-all active:scale-95"
                                    >
                                      <Zap className="w-5 h-5" /> Dispatch Alert
                                    </button>
                                    <button
                                      onClick={(e) => { e.stopPropagation(); setAction({ student, type: 'note', message: '', isSubmitting: false }); }}
                                      className="h-14 px-8 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-2xl text-[10px] font-black uppercase tracking-widest text-[hsl(var(--foreground))] flex items-center gap-3 shadow-premium hover:border-primary-500/30 transition-all"
                                    >
                                      <MessageSquare className="w-5 h-5 text-primary-500" /> Internal Memo
                                    </button>
                                    <a
                                      href={`mailto:${student.email}`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="h-14 w-14 bg-[hsl(var(--muted))] border border-[hsl(var(--border))] rounded-2xl flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:text-primary-600 transition-all"
                                    >
                                      <Mail className="w-6 h-6" />
                                    </a>

                                    <div className="ml-auto flex items-center gap-4">
                                      <div className="text-right">
                                         <p className="text-[8px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mb-1.5 leading-none">Last System Pulse</p>
                                         <p className="text-xs font-black text-[hsl(var(--foreground))] uppercase tracking-widest leading-none">
                                            {formatDate(student.lastLogin || student.lastAccessed)}
                                         </p>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                                    {/* VIDEO DATA */}
                                    <div className="space-y-8">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                           <PlayCircle className="w-6 h-6 text-primary-500" />
                                           <h4 className="text-xl font-black text-[hsl(var(--foreground))] uppercase tracking-tighter font-display">Video Matrix</h4>
                                        </div>
                                        <div className="flex gap-2 bg-[hsl(var(--muted))] rounded-xl p-1.5 border border-[hsl(var(--border))]">
                                          {(['all', 'watched', 'not_watched'] as const).map((f) => (
                                            <button
                                              key={f}
                                              onClick={(e) => { e.stopPropagation(); setVideoFilter(f); }}
                                              className={`text-[8px] font-black uppercase px-4 py-2 rounded-lg transition-all ${
                                                videoFilter === f
                                                  ? 'bg-primary-600 text-white shadow-glow'
                                                  : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
                                              }`}
                                            >
                                              {f.replace('_', ' ')}
                                            </button>
                                          ))}
                                        </div>
                                      </div>

                                      <div className="bg-[hsl(var(--card))] rounded-[2.5rem] border border-[hsl(var(--border))] p-8 shadow-premium">
                                        <div className="grid grid-cols-3 gap-6 mb-8 pb-8 border-b border-[hsl(var(--border))]">
                                          <div className="text-center">
                                            <p className="text-3xl font-black text-emerald-500 font-display">{details.videos.fullyWatched.length}</p>
                                            <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-2">Optimal Sync</p>
                                          </div>
                                          <div className="text-center border-x border-[hsl(var(--border))] px-2">
                                            <p className="text-3xl font-black text-primary-500 font-display">{details.videos.partiallyWatched.length}</p>
                                            <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-2">Partial Wave</p>
                                          </div>
                                          <div className="text-center">
                                            <p className="text-3xl font-black text-[hsl(var(--muted-foreground))] font-display opacity-50">{details.videos.notWatched.length}</p>
                                            <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-2">Inactive</p>
                                          </div>
                                        </div>

                                        {(() => {
                                          const list =
                                            videoFilter === 'watched'
                                              ? details.videos.all.filter((v) => v.hasRecord)
                                              : videoFilter === 'not_watched'
                                              ? details.videos.all.filter((v) => !v.hasRecord)
                                              : details.videos.all;

                                          return list.length > 0 ? (
                                            <ul className="space-y-3 max-h-[500px] overflow-y-auto pr-3 custom-scrollbar">
                                              {list.map((v) => (
                                                <VideoRow key={String(v._id)} v={v} />
                                              ))}
                                            </ul>
                                          ) : (
                                            <div className="py-20 text-center">
                                               <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.3em] italic">No Signals Detected In Filters</p>
                                            </div>
                                          );
                                        })()}
                                      </div>
                                    </div>

                                    {/* EXAM DATA */}
                                    <div className="space-y-8">
                                      <div className="flex items-center gap-3">
                                         <BookOpen className="w-6 h-6 text-emerald-500" />
                                         <h4 className="text-xl font-black text-[hsl(var(--foreground))] uppercase tracking-tighter font-display">Diagnostic Nodes</h4>
                                      </div>

                                      <div className="bg-[hsl(var(--card))] rounded-[2.5rem] border border-[hsl(var(--border))] p-8 shadow-premium space-y-8">
                                        {details.exams.taken.length > 0 && (
                                          <div className="grid grid-cols-3 gap-6 pb-8 border-b border-[hsl(var(--border))]">
                                            <div className="text-center">
                                              <p className="text-3xl font-black text-[hsl(var(--foreground))] font-display">{details.exams.taken.length}</p>
                                              <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-2">Protocols</p>
                                            </div>
                                            <div className="text-center border-x border-[hsl(var(--border))] px-2">
                                              <p className="text-3xl font-black text-emerald-500 font-display">
                                                {details.exams.taken.filter((e) => e.passed).length}
                                              </p>
                                              <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-2">Verified</p>
                                            </div>
                                            <div className="text-center">
                                              <p className="text-3xl font-black text-primary-500 font-display">
                                                {Math.round(
                                                  details.exams.taken.reduce((sum, e) => sum + e.score, 0) /
                                                    details.exams.taken.length
                                                )}%
                                              </p>
                                              <p className="text-[9px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-2">Mean Efficiency</p>
                                            </div>
                                          </div>
                                        )}

                                        <div className="space-y-6">
                                          <div>
                                            <p className="text-[9px] font-black text-emerald-600 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                              <CheckCircle className="w-3.5 h-3.5" />
                                              Synchronized Evaluations ({details.exams.taken.length})
                                            </p>
                                            {details.exams.taken.length > 0 ? (
                                              <ul className="space-y-3 max-h-[400px] overflow-y-auto pr-3 custom-scrollbar">
                                                {details.exams.taken.map((e) => (
                                                  <ExamRow key={String(e._id)} e={e} />
                                                ))}
                                              </ul>
                                            ) : (
                                              <div className="p-10 text-center bg-[hsl(var(--muted))]/20 rounded-[2rem] border border-dashed border-[hsl(var(--border))]">
                                                <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest italic leading-relaxed">No diagnostic data has been decrypted for this subject node.</p>
                                              </div>
                                            )}
                                          </div>

                                          {details.exams.missing.length > 0 && (
                                            <div>
                                              <p className="text-[9px] font-black text-amber-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                                                <Clock className="w-3.5 h-3.5" />
                                                Pending Evaluations ({details.exams.missing.length})
                                              </p>
                                              <ul className="grid grid-cols-1 gap-3">
                                                {details.exams.missing.map((e) => (
                                                  <li
                                                    key={String(e._id)}
                                                    className="flex justify-between items-center px-6 py-4 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/20 hover:bg-[hsl(var(--muted))]/40 transition-colors"
                                                  >
                                                    <div className="flex-1 min-w-0 pr-4">
                                                       <p className="text-sm font-black text-[hsl(var(--foreground))] truncate tracking-tight">{e.title}</p>
                                                       <p className="text-[8px] font-black text-primary-500 uppercase tracking-widest mt-1">Pending Interaction</p>
                                                    </div>
                                                    <span className="shrink-0 text-[8px] font-black text-[hsl(var(--muted-foreground))] bg-[hsl(var(--card))] px-3 py-1.5 rounded-lg border border-[hsl(var(--border))] uppercase tracking-widest shadow-sm">
                                                      {e.courseTitle}
                                                    </span>
                                                  </li>
                                                ))}
                                              </ul>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="p-20 text-center">
                                   <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.4em]">Fatal Encryption Error: Student Data Unreachable</p>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Action Relay Modal ──────────────────────────────────────────── */}
      {action && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 lg:p-12">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl animate-fade-in"
            onClick={() => setAction(null)}
            aria-label="Terminate interface"
          />
          <div className="relative w-full max-w-2xl bg-[hsl(var(--card))] rounded-[4rem] border border-white/5 shadow-[0_50px_100px_rgba(0,0,0,0.5)] p-10 lg:p-14 animate-zoom-in">
            <div className="flex items-start justify-between gap-10">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-primary-600 rounded-full text-white text-[10px] font-black uppercase tracking-[0.3em] shadow-glow">
                   Signal Relay Protocol
                </div>
                <h3 className="text-4xl font-black text-[hsl(var(--foreground))] tracking-tighter font-display uppercase leading-none">
                  {action.type} Node
                </h3>
                <div className="flex items-center gap-4 text-[hsl(var(--muted-foreground))] text-xs font-black uppercase tracking-widest opacity-60">
                   <span>Target: {action.student.name}</span>
                   <span className="w-1.5 h-1.5 rounded-full bg-[hsl(var(--border))]" />
                   <span>Tier: {action.student.level || 'Standard'}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAction(null)}
                className="w-14 h-14 rounded-3xl bg-[hsl(var(--muted))] hover:bg-rose-600 hover:text-white text-[hsl(var(--muted-foreground))] text-2xl flex items-center justify-center transition-all active:scale-90 border border-[hsl(var(--border))]"
              >
                ✕
              </button>
            </div>

            <div className="mt-12 space-y-4">
              <div className="relative">
                 <textarea
                   value={action.message}
                   onChange={(e) => setAction({ ...action, message: e.target.value, error: undefined, success: undefined })}
                   rows={8}
                   placeholder="Enter encrypted message for target node…"
                   className="w-full rounded-[2.5rem] border border-[hsl(var(--border))] bg-[hsl(var(--muted))]/30 p-8 text-base font-black text-[hsl(var(--foreground))] outline-none focus:ring-[12px] focus:ring-primary-600/5 focus:border-primary-500/30 transition-all placeholder:text-[hsl(var(--muted-foreground))]/30"
                 />
                 <MessageSquare className="absolute top-8 right-8 w-6 h-6 text-primary-600 opacity-20 pointer-events-none" />
              </div>
              {action.error   && <p className="text-xs font-black text-rose-500 bg-rose-500/10 p-5 rounded-2xl border border-rose-500/20 uppercase tracking-widest animate-shake">Error: {action.error}</p>}
              {action.success && <p className="text-xs font-black text-emerald-500 bg-emerald-500/10 p-5 rounded-2xl border border-emerald-500/20 uppercase tracking-widest">Signal Transmitted Successfully</p>}
            </div>

            <div className="mt-10 flex items-center gap-4">
              <button
                type="button"
                onClick={() => setAction(null)}
                className="px-10 h-16 rounded-[1.5rem] text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.3em] hover:text-[hsl(var(--foreground))] transition-colors"
                disabled={action.isSubmitting}
              >
                Terminate
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!action.message.trim()) {
                    setAction({ ...action, error: 'Message payload is empty.' });
                    return;
                  }
                  setAction({ ...action, isSubmitting: true, error: undefined, success: undefined });
                  try {
                    await followUpsApi.create({
                      studentId: action.student._id,
                      type:      action.type,
                      message:   action.message.trim(),
                    });
                    setAction({ ...action, isSubmitting: false, message: '', success: 'Sent' });
                    setTimeout(() => setAction(null), 1500);
                  } catch (e: any) {
                    setAction({ ...action, isSubmitting: false, error: e?.message ?? 'Transmission failed.' });
                  }
                }}
                className="flex-1 h-16 bg-primary-600 hover:bg-primary-700 text-white text-[11px] font-black uppercase tracking-[0.4em] rounded-[1.5rem] shadow-glow transition-all active:scale-95 disabled:opacity-50"
                disabled={action.isSubmitting}
              >
                {action.isSubmitting ? 'Relaying Payload…' : 'Execute Transmission'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: hsl(var(--border)); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: hsl(var(--muted-foreground)); }
      ` }} />
    </section>
  );
}
