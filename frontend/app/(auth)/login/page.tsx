import type { Metadata } from 'next';
import LoginForm from './LoginForm';
import Link from 'next/link';
import { School, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Platform Login — Mr Abdallah Elhayad',
  description: 'Log in to the platform administration portal.',
};

export default function LoginPage() {
  return (
    <div className="relative min-h-screen bg-[hsl(var(--background))] flex items-center justify-center p-6 lg:p-12 overflow-hidden selection:bg-primary-500/30">
      {/* Background decorations */}
      <div className="absolute top-1/4 -right-20 w-[600px] h-[600px] bg-primary-600/10 rounded-full blur-[120px] pointer-events-none -z-10 animate-float" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-600/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="w-full max-w-lg lg:max-w-xl animate-fade-in relative z-10">
        <div className="text-center mb-10 space-y-4">
          <Link href="/" className="inline-flex flex-col items-center gap-4 group">
            <div className="w-16 h-16 bg-primary-600 rounded-[24px] flex items-center justify-center shadow-glow ring-4 ring-primary-500/10 group-hover:scale-110 transition-transform duration-300">
               <School className="text-white w-8 h-8" />
            </div>
            <div className="space-y-1">
              <span className="font-display font-black text-[hsl(var(--foreground))] text-2xl tracking-tighter uppercase block">Platform Portal</span>
              <span className="text-[10px] font-black text-primary-500 uppercase tracking-[0.3em] opacity-80">Admin & Teacher Access Only</span>
            </div>
          </Link>
        </div>

        <div className="relative bg-[hsl(var(--card))] p-10 rounded-[3.5rem] border border-[hsl(var(--border))] shadow-premium animate-fade-in-up">
          <div className="mb-8 text-center sm:text-left">
            <h1 className="font-display text-3xl font-black text-[hsl(var(--foreground))] leading-none">Platform Login</h1>
            <p className="mt-3 text-[hsl(var(--muted-foreground))] font-bold text-sm tracking-tight opacity-70">
              Admin and teacher authentication only. Students should access their teacher's portal.
            </p>
          </div>

          <LoginForm />
        </div>

        <div className="text-center mt-12 space-y-3">
          <div className="flex items-center justify-center gap-2 text-[10px] text-[hsl(var(--muted-foreground))] font-black uppercase tracking-[0.3em] opacity-60">
            <ShieldCheck className="w-4 h-4" />
            <span>Authorized Personnel Only</span>
          </div>
        </div>
      </div>
    </div>
  );
}
