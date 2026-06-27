'use client';

import { useState, useEffect, useRef } from 'react';
import { Check, Copy, ExternalLink, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CreatedTeacher {
  name: string;
  slug: string;
}

interface AddTeacherModalProps {
  onClose: () => void;
  onSubmit: (data: any) => Promise<CreatedTeacher | void>;
}

const getTeacherJoinLink = (slug: string) => {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '');
  return `${baseUrl.replace(/\/$/, '')}/join/${slug}`;
};

export default function AddTeacherModal({ onClose, onSubmit }: AddTeacherModalProps) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    slug: '',
    subject: '',
    subscriptionStatus: 'trial',
  });
  const [submitting, setSubmitting] = useState(false);
  const [createdTeacher, setCreatedTeacher] = useState<CreatedTeacher | null>(null);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.showModal();
    }
    return () => {
      if (dialog) {
        dialog.close();
      }
    };
  }, []);

  const resetForm = () => {
    setForm({
      name: '',
      email: '',
      phone: '',
      password: '',
      slug: '',
      subject: '',
      subscriptionStatus: 'trial',
    });
    setCreatedTeacher(null);
    setCopied(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const teacher = await onSubmit(form);
      if (teacher?.slug) {
        setCreatedTeacher(teacher);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const teacherLink = createdTeacher ? getTeacherJoinLink(createdTeacher.slug) : '';

  const copyTeacherLink = async () => {
    if (!teacherLink) return;
    await navigator.clipboard.writeText(teacherLink);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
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
          <h2 className="text-xl font-semibold text-gray-900">Add Teacher</h2>
          <p className="mt-1 text-sm text-gray-600">Create a new teacher account and assign a trial or active subscription.</p>
        </div>

        {createdTeacher ? (
          <div className="space-y-5">
            <div className="rounded-lg border border-green-200 bg-green-50 p-4">
              <div className="flex items-center gap-2 text-green-800">
                <Check size={18} />
                <p className="font-semibold">Teacher created successfully</p>
              </div>
              <p className="mt-1 text-sm text-green-700">{createdTeacher.name}</p>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Teacher Link</label>
              <div className="flex gap-2">
                <Input value={teacherLink} readOnly className="font-mono text-xs" />
                <Button type="button" variant="outline" onClick={copyTeacherLink} title="Copy link" className="shrink-0">
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </Button>
                <a
                  href={teacherLink}
                  target="_blank"
                  rel="noreferrer"
                  title="Open link"
                  className="inline-flex shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <ExternalLink size={16} />
                </a>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={resetForm} className="gap-2">
                <Plus size={16} />
                Add Another
              </Button>
              <Button type="button" onClick={onClose}>Done</Button>
            </div>
          </div>
        ) : (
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
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Slug (Optional)</label>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} placeholder="e.g., ahmed-math" />
                <p className="text-xs text-gray-500 mt-1">Leave empty to auto-generate from name</p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Subject / Department</label>
                <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g., Mathematics, English, Science" />
              </div>
              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
                <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Subscription</label>
              <select
                value={form.subscriptionStatus}
                onChange={(e) => setForm({ ...form, subscriptionStatus: e.target.value })}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="trial">Trial</option>
                <option value="active">Active</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Creating...' : 'Create Teacher'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}