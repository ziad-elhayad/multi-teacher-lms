'use client';

import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';

interface ConfirmDeleteDialogProps {
  teacherName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDeleteDialog({ teacherName, onConfirm, onCancel }: ConfirmDeleteDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (dialogRef.current) {
      dialogRef.current.showModal();
    }
    return () => {
      if (dialogRef.current) {
        dialogRef.current.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="backdrop:bg-black/50 bg-transparent p-0 m-auto rounded-xl shadow-2xl"
      style={{ maxWidth: '28rem', width: '100%' }}
      onCancel={onCancel}
    >
      <div className="bg-white rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900">Delete Teacher</h3>
        <p className="mt-2 text-sm text-gray-600">Are you sure you want to delete <strong>{teacherName}</strong>? This action cannot be undone.</p>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={onConfirm}>Delete</Button>
        </div>
      </div>
    </dialog>
  );
}
