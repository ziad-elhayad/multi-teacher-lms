'use client';

import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/api/admin.api';
import { ArrowUpRight, Users, TrendingUp, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalTeachers?: number;
  activeTeachers?: number;
  suspendedTeachers?: number;
  totalStudents?: number;
  totalCourses?: number;
  totalExams?: number;
  activeSubscriptions?: number;
}

export default function AdminDashboard({ user }: any) {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const response = await adminApi.getDashboard();
        if (response.success) {
          setStats(response.data.dashboard);
        }
      } catch (error: any) {
        console.error('Failed to fetch dashboard:', error);
        toast.error(error?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const StatCard = ({ title, value, icon: Icon, loading: isLoading }: any) => (
    <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          {isLoading ? (
            <Skeleton className="h-8 w-20 mt-2" />
          ) : (
            <p className="text-3xl font-bold text-gray-900 mt-2">{value || 0}</p>
          )}
        </div>
        <div className="bg-blue-50 p-3 rounded-lg">
          <Icon className="text-blue-600" size={24} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
        <p className="text-gray-600 mt-2">Here's what's happening on your platform today.</p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Teachers"
          value={stats?.totalTeachers}
          icon={Users}
          loading={loading}
        />
        <StatCard
          title="Active Teachers"
          value={stats?.activeTeachers}
          icon={TrendingUp}
          loading={loading}
        />
        <StatCard
          title="Total Students"
          value={stats?.totalStudents}
          icon={Users}
          loading={loading}
        />
        <StatCard
          title="Active Subscriptions"
          value={stats?.activeSubscriptions}
          icon={TrendingUp}
          loading={loading}
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Courses"
          value={stats?.totalCourses}
          icon={TrendingUp}
          loading={loading}
        />
        <StatCard
          title="Total Exams"
          value={stats?.totalExams}
          icon={TrendingUp}
          loading={loading}
        />
        <StatCard
          title="Suspended Teachers"
          value={stats?.suspendedTeachers}
          icon={AlertCircle}
          loading={loading}
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg border border-gray-200 p-8 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => router.push('/admin/teachers')}
            className="flex items-center gap-4 p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg hover:shadow-md transition-all border border-blue-200"
          >
            <div className="bg-blue-600 p-3 rounded-lg">
              <Users className="text-white" size={24} />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Manage Teachers</h3>
              <p className="text-sm text-gray-600">View, add, and manage teachers</p>
            </div>
            <ArrowUpRight className="text-blue-600 ml-auto" size={20} />
          </button>

          <button
            onClick={() => router.push('/admin/teachers')}
            className="flex items-center gap-4 p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-lg hover:shadow-md transition-all border border-green-200"
          >
            <div className="bg-green-600 p-3 rounded-lg">
              <Users className="text-white" size={24} />
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-gray-900">Add New Teacher</h3>
              <p className="text-sm text-gray-600">Create a new teacher account</p>
            </div>
            <ArrowUpRight className="text-green-600 ml-auto" size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
