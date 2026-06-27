'use client';

import { useState, useEffect, useCallback } from 'react';
import { adminApi, type Teacher } from '@/lib/api/admin.api';
import TeacherList from './TeacherList';
import AddTeacherModal from './AddTeacherModal';
import EditTeacherModal from './EditTeacherModal';
import ConfirmDeleteDialog from './ConfirmDeleteDialog';
import { Button } from '@/components/ui/button';
import { Plus, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/input';

export default function TeacherManagement({ user }: any) {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  
  const [deleteDialog, setDeleteDialog] = useState({ open: false, teacher: null as Teacher | null });
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({ subscriptionStatus: '', status: '' });

  const fetchTeachers = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const response = await adminApi.listTeachers(page, 10, {
        search: searchQuery,
        subscriptionStatus: filters.subscriptionStatus || undefined,
        status: filters.status || undefined,
      });
      
      if (response.status === 'success') {
        setTeachers(response.data.teachers);
        if (response.data.pagination) {
          setPagination(response.data.pagination);
        }
      }
    } catch (error: any) {
      console.error('Failed to fetch teachers:', error);
      toast.error(error?.message || 'Failed to load teachers');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filters]);

  useEffect(() => {
    fetchTeachers(1);
  }, [fetchTeachers]);

  const handleAddTeacher = async (data: any) => {
    try {
      const response = await adminApi.createTeacher(data);
      if (response.status === 'success') {
        toast.success('Teacher added successfully');
        setFilters({ subscriptionStatus: '', status: '' });
        setSearchQuery('');
        fetchTeachers(1);
        return response.data.teacher;
      }
    } catch (error: any) {
      console.error('Failed to add teacher:', error);
      toast.error(error?.message || 'Failed to add teacher');
      throw error;
    }
  };

  const handleEditTeacher = async (data: any) => {
    if (!editingTeacher) return;
    try {
      const response = await adminApi.updateTeacher(editingTeacher._id, data);
      if (response.status === 'success') {
        toast.success('Teacher updated successfully');
        setShowEditModal(false);
        setEditingTeacher(null);
        fetchTeachers(pagination.page);
      }
    } catch (error: any) {
      console.error('Failed to update teacher:', error);
      toast.error(error?.message || 'Failed to update teacher');
      throw error;
    }
  };

  const handleDeleteTeacher = async () => {
    if (!deleteDialog.teacher) return;
    try {
      const response = await adminApi.deleteTeacher(deleteDialog.teacher._id);
      if (response.status === 'success') {
        toast.success('Teacher deleted successfully');
        setDeleteDialog({ open: false, teacher: null });
        fetchTeachers(1);
      }
    } catch (error: any) {
      console.error('Failed to delete teacher:', error);
      toast.error(error?.message || 'Failed to delete teacher');
    }
  };

  const handleSuspendTeacher = async (teacher: Teacher) => {
    try {
      const response = await adminApi.suspendTeacher(teacher._id);
      if (response.status === 'success') {
        toast.success('Teacher suspended successfully');
        fetchTeachers(pagination.page);
      }
    } catch (error: any) {
      console.error('Failed to suspend teacher:', error);
      toast.error(error?.message || 'Failed to suspend teacher');
    }
  };

  const handleActivateTeacher = async (teacher: Teacher) => {
    try {
      const response = await adminApi.activateTeacher(teacher._id);
      if (response.status === 'success') {
        toast.success('Teacher activated successfully');
        fetchTeachers(pagination.page);
      }
    } catch (error: any) {
      console.error('Failed to activate teacher:', error);
      toast.error(error?.message || 'Failed to activate teacher');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Teachers</h1>
          <p className="text-gray-600 mt-1">Manage all teacher accounts on your platform</p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 w-full sm:w-auto"
        >
          <Plus size={20} />
          Add Teacher
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <Input
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPagination({ ...pagination, page: 1 });
              }}
              className="pl-10"
            />
          </div>

          {/* Status Filter */}
          <select
            value={filters.status}
            onChange={(e) => {
              setFilters({ ...filters, status: e.target.value });
              setPagination({ ...pagination, page: 1 });
            }}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
          </select>

          {/* Subscription Filter */}
          <select
            value={filters.subscriptionStatus}
            onChange={(e) => {
              setFilters({ ...filters, subscriptionStatus: e.target.value });
              setPagination({ ...pagination, page: 1 });
            }}
            className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Subscriptions</option>
            <option value="trial">Trial</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Teachers List */}
      <TeacherList
        teachers={teachers}
        loading={loading}
        pagination={pagination}
        onEdit={(teacher) => {
          setEditingTeacher(teacher);
          setTimeout(() => setShowEditModal(true), 100);
        }}
        onDelete={(teacher) => setTimeout(() => setDeleteDialog({ open: true, teacher }), 100)}
        onSuspend={handleSuspendTeacher}
        onActivate={handleActivateTeacher}
        onPageChange={(page) => fetchTeachers(page)}
      />

      {/* Modals */}
      {showAddModal && (
        <AddTeacherModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddTeacher}
        />
      )}

      {showEditModal && editingTeacher && (
        <EditTeacherModal
          teacher={editingTeacher}
          onClose={() => {
            setShowEditModal(false);
            setEditingTeacher(null);
          }}
          onSubmit={handleEditTeacher}
        />
      )}

      {deleteDialog.open && deleteDialog.teacher && (
        <ConfirmDeleteDialog
          teacherName={deleteDialog.teacher.name}
          onConfirm={handleDeleteTeacher}
          onCancel={() => setDeleteDialog({ open: false, teacher: null })}
        />
      )}
    </div>
  );
}
