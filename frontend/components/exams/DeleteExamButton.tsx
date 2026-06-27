'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Loader2, AlertTriangle } from 'lucide-react';
import { examApi } from '@/lib/api/exams.api';

interface Props {
  examId: string;
  examTitle: string;
}

export default function DeleteExamButton({ examId, examTitle }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await examApi.deleteGlobalExam(examId);
      setIsOpen(false);
      router.refresh(); // Refresh to reflect deletion
    } catch (error) {
      console.error('Failed to delete exam:', error);
      alert('Failed to delete exam.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 w-full px-4 py-3 text-left text-xs font-black uppercase tracking-widest text-rose-500 hover:bg-rose-500/10 transition-colors"
      >
        <Trash2 className="w-4 h-4" /> Terminate Exam
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => !isDeleting && setIsOpen(false)}
          />
          <div className="relative bg-[hsl(var(--card))] border border-rose-500/30 rounded-[2.5rem] shadow-2xl p-8 max-w-sm w-full animate-zoom-in">
            <div className="w-16 h-16 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-500 mx-auto border border-rose-500/20 mb-6 font-black">
              <AlertTriangle className="w-8 h-8" />
            </div>
            
            <h3 className="text-2xl font-black text-[hsl(var(--foreground))] text-center mb-2 font-display">Delete Exam?</h3>
            <p className="text-[hsl(var(--muted-foreground))] text-center text-sm font-medium mb-3">
              This will permanently delete this diagnostic node. All student results linked to this exam may be lost.
            </p>
            <p className="text-center font-black text-rose-500 mb-8 border border-rose-500/20 bg-rose-500/5 py-2 px-4 rounded-xl truncate">
              {examTitle}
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
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm Deletion'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
