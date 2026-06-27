/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { User, GraduationCap, Users, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'react-hot-toast';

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

export default function JoinTeacherPage() {
  const params = useParams();
  const router = useRouter();
  const rawSlug = params.slug;
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;
  const hasValidSlug = Boolean(slug && slug !== 'undefined' && slug !== 'null');
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTeacher = async () => {
      try {
        const response = await fetch(`/api/v1/join/${slug}`);
        const data = await response.json();

        if (data.status === 'success') {
          setTeacher(data.data.teacher);
          // Store slug in localStorage for authentication flow
          localStorage.setItem('invitationSlug', slug as string);
        } else {
          setError(data.message || 'Teacher not found');
        }
      } catch (err) {
        setError('Failed to load teacher information');
      } finally {
        setLoading(false);
      }
    };

    if (hasValidSlug) {
      fetchTeacher();
    } else {
      setError('Invalid invitation link.');
      setLoading(false);
    }
  }, [hasValidSlug, slug]);

  const handleGetStarted = () => {
    // Store the invitation slug in localStorage
    localStorage.setItem('invitationSlug', slug as string);

    // Redirect to login page
    router.push(`/login?join=${slug}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <Skeleton className="w-24 h-24 rounded-full mx-auto mb-4" />
          <Skeleton className="h-8 w-3/4 mx-auto mb-2" />
          <Skeleton className="h-4 w-1/2 mx-auto mb-6" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  if (error || !teacher) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Teacher Not Found</h1>
          <p className="text-gray-600 mb-6">
            {error || 'The invitation link is invalid or the teacher does not exist.'}
          </p>
          <Button onClick={() => router.push('/')} className="w-full">
            Go to Homepage
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
        {/* Teacher Avatar */}
        <div className="flex flex-col items-center mb-6">
          {teacher.avatarUrl ? (
            <img
              src={teacher.avatarUrl}
              alt={teacher.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold border-4 border-white shadow-lg">
              {teacher.name.charAt(0).toUpperCase()}
            </div>
          )}

          <h1 className="text-2xl font-bold text-gray-900 mt-4">{teacher.name}</h1>
          {teacher.subject && (
            <p className="text-gray-600 flex items-center gap-2 mt-1">
              <GraduationCap size={16} />
              {teacher.subject}
            </p>
          )}
        </div>

        {/* Teacher Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{teacher.totalStudents}</p>
            <p className="text-sm text-gray-600">Students</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <GraduationCap className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900 capitalize">{teacher.subscriptionStatus}</p>
            <p className="text-sm text-gray-600">Status</p>
          </div>
        </div>

        {/* Description */}
        <div className="text-center mb-6">
          <p className="text-gray-600">
            Join {teacher.name}&apos;s class to access courses, lessons, and materials.
            Start your learning journey today!
          </p>
        </div>

        {/* Get Started Button */}
        <Button
          onClick={handleGetStarted}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg"
        >
          Get Started
          <ArrowRight className="ml-2" size={20} />
        </Button>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-4">
          By joining, you agree to connect with this teacher
        </p>
      </div>
    </div>
  );
}
