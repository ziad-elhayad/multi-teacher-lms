import StudentSidebar from '@/components/layout/StudentSidebar';
import Navbar from '@/components/layout/Navbar';
import { redirect } from 'next/navigation';
import { getServerAuthUser } from '@/lib/server/auth';

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await getServerAuthUser();
  if (!user) redirect('/login');
  if (user.role !== 'student' && user.role !== 'admin' && user.role !== 'teacher') redirect('/teacher/dashboard');
  const isPending = user.status === 'pending';


  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex">
      <StudentSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {isPending ? (
            <div className="bg-amber-500/10 border-2 border-amber-500/20 p-8 rounded-[2.5rem] text-amber-600 dark:text-amber-400">
              <h1 className="text-2xl font-black mb-3 font-display">Administrative Sync Pending</h1>
              <p className="text-sm font-bold opacity-80 leading-relaxed">
                Your student node is awaiting faculty authentication. Full access to learning assets will be granted upon verification.
              </p>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
