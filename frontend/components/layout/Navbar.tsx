'use client';

import { School, Menu, LogOut, Layout, ChevronDown, Grid, Sun, Moon, X } from 'lucide-react';
import { useAuth } from '../../lib/contexts/AuthContext';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import { useTheme } from 'next-themes';
import { TEACHER_NAV_ITEMS, STUDENT_NAV_ITEMS } from '../../lib/constants/navigation';
import { ThemeToggle } from './ThemeToggle';

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const navItems = user?.role === 'teacher' || user?.role === 'admin' ? TEACHER_NAV_ITEMS : STUDENT_NAV_ITEMS;

  return (
    <>
      <header className="h-20 bg-[hsl(var(--background))]/80 backdrop-blur-xl border-b border-[hsl(var(--border))] px-4 md:px-8 flex items-center justify-between shrink-0 sticky top-0 z-40">
        <div className="flex items-center gap-3 md:gap-4">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen(true)}
            className="md:hidden w-11 h-11 flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] rounded-2xl transition-all"
          >
            <Menu className="w-6 h-6" />
          </button>

          {/* Brand / Context */}
          <div className="flex items-center gap-4 group cursor-default">
            <div className="w-11 h-11 bg-primary-600 rounded-2xl flex items-center justify-center shadow-glow group-hover:rotate-6 transition-all duration-500">
              <School className="text-white w-6 h-6" />
            </div>
            <div className="hidden sm:block">
              <h2 className="text-base font-black text-[hsl(var(--foreground))] tracking-tight leading-none font-display">Mr Abdallah Elhayad</h2>
              <p className="text-[10px] font-black text-primary-500 uppercase tracking-[0.25em] mt-1.5 opacity-80">Academy Portal</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 md:gap-5">
          <ThemeToggle />

          {/* Quick Sections Toggle */}
          <div className="relative">
            <button
              onClick={() => setSectionsOpen(!sectionsOpen)}
              className={clsx(
                "w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-500 border",
                sectionsOpen 
                  ? "bg-primary-600 text-white border-primary-500 shadow-glow" 
                  : "text-[hsl(var(--muted-foreground))] bg-[hsl(var(--card))] border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))] hover:text-primary-600"
              )}
            >
              <Grid className="w-5 h-5" />
            </button>

            {sectionsOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setSectionsOpen(false)} />
                <div className="absolute right-0 top-full mt-4 w-[300px] sm:w-[340px] bg-[hsl(var(--card))] rounded-[2.5rem] border border-[hsl(var(--border))] shadow-2xl z-20 p-6 animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="mb-6 flex items-center justify-between px-2">
                    <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.3em]">Quick Access</p>
                    <div className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setSectionsOpen(false)}
                          className="flex flex-col items-center gap-3 p-5 rounded-[2rem] bg-[hsl(var(--muted))]/40 hover:bg-primary-500/5 hover:border-primary-500/20 border border-transparent hover:scale-[1.02] active:scale-95 transition-all text-center group"
                        >
                          <div className="w-11 h-11 rounded-2xl bg-[hsl(var(--card))] flex items-center justify-center text-[hsl(var(--muted-foreground))] group-hover:text-primary-600 shadow-sm border border-[hsl(var(--border))] transition-colors">
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="text-[10px] font-black text-[hsl(var(--foreground))] group-hover:text-primary-600 uppercase tracking-widest whitespace-nowrap">
                            {item.label}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setOpen((p) => !p)}
              className={clsx(
                "flex items-center gap-3 pl-2 pr-4 py-2 rounded-[1.8rem] border transition-all group",
                open ? "bg-[hsl(var(--muted))] border-primary-500/20" : "bg-[hsl(var(--card))] border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))] hover:border-primary-500/20"
              )}
            >
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center shrink-0 shadow-glow group-hover:rotate-6 transition-transform">
                <span className="text-white font-black text-sm">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-black text-[hsl(var(--foreground))] leading-none">{user?.name}</p>
                <p className="text-[9px] font-black text-primary-500 uppercase tracking-widest mt-1.5">
                  {user?.role === 'student' ? 'Scholar' : 'Faculty'}
                </p>
              </div>
              <ChevronDown className={clsx('w-4 h-4 text-[hsl(var(--muted-foreground))] transition-transform duration-500', open && 'rotate-180')} />
            </button>

            {open && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                <div className="absolute right-0 top-full mt-4 w-72 bg-[hsl(var(--card))] rounded-[2rem] border border-[hsl(var(--border))] shadow-2xl z-20 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
                  <div className="p-7 bg-[hsl(var(--muted))]/30 border-b border-[hsl(var(--border))]">
                    <p className="text-base font-black text-[hsl(var(--foreground))] truncate leading-none">{user?.name}</p>
                    <p className="text-[11px] font-bold text-[hsl(var(--muted-foreground))] truncate mt-2 opacity-70 tracking-tight">{user?.email}</p>
                  </div>
                  <div className="p-3 space-y-1">
                    <Link
                      href={user?.role === 'teacher' || user?.role === 'admin' ? '/teacher/dashboard' : '/student/dashboard'}
                      className="flex items-center gap-4 px-5 py-4 text-[10px] font-black uppercase tracking-widest text-[hsl(var(--muted-foreground))] hover:text-primary-600 hover:bg-primary-500/5 rounded-2xl transition-all"
                      onClick={() => setOpen(false)}
                    >
                      <Layout className="w-4 h-4" />
                      Administrative Hub
                    </Link>
                    <button
                      onClick={() => { setOpen(false); logout(); }}
                      className="w-full flex items-center gap-4 px-5 py-4 text-[10px] font-black uppercase tracking-widest text-rose-600 hover:bg-rose-500/10 rounded-2xl transition-all"
                    >
                      <LogOut className="w-4 h-4" />
                      Terminate Sync
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[100] md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-500" onClick={() => setMobileOpen(false)} />
          <nav className="absolute top-0 left-0 bottom-0 w-[300px] bg-[hsl(var(--card))] shadow-2xl animate-in slide-in-from-left duration-500 flex flex-col p-8 border-r border-[hsl(var(--border))]">
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center shadow-glow">
                  <School className="text-white w-7 h-7" />
                </div>
                <div>
                  <span className="font-black text-[hsl(var(--foreground))] text-base block font-display">AE Academy</span>
                  <span className="text-[10px] font-black text-primary-500 uppercase tracking-widest">Portal Access</span>
                </div>
              </div>
              <button onClick={() => setMobileOpen(false)} className="w-10 h-10 flex items-center justify-center text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] rounded-xl transition-all">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-3 flex-1 overflow-y-auto pr-2">
              <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.3em] mb-6 px-4">Navigation</p>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={clsx(
                      "flex items-center gap-4 px-5 py-4 rounded-[1.8rem] text-sm font-black transition-all",
                      active ? "bg-primary-600 text-white shadow-glow" : "text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--muted))] hover:text-primary-600"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="pt-8 border-t border-[hsl(var(--border))] mt-6">
              <button
                onClick={() => { setMobileOpen(false); logout(); }}
                className="w-full py-5 text-rose-600 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 bg-rose-500/10 border border-rose-500/20 rounded-[1.5rem] hover:bg-rose-500/20 transition-all"
              >
                <LogOut className="w-4 h-4" /> Disconnect Session
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

