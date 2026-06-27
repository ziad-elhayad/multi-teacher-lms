import type { Metadata } from 'next';
import RegisterForm from './RegisterForm';
import Link from 'next/link';
import { School, ArrowRight, UserPlus } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Join the Academy â€” Mr Abdallah Elhayad',
  description: 'Begin your journey towards English mastery with Mr Abdallah Elhayad.',
};

const getJoinSlug = (join?: string | string[]) => {
  const value = Array.isArray(join) ? join[0] : join;
  return value && value !== 'undefined' && value !== 'null' ? value : null;
};

export default function RegisterPage({ searchParams }: { searchParams?: { join?: string | string[] } }) {
  const joinSlug = getJoinSlug(searchParams?.join);
  const loginHref = joinSlug ? `/login?join=${joinSlug}` : '/login';
  return (
    <div className="relative min-h-screen bg-[hsl(var(--background))] flex items-center justify-center p-6 lg:p-12 overflow-hidden selection:bg-primary-500/30">
      {/* Background decorations */}
      <div className="absolute top-1/3 -right-32 w-[600px] h-[600px] bg-primary-600/10 rounded-full blur-[140px] pointer-events-none -z-10 animate-pulse-slow" />
      <div className="absolute top-0 left-0 w-[400px] h-[400px] bg-primary-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />

      <div className="w-full max-w-lg lg:max-w-xl animate-fade-in py-12 relative z-10">
        <div className="text-center mb-10 space-y-4">
          <Link href="/" className="inline-flex flex-col items-center gap-4 group">
            <div className="w-16 h-16 bg-primary-600 rounded-[28px] flex items-center justify-center shadow-glow ring-4 ring-primary-500/10 group-hover:scale-110 transition-all duration-300">
               <School className="text-white w-8 h-8" />
            </div>
            <div className="space-y-1">
              <span className="font-display font-black text-[hsl(var(--foreground))] text-2xl tracking-tighter uppercase block">Initialize Profile</span>
              <span className="text-[10px] font-black text-primary-500 uppercase tracking-[0.4em] opacity-80">Academy Registry Initialization</span>
            </div>
          </Link>
        </div>

        <div className="relative bg-[hsl(var(--card))] p-10 rounded-[4rem] border border-[hsl(var(--border))] shadow-premium animate-fade-in-up">
          <div className="mb-10 text-center">
            <div className="w-12 h-12 bg-[hsl(var(--muted))] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[hsl(var(--border))]">
               <UserPlus className="w-6 h-6 text-primary-600" />
            </div>
            <h1 className="text-3xl font-black text-[hsl(var(--foreground))] tracking-tight font-display mb-2">Join the Academy</h1>
            <p className="text-[hsl(var(--muted-foreground))] font-bold text-sm tracking-tight opacity-70">Establish your node in the linguistic mastery network.</p>
          </div>

          <RegisterForm joinSlug={joinSlug} />
        </div>

        <div className="text-center mt-12 space-y-3">
          <p className="text-[10px] text-[hsl(var(--muted-foreground))] font-black uppercase tracking-[0.3em] opacity-60">
            Existing Synchronization Detected?
          </p>
          <Link href={loginHref} className="inline-flex items-center gap-3 text-primary-600 dark:text-primary-400 font-black hover:opacity-80 transition-all group font-display text-sm uppercase tracking-widest leading-none">
            Sign In to Dashboard
            <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
