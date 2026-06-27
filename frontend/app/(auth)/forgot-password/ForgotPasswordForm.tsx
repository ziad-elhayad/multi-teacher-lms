'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api/client';

type Step = 'IDENTIFIER' | 'OTP';

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('IDENTIFIER');
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Step 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return setError('Please enter your email or phone number.');

    setLoading(true);
    setError('');
    setMessage('');
    try {
      await apiClient.post('/auth/forgot-password', { identifier: identifier.trim() });
      setStep('OTP');
      setMessage('A 6-digit code has been sent to your account.');
    } catch (err: any) {
      setError(err.message || 'Failed to send reset code.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP and Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return setError('Please enter the 6-digit code.');
    if (newPassword.length < 8) return setError('Password must be at least 8 characters.');
    if (newPassword !== confirmPassword) return setError('Passwords do not match.');

    setLoading(true);
    setError('');
    try {
      await apiClient.post('/auth/verify-reset-otp', {
        identifier: identifier.trim(),
        otp: otp.trim(),
        newPassword,
      });
      setMessage('Password reset successfully! Redirecting...');
      setTimeout(() => {
        router.push('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Invalid code or reset failed.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'IDENTIFIER') {
    return (
      <form onSubmit={handleRequestOtp} className="space-y-6 animate-fade-in">
        {error && <div className="bg-rose-500/10 border-2 border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-black px-5 py-4 rounded-3xl animate-shake flex items-center gap-3">{error}</div>}
        {message && <div className="bg-emerald-500/10 border-2 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-black px-5 py-4 rounded-3xl flex items-center gap-3">{message}</div>}

        <div className="space-y-2">
          <label className="block text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest pl-1">Email or Phone Number</label>
          <input
            type="text"
            className="input-field"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="e.g. user@gmail.com or 01xxxxxxxxx"
            required
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full !py-5 text-lg shadow-glow">
          {loading ? 'Sending Code...' : 'Send Reset Code'}
        </button>

        <div className="text-sm text-center pt-2">
          <Link href="/login" className="text-primary-600 hover:text-primary-700 font-bold uppercase tracking-widest text-[10px]">
            Back to Login
          </Link>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleResetPassword} className="space-y-6 animate-fade-in relative z-10">
      {error && <div className="bg-rose-500/10 border-2 border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-black px-5 py-4 rounded-3xl animate-shake flex items-center gap-3">{error}</div>}
      {message && <div className="bg-emerald-500/10 border-2 border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-black px-5 py-4 rounded-3xl flex items-center gap-3">{message}</div>}

      <div className="bg-primary-500/10 p-5 rounded-2xl border border-primary-500/20 flex items-start gap-4">
        <div className="text-primary-600 dark:text-primary-400 mt-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-xs text-[hsl(var(--muted-foreground))] leading-relaxed font-bold">
          We&apos;ve dispatched a 6-digit verification code to <span className="text-[hsl(var(--foreground))]">{identifier}</span>. Confirm identities below to proceed.
        </p>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest pl-1">Security Code</label>
        <input
          type="text"
          maxLength={6}
          className="input-field text-center text-3xl tracking-[0.5em] font-black h-16 !bg-[hsl(var(--card))]"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          placeholder="000000"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest pl-1">New Master Password</label>
        <input
          type="password"
          className="input-field !bg-[hsl(var(--card))]"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="••••••••••••"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest pl-1">Confirm Protocol</label>
        <input
          type="password"
          className="input-field !bg-[hsl(var(--card))]"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••••••"
          required
        />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full !py-5 text-lg shadow-glow">
        {loading ? 'Reconfiguring...' : 'Apply New Protocol'}
      </button>

      <div className="text-sm text-center pt-2">
        <button 
          type="button" 
          onClick={() => setStep('IDENTIFIER')}
          className="text-primary-600 hover:text-primary-700 font-bold uppercase tracking-widest text-[10px]"
        >
          Use Different Identifier
        </button>
      </div>
    </form>
  );
}

