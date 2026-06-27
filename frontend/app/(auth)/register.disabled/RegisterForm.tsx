'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/contexts/AuthContext';
import { authApi } from '@/lib/api/auth.api';
import { User, Mail, Phone, Lock, BookOpen, GraduationCap } from 'lucide-react';

interface RegisterFormProps {
  joinSlug?: string | null;
}

const normalizeJoinSlug = (slug?: string | null) => {
  const value = String(slug || '').trim();
  return value && value !== 'undefined' && value !== 'null' ? value : null;
};

export default function RegisterForm({ joinSlug }: RegisterFormProps) {
  const { login, setInvitationSlug } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', level: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [teacherInfo, setTeacherInfo] = useState<{ name: string; subject: string } | null>(null);
  const [hasTeacherInvite, setHasTeacherInvite] = useState(false);

  useEffect(() => {
    const validSlug = normalizeJoinSlug(joinSlug) || normalizeJoinSlug(localStorage.getItem('invitationSlug'));
    if (!validSlug) {
      localStorage.removeItem('invitationSlug');
      setInvitationSlug(null);
      return;
    }

    setInvitationSlug(validSlug);
    setHasTeacherInvite(true);
    // Fetch teacher info to show the student who is joining.
    fetch(`/api/v1/join/${validSlug}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'success') {
          setTeacherInfo({
            name: data.data.teacher.name,
            subject: data.data.teacher.subject,
          });
        }
      })
      .catch(err => console.error('Failed to fetch teacher info:', err));
  }, [joinSlug, setInvitationSlug]);

  const validatePhone = (raw: string) => {
    const v = String(raw || '').replace(/\s+/g, '').trim();
    if (!/^01[0125]\d{8}$/.test(v)) return 'Ø±Ù‚Ù… Ø§Ù„Ù‡Ø§ØªÙ ØºÙŠØ± ØµØ§Ù„Ø­. Ù…Ø«Ø§Ù„: 01XXXXXXXXX';
    return '';
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.level) {
      setError('ÙŠØ±Ø¬Ù‰ Ø§Ø®ØªÙŠØ§Ø± Ø§Ù„Ø³Ù†Ø© Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠØ©');
      return;
    }
    const phoneErr = validatePhone(form.phone);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    setLoading(true);
    setError('');
    try {
      await authApi.register({ ...form, phone: form.phone.replace(/\s+/g, '').trim() });
      // Auto-login after registration
      await login(form.email, form.password);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const levels = [
    'Ø£ÙˆÙ„Ù‰ Ø¥Ø¹Ø¯Ø§Ø¯ÙŠ',
    'ØªØ§Ù†ÙŠØ© Ø¥Ø¹Ø¯Ø§Ø¯ÙŠ',
    'ØªØ§Ù„ØªØ© Ø¥Ø¹Ø¯Ø§Ø¯ÙŠ',
    'Ø£ÙˆÙ„Ù‰ Ø«Ø§Ù†ÙˆÙŠ',
    'ØªØ§Ù†ÙŠØ© Ø«Ø§Ù†ÙˆÙŠ',
    'ØªØ§Ù„ØªØ© Ø«Ø§Ù†ÙˆÙŠ',
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6 relative z-10">
      {hasTeacherInvite && (
        <div className="bg-blue-50 border-2 border-blue-200 text-blue-800 text-sm font-medium px-5 py-4 rounded-2xl flex items-center gap-3">
          <GraduationCap className="w-5 h-5 flex-shrink-0" />
          <div>
            <p className="font-bold">{teacherInfo ? `Joining ${teacherInfo.name}'s class` : 'Joining through teacher invitation'}</p>
            {teacherInfo?.subject && <p className="text-xs opacity-75">{teacherInfo.subject}</p>}
          </div>
        </div>
      )}
      
      {error && (
        <div className="bg-rose-500/10 border-2 border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm font-black px-5 py-4 rounded-3xl animate-shake flex items-center gap-3 text-right dir-rtl" dir="rtl">
          <svg className="w-6 h-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          {error}
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="name" className="block text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest pl-1">
            Full Name
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <User className="w-5 h-5 text-[hsl(var(--muted-foreground))] group-focus-within:text-primary-500 transition-colors" />
            </div>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={form.name}
              onChange={handleChange}
              className="input-field !pl-12 focus:shadow-xl focus:shadow-primary-500/5 transition-all"
              placeholder="Your Full Name"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="level" className="block text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest pl-1">
            Academic Level
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <BookOpen className="w-5 h-5 text-[hsl(var(--muted-foreground))] group-focus-within:text-primary-500 transition-colors" />
            </div>
            <select
              id="level"
              name="level"
              required
              value={form.level}
              onChange={handleChange}
              className="input-field !pl-12 focus:shadow-xl focus:shadow-primary-500/5 transition-all appearance-none text-right font-bold text-[hsl(var(--foreground))]"
              style={{ direction: 'rtl' }}
            >
              <option value="" disabled>Ø§Ø®ØªØ± Ù…Ø³ØªÙˆØ§Ùƒ Ø§Ù„Ø¯Ø±Ø§Ø³ÙŠ</option>
              {levels.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="block text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest pl-1">
            Email Address
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="w-5 h-5 text-[hsl(var(--muted-foreground))] group-focus-within:text-primary-500 transition-colors" />
            </div>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={handleChange}
              className="input-field !pl-12 focus:shadow-xl focus:shadow-primary-500/5 transition-all"
              placeholder="name@example.com"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="phone" className="block text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest pl-1">
            Phone Number
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Phone className="w-5 h-5 text-[hsl(var(--muted-foreground))] group-focus-within:text-primary-500 transition-colors" />
            </div>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              required
              value={form.phone}
              onChange={handleChange}
              className="input-field !pl-12 focus:shadow-xl focus:shadow-primary-500/5 transition-all"
              placeholder="01XXXXXXXXX"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="block text-xs font-black text-[hsl(var(--muted-foreground))] uppercase tracking-widest pl-1">
            Create Password
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="w-5 h-5 text-[hsl(var(--muted-foreground))] group-focus-within:text-primary-500 transition-colors" />
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={handleChange}
              className="input-field !pl-12 focus:shadow-xl focus:shadow-primary-500/5 transition-all"
              placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full !py-4 text-base shadow-glow mt-4 group overflow-hidden"
      >
        <div className="absolute inset-0 bg-white/20 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300" />
        <span className="relative z-10 flex items-center justify-center gap-3">
          {loading ? (
            <>
              <span className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin" />
              Initializing Profileâ€¦
            </>
          ) : (
            <>
              Unlock Premium Access
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </>
          )}
        </span>
      </button>

      <p className="text-[10px] text-[hsl(var(--muted-foreground))] text-center font-black uppercase tracking-widest">
        By initializing access you agree to our <span className="text-primary-600 border-b border-primary-200">Protocol</span> and <span className="text-primary-600 border-b border-primary-200">Privacy</span>.
      </p>
    </form>
  );
}
