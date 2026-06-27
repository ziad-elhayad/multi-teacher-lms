'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../lib/contexts/AuthContext';
import clsx from 'clsx';
import { Layout, BookOpen, PlusCircle, LogOut, ChevronRight, School, Trophy, Users } from 'lucide-react';

import { TEACHER_NAV_ITEMS as navItems } from '../../lib/constants/navigation';


export default function TeacherSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="w-72 shrink-0 hidden md:flex flex-col bg-[hsl(var(--card))] border-r border-[hsl(var(--border))] h-screen sticky top-0 shadow-premium">
      {/* Academy Logo */}
      <div className="h-24 flex items-center gap-5 px-8">
        <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/30 rotate-6 group-hover:rotate-0 transition-all duration-500">
          <School className="text-white w-7 h-7" />
        </div>
        <div className="flex flex-col">
          <span className="font-black text-[hsl(var(--foreground))] tracking-tight leading-none text-lg">AE Academy</span>
          <span className="text-[10px] font-black text-primary-500 uppercase tracking-[0.3em] mt-1.5 focus:text-primary-600">Faculty Hub</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-10 space-y-2 overflow-y-auto">
        <p className="px-5 text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.25em] mb-6 opacity-70">
          Core Management
        </p>
        {navItems.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'group flex items-center gap-4 px-5 py-4 rounded-[1.5rem] text-sm font-bold transition-all duration-500',
                active
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/30 translate-x-1'
                  : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-primary-600'
              )}
            >
              <Icon className={clsx('w-6 h-6 shrink-0 transition-transform duration-500 group-hover:scale-110', active ? 'text-white' : 'text-[hsl(var(--muted-foreground))] group-hover:text-primary-600')} />
              <span className="tracking-tight">{item.label}</span>
              {active && <ChevronRight className="ml-auto w-4 h-4 opacity-70 animate-in fade-in slide-in-from-left-2" />}
            </Link>
          );
        })}
      </nav>

      {/* Status Card & User */}
      <div className="p-6">
        <div className="p-8 rounded-[2.5rem] bg-[hsl(var(--muted))]/50 border border-[hsl(var(--border))] space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-[hsl(var(--card))] rounded-2xl flex items-center justify-center shrink-0 shadow-sm border border-[hsl(var(--border))]">
              <span className="text-primary-600 font-black text-xl">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black text-[hsl(var(--foreground))] truncate tracking-tight">{user?.name}</p>
              <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest mt-1">Instructor</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full py-4 bg-[hsl(var(--card))] hover:bg-rose-500/10 text-[hsl(var(--muted-foreground))] hover:text-rose-600 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border border-[hsl(var(--border))] flex items-center justify-center gap-3 shadow-sm hover:shadow-md"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>

        </div>
      </div>
    </aside>
  );
}
