import AdminSidebar from '@/components/layout/AdminSidebar';
import Navbar from '@/components/layout/Navbar';
import { redirect } from 'next/navigation';
import { getServerAuthUser } from '@/lib/server/auth';

export const metadata = {
  title: 'Admin Dashboard',
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getServerAuthUser();
  
  if (!user) redirect('/login');
  if (user.role !== 'admin') {
    redirect(user.role === 'student' ? '/student/dashboard' : '/teacher/dashboard');
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
