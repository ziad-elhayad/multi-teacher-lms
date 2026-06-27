'use client';

import { type Teacher } from '@/lib/api/admin.api';
import { Mail, Phone, Users, Book, Trash2, Edit2, Power, Copy, ExternalLink } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface TeacherListProps {
  teachers: Teacher[];
  loading: boolean;
  pagination: { page: number; limit: number; total: number; pages: number };
  onEdit: (teacher: Teacher) => void;
  onDelete: (teacher: Teacher) => void;
  onSuspend: (teacher: Teacher) => void;
  onActivate: (teacher: Teacher) => void;
  onPageChange: (page: number) => void;
}

const getTeacherJoinLink = (slug?: string | null) => {
  if (!slug || slug === 'undefined' || slug === 'null') return null;
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '');
  return `${baseUrl.replace(/\/$/, '')}/join/${slug}`;
};

export default function TeacherList({
  teachers,
  loading,
  pagination,
  onEdit,
  onDelete,
  onSuspend,
  onActivate,
  onPageChange,
}: TeacherListProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="p-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!teachers || teachers.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center shadow-sm">
        <Users className="mx-auto text-gray-400 mb-4" size={48} />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No teachers found</h3>
        <p className="text-gray-600">Get started by adding your first teacher to the platform.</p>
      </div>
    );
  }

  const getSubscriptionBadgeColor = (status: string) => {
    const colors: Record<string, string> = {
      trial: 'bg-yellow-100 text-yellow-800',
      active: 'bg-green-100 text-green-800',
      suspended: 'bg-red-100 text-red-800',
      expired: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusBadgeColor = (isActive: boolean, isSuspended?: boolean) => {
    if (isSuspended) return 'bg-red-100 text-red-800';
    if (isActive) return 'bg-green-100 text-green-800';
    return 'bg-yellow-100 text-yellow-800';
  };

  const getStatusLabel = (isActive: boolean, subscription: string) => {
    if (subscription === 'suspended') return 'Suspended';
    return isActive ? 'Active' : 'Pending';
  };

  const copyTeacherLink = async (slug?: string | null) => {
    const link = getTeacherJoinLink(slug);
    if (!link) return;
    await navigator.clipboard.writeText(link);
  };

  const renderLink = (teacher: Teacher, compact = false) => {
    const teacherLink = getTeacherJoinLink(teacher.slug);
    const textClass = compact
      ? 'min-w-0 flex-1 truncate font-mono text-xs'
      : 'truncate text-sm font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded';
    const iconSize = compact ? 14 : 16;

    return (
      <div className={compact ? 'flex items-center gap-2 rounded bg-blue-50 px-2 py-1 text-blue-700' : 'flex max-w-xs items-center gap-2'}>
        <span className={textClass} title={teacherLink || undefined}>
          {teacherLink || 'No link yet'}
        </span>
        <button
          type="button"
          onClick={() => copyTeacherLink(teacher.slug)}
          disabled={!teacherLink}
          className={compact ? 'shrink-0 p-1 disabled:text-gray-300' : 'p-2 hover:bg-blue-100 rounded-lg transition-colors text-blue-600 disabled:text-gray-300 disabled:hover:bg-transparent'}
          title={teacherLink ? 'Copy link' : 'No link yet'}
        >
          <Copy size={iconSize} />
        </button>
        <a
          href={teacherLink || '#'}
          target="_blank"
          rel="noreferrer"
          className={compact ? `shrink-0 p-1 ${teacherLink ? '' : 'pointer-events-none text-gray-300'}` : `p-2 rounded-lg transition-colors ${teacherLink ? 'hover:bg-blue-100 text-blue-600' : 'pointer-events-none text-gray-300'}`}
          title={teacherLink ? 'Open link' : 'No link yet'}
        >
          <ExternalLink size={iconSize} />
        </a>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="hidden md:block">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Teacher</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Invitation Link</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Students</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Subscription</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {teachers.map((teacher) => (
                <tr key={teacher._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                        {teacher.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{teacher.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-600">{teacher.subject || '-'}</span>
                  </td>
                  <td className="px-6 py-4">{renderLink(teacher)}</td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail size={14} />
                        {teacher.email}
                      </div>
                      {teacher.phone && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone size={14} />
                          {teacher.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 font-medium text-gray-900">
                      <Users size={16} />
                      {teacher.totalStudents || 0}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getSubscriptionBadgeColor(teacher.subscriptionStatus)}`}>
                      {teacher.subscriptionStatus.charAt(0).toUpperCase() + teacher.subscriptionStatus.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(teacher.isActive, teacher.subscriptionStatus === 'suspended')}`}>
                      {getStatusLabel(teacher.isActive, teacher.subscriptionStatus)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(teacher.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => onEdit(teacher)} className="p-2 hover:bg-blue-100 rounded-lg transition-colors text-blue-600" title="Edit">
                        <Edit2 size={16} />
                      </button>
                      {teacher.subscriptionStatus !== 'suspended' ? (
                        <button onClick={() => onSuspend(teacher)} className="p-2 hover:bg-orange-100 rounded-lg transition-colors text-orange-600" title="Suspend">
                          <Power size={16} />
                        </button>
                      ) : (
                        <button onClick={() => onActivate(teacher)} className="p-2 hover:bg-green-100 rounded-lg transition-colors text-green-600" title="Activate">
                          <Power size={16} />
                        </button>
                      )}
                      <button onClick={() => onDelete(teacher)} className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600" title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden p-4 space-y-4">
          {teachers.map((teacher) => (
            <div key={teacher._id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                    {teacher.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{teacher.name}</p>
                    <p className="text-sm text-gray-600">{teacher.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => onEdit(teacher)} className="p-2 hover:bg-blue-100 rounded-lg transition-colors text-blue-600" title="Edit">
                    <Edit2 size={16} />
                  </button>
                  {teacher.subscriptionStatus !== 'suspended' ? (
                    <button onClick={() => onSuspend(teacher)} className="p-2 hover:bg-orange-100 rounded-lg transition-colors text-orange-600" title="Suspend">
                      <Power size={16} />
                    </button>
                  ) : (
                    <button onClick={() => onActivate(teacher)} className="p-2 hover:bg-green-100 rounded-lg transition-colors text-green-600" title="Activate">
                      <Power size={16} />
                    </button>
                  )}
                  <button onClick={() => onDelete(teacher)} className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600" title="Delete">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm mb-3">
                {teacher.subject && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Book size={14} />
                    {teacher.subject}
                  </div>
                )}
                {teacher.phone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone size={14} />
                    {teacher.phone}
                  </div>
                )}
                <div className="flex items-center gap-2 text-gray-600">
                  <Users size={14} />
                  {teacher.totalStudents || 0} students
                </div>
                {renderLink(teacher, true)}
              </div>

              <div className="flex gap-2">
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getSubscriptionBadgeColor(teacher.subscriptionStatus)}`}>
                  {teacher.subscriptionStatus}
                </span>
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeColor(teacher.isActive, teacher.subscriptionStatus === 'suspended')}`}>
                  {getStatusLabel(teacher.isActive, teacher.subscriptionStatus)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {pagination.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} teachers
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-4 py-2 border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Previous
            </button>
            {Array.from({ length: pagination.pages }).map((_, i) => (
              <button
                key={i + 1}
                onClick={() => onPageChange(i + 1)}
                className={`w-10 h-10 rounded-lg transition-colors ${
                  pagination.page === i + 1
                    ? 'bg-blue-600 text-white'
                    : 'border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="px-4 py-2 border border-gray-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}