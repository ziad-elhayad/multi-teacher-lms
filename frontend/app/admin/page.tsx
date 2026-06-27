import { getServerAuthUser } from '@/lib/server/auth';
import { redirect } from 'next/navigation';
import AdminDashboard from '@/components/admin/AdminDashboard';

export const metadata = {
  title: 'Dashboard | Admin',
};

export default async function AdminDashboardPage() {
  const user = await getServerAuthUser();
  
  if (!user || user.role !== 'admin') {
    redirect('/login');
  }

  return <AdminDashboard user={user} />;
}
