'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Teacher } from '@/lib/api/admin.api';

interface EditTeacherModalProps {
  teacher: Teacher;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
}

export default function EditTeacherModal({ teacher, onClose, onSubmit }: EditTeacherModalProps) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    slug: '',
    subject: '',
    subscriptionStatus: 'trial',
    status: 'pending',
    subscriptionExpiry: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (teacher) {
      setForm({
        name: teacher.name || '',
        email: teacher.email || '',
        phone: teacher.phone || '',
        slug: teacher.slug || '',
        subject: teacher.subject || '',
        subscriptionStatus: teacher.subscriptionStatus || 'trial',
        status: (teacher as any).status || 'pending',
        subscriptionExpiry: (teacher.subscriptionExpiry as string) || '',
      });
    }
  }, [teacher]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(form);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="backdrop:bg-black/50 bg-transparent p-0 m-auto rounded-xl shadow-2xl"
      style={{ maxWidth: '32rem', width: '100%' }}
      onCancel={onClose}
    >
      <div className="bg-white rounded-xl p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Edit Teacher</h2>
          <p className="mt-1 text-sm text-gray-600">Update teacher account details and subscription.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Name</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Phone</label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Slug</label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} placeholder="e.g., ahmed-math" />
              <p className="text-xs text-gray-500 mt-1">Part of invitation URL: /join/{form.slug || 'slug'}</p>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Subject / Department</label>
              <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g., Mathematics, English, Science" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Subscription Expiry</label>
              <Input type="date" value={form.subscriptionExpiry?.split('T')[0] || ''} onChange={(e) => setForm({ ...form, subscriptionExpiry: e.target.value })} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Subscription</label>
              <select
                value={form.subscriptionStatus}
                onChange={(e) => setForm({ ...form, subscriptionStatus: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="trial">Trial</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="pending">Pending</option>
                <option value="active">Active</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
