'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { User, GraduationCap, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import StudentAuth from '@/components/student/StudentAuth';

interface Teacher {
  _id: string;
  name: string;
  slug: string;
  subject: string;
  avatar: string | null;
  avatarUrl: string | null;
  subscriptionStatus: string;
  totalStudents: number;
}

export default function TeacherPortalPage() {
  const params = useParams();
  const router = useRouter();
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const response = await fetch(`/api/join/${params.slug}`);
        const data = await response.json();

        if (data.status === 'success') {
          setTeacher(data.data.teacher);
          // Store teacher slug for authentication
          localStorage.setItem('teacherSlug', params.slug as string);
        } else {
          setError(data.message || 'Teacher not found');
        }
      } catch (err) {
        setError('Failed to load teacher information');
      } finally {
        setLoading(false);
      }
    };

    if (params.slug) {
      fetchTeacher();
    }
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-4xl w-full">
          <Skeleton className="w-full h-64 rounded-xl mb-6" />
          <Skeleton className="h-8 w-3/4 mb-2" />
          <Skeleton className="h-4 w-1/2 mb-6" />
        </div>
      </div>
    );
  }

  if (error || !teacher) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Teacher Portal Not Found</h1>
          <p className="text-gray-600 mb-6">
            {error || 'The teacher portal link is invalid or does not exist.'}
          </p>
          <Button onClick={() => router.push('/')} className="w-full">
            Go to Homepage
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header with Teacher Branding */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {teacher.avatarUrl ? (
                <img
                  src={teacher.avatarUrl}
                  alt={teacher.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-blue-200"
                />
              ) : (
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-lg font-bold">
                  {teacher.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold text-gray-900">{teacher.name}</h1>
                {teacher.subject && (
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <GraduationCap size={14} />
                    {teacher.subject}
                  </p>
                )}
              </div>
            </div>
            <div className="text-sm text-gray-500">
              {teacher.totalStudents} Students
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Welcome Message */}
          <div className="space-y-6">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Welcome to {teacher.name}'s Portal
              </h2>
              <p className="text-lg text-gray-600">
                Join your teacher's classroom to access courses, lessons, and materials.
                Start your learning journey today!
              </p>
            </div>

            <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
              <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                <GraduationCap size={20} />
                What you'll get access to:
              </h3>
              <ul className="space-y-2 text-blue-800">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>Interactive courses and lessons</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>Practice materials and resources</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>Track your progress</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">✓</span>
                  <span>Direct support from {teacher.name}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Side - Auth Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <StudentAuth teacher={teacher} />
          </div>
        </div>
      </div>
    </div>
  );
}
