import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Users, ShieldCheck, Mail, Calendar, Trash2 } from 'lucide-react';
import Link from 'next/link';
import StudentDeleteButton from '@/components/dashboard/StudentDeleteButton';

export const metadata: Metadata = {
  title: 'Students Management',
  description: 'View and manage all enrolled students.',
};

export const dynamic = 'force-dynamic';

import api from '@/src/api/axios';

async function fetchStudents(token: string) {
  try {
    const res: any = await api.get('/auth/students', {
      headers: { Cookie: `jwt=${token}` },
    });
    return res.data?.students || res.students || [];
  } catch (error) {
    console.error('Fetch error:', error);
    return []; // Return empty array instead of null to prevent redirect loop
  }
}

async function deleteStudentAction(token: string, studentId: string) {
  try {
    await api.delete(`/auth/students/${studentId}`, {
      headers: { Cookie: `jwt=${token}` },
    });
  } catch (error) {
    console.error('Failed to delete student:', error);
  }
}

export default async function StudentsManagementPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const token = cookies().get('jwt')?.value;
  if (!token) redirect('/login');

  if (searchParams.deleteId) {
    await deleteStudentAction(token, searchParams.deleteId);
    redirect('/teacher/students?deleted=1');
  }

  const students = await fetchStudents(token);
  if (!students) redirect('/login');

  return (
    <div className="space-y-10 animate-fade-in pb-20 max-w-6xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-6">
        <div>
          <h1 className="text-4xl font-black text-[hsl(var(--foreground))] tracking-tight font-display">Student Records</h1>
          <p className="text-[hsl(var(--muted-foreground))] mt-1 text-sm font-bold uppercase tracking-widest leading-loose">
            Manage your academic community
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-5 py-2 bg-primary-500/10 text-primary-600 dark:text-primary-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-primary-500/20 shadow-sm">
            {students.length} Total Registered
          </span>
        </div>
      </div>

      {searchParams.deleted === '1' && (
        <div className="bg-rose-500/10 border border-rose-500/20 p-5 rounded-[2rem] flex items-center gap-4 text-rose-600 text-sm font-black uppercase tracking-widest animate-in slide-in-from-top duration-500">
          <Trash2 className="w-5 h-5" />
          Student record removed from archive.
        </div>
      )}

      <div className="bg-[hsl(var(--card))] rounded-[3rem] border border-[hsl(var(--border))] shadow-premium overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[hsl(var(--muted))]/50 border-b border-[hsl(var(--border))]">
              <tr>
                <th className="text-left px-10 py-6 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">Student Node</th>
                <th className="text-left px-10 py-6 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">Registry Date</th>
                <th className="text-left px-10 py-6 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">Verification</th>
                <th className="text-right px-10 py-6 font-black text-[10px] text-[hsl(var(--muted-foreground))] uppercase tracking-[0.2em]">Administration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[hsl(var(--border))]">
              {students.map((student: any) => (
                <tr key={student._id} className="group hover:bg-[hsl(var(--muted))]/30 transition-colors">
                  <td className="px-10 py-7">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center text-white font-black text-xs transition-all group-hover:rotate-6 group-hover:scale-110 shadow-glow">
                        {student.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-black text-[hsl(var(--foreground))] text-lg group-hover:text-primary-600 transition-colors">{student.name}</p>
                        <div className="flex items-center gap-2 text-[hsl(var(--muted-foreground))] opacity-70">
                          <Mail className="w-3 h-3" />
                          <span className="text-xs font-bold">{student.email}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-7">
                    <div className="flex items-center gap-3 text-[hsl(var(--muted-foreground))]">
                      <Calendar className="w-4 h-4 opacity-40" />
                      <span className="font-bold text-[13px]">{new Date(student.createdAt).toLocaleDateString()}</span>
                    </div>
                  </td>
                  <td className="px-10 py-7">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                      student.status === 'active' 
                        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-600 border-amber-500/20'
                    }`}>
                      {student.status === 'active' ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-10 py-7 text-right">
                    <StudentDeleteButton id={student._id} name={student.name} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {students.length === 0 && (
        <div className="bg-[hsl(var(--card))] rounded-[3rem] p-32 text-center border border-[hsl(var(--border))] shadow-premium">
           <div className="w-24 h-24 bg-[hsl(var(--muted))] rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-[hsl(var(--muted-foreground))] opacity-20">
              <Users className="w-12 h-12" />
           </div>
           <h3 className="text-2xl font-black text-[hsl(var(--foreground))] font-display">Registry Empty</h3>
           <p className="text-[hsl(var(--muted-foreground))] mt-3 font-medium">Student records will manifest here upon system enrollment.</p>
        </div>
      )}
    </div>
  );
}
