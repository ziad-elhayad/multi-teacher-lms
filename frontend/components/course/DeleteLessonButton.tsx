'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { lessonApi } from '@/lib/api/lessons.api';

interface Props {
  courseId: string;
  lessonId: string;
  lessonTitle: string;
}

export default function DeleteLessonButton({ courseId, lessonId, lessonTitle }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await lessonApi.delete(courseId, lessonId);
      setIsOpen(false);
      router.refresh(); // Refresh to reflect deletion
    } catch (error) {
      console.error('Failed to delete lesson:', error);
      alert('Failed to delete lesson.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="h-12 w-12 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all active:scale-90"
        title="Delete Lesson"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => !isDeleting && setIsOpen(false)}
          />
          <div className="relative bg-[hsl(var(--card))] border border-rose-500/30 rounded-[2.5rem] shadow-2xl p-8 max-w-sm w-full animate-zoom-in">
            <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-500 mx-auto border border-rose-500/20 mb-6 font-black">
              <AlertTriangle className="w-8 h-8" />
            </div>
            
            <h3 className="text-2xl font-black text-[hsl(var(--foreground))] text-center mb-2 font-display">Delete Lesson?</h3>
            <p className="text-[hsl(var(--muted-foreground))] text-center text-sm font-medium mb-3">
              This will permanently delete the lesson and all associated files. This action cannot be undone.
            </p>
            <p className="text-center font-black text-rose-500 mb-8 border border-rose-500/20 bg-rose-500/5 py-2 px-4 rounded-xl truncate">
              {lessonTitle}
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setIsOpen(false)}
                disabled={isDeleting}
                className="flex-1 py-4 rounded-2xl bg-[hsl(var(--muted))] hover:bg-[hsl(var(--muted-foreground))]/20 text-[10px] font-black uppercase tracking-widest text-[hsl(var(--foreground))] transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 py-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-rose-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
