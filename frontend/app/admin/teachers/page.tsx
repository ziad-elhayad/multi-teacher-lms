import { getServerAuthUser } from '@/lib/server/auth';
import { redirect } from 'next/navigation';
import TeacherManagement from '@/components/admin/TeacherManagement';

export const metadata = {
  title: 'Teachers | Admin Dashboard',
};

export default async function TeachersPage() {
  const user = await getServerAuthUser();
  
  if (!user || user.role !== 'admin') {
    redirect('/login');
  }

  return <TeacherManagement user={user} />;
}
