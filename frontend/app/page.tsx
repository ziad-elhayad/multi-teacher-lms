import type { Metadata } from 'next';
import Link from 'next/link';

// Build Version: 2026.04.18.2018 (Force Refresh)

export const metadata: Metadata = {
  title: 'Mr Abdallah Elhayad — English Mastery',
  description: 'Welcome to the official learning platform of Mr Abdallah Elhayad.',
};

import { ThemeToggle } from '@/components/layout/ThemeToggle';

export default function HomePage() {
  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-[hsl(var(--background))] relative overflow-hidden px-6 py-20">
      {/* Floating Header Actions */}
      <div className="absolute top-8 right-8 z-50">
        <ThemeToggle />
      </div>
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full bg-mesh opacity-30 dark:opacity-20 -z-10" />
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-primary-200/20 dark:bg-primary-500/10 rounded-full blur-[120px] -z-10 animate-spin-slow" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-brand-200/20 dark:bg-brand-500/10 rounded-full blur-[120px] -z-10 animate-spin-slow" style={{ animationDirection: 'reverse' }} />

      <div className="w-full max-w-4xl text-center space-y-16 animate-fade-in relative z-10">
        {/* Branding Cluster */}
        <div className="flex flex-col items-center gap-10">
          <div className="relative group">
            <div className="absolute -inset-6 bg-gradient-to-tr from-primary-500 to-brand-500 rounded-[3.5rem] blur-2xl group-hover:blur-3xl transition-all duration-700 opacity-20 group-hover:opacity-40" />
            <div className="w-32 h-32 bg-primary-600 dark:bg-primary-500 shadow-premium rounded-[3rem] flex items-center justify-center text-white text-5xl font-black relative z-10 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 ease-out border-4 border-white/10">
              AE
            </div>
          </div>
          
          <div className="space-y-6">
            <h1 className="font-display text-7xl md:text-9xl font-black text-[hsl(var(--foreground))] tracking-tightest leading-[0.8] drop-shadow-sm">
              Mr Abdallah <br />
              <span className="text-gradient block mt-4">Elhayad</span>
            </h1>
            <div className="flex items-center justify-center gap-6">
              <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[hsl(var(--border))]" />
              <p className="text-[10px] font-black text-[hsl(var(--muted-foreground))] uppercase tracking-[0.8em]">
                 English Language Consultant
              </p>
              <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[hsl(var(--border))]" />
            </div>
          </div>
        </div>

        {/* Dynamic Action Zone */}
        <div className="max-w-md mx-auto space-y-5">
          <Link 
            href="/login" 
            className="group w-full h-24 bg-primary-600 hover:bg-primary-700 text-white font-black rounded-[2.5rem] shadow-glow transition-all duration-500 active:scale-95 flex items-center justify-center gap-5 text-xl overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite] pointer-events-none" />
            <span className="relative z-10">Enter the Platform</span>
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center transition-all group-hover:bg-white/30 group-hover:translate-x-2 relative z-10">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </div>
          </Link>
          
          <Link 
            href="/register" 
            className="w-full h-20 bg-[hsl(var(--card))] dark:bg-[hsl(var(--card))]/40 backdrop-blur-md hover:bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] font-bold rounded-[2.5rem] border border-[hsl(var(--border))] shadow-premium transition-all duration-500 active:scale-95 flex items-center justify-center gap-2 text-sm"
          >
            New here? <span className="text-primary-600 font-black">Create an account</span>
          </Link>
        </div>

        {/* Trust Indicators */}
        <div className="pt-10 flex flex-wrap justify-center gap-x-12 gap-y-6">
          {[
            { label: 'Quality Content', color: 'bg-primary-500' },
            { label: 'Academic Mastery', color: 'bg-brand-500' },
            { label: 'Verified Skills', color: 'bg-accent-500' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 font-black uppercase tracking-[0.3em] text-[10px] text-[hsl(var(--muted-foreground))] group cursor-default">
              <div className={`w-2 h-2 ${item.color} rounded-full shadow-sm transition-transform group-hover:scale-150 duration-300`} />
              {item.label}
            </div>
          ))}
        </div>
      </div>

      {/* Footer Minimalist Tag */}
      <div className="absolute bottom-10 left-0 w-full flex justify-center">
         <p className="text-[10px] text-[hsl(var(--muted-foreground))] font-bold uppercase tracking-[0.4em]">
            Curated by AE Studio • 2026
         </p>
      </div>
    </main>
  );
}
