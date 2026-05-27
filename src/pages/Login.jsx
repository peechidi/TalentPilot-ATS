import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LockKeyhole, Mail } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { DEMO_LOGINS } from '../constants';
import { isSupabaseConfigured } from '../lib/supabase';

export default function Login() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const signIn = useAuthStore((state) => state.signIn);
  const [form, setForm] = useState(DEMO_LOGINS.admin);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await signIn(form);
      toast.success('Welcome back');
      navigate('/');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-mist lg:grid-cols-[1.05fr_0.95fr]">
      <section className="flex items-center px-6 py-10 lg:px-16">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-md bg-ink font-black text-white">TP</div>
            <div>
              <p className="text-lg font-black text-ink">TalentPilot</p>
              <p className="text-sm text-slate-500">Multi-tenant ATS MVP</p>
            </div>
          </div>

          <div className="panel p-6">
            <h1 className="text-2xl font-black text-ink">Sign in</h1>
            <p className="mt-2 text-sm text-slate-500">Use Supabase Auth credentials for an admin or customer recruiter.</p>
            {!isSupabaseConfigured && (
              <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local` before signing in.
              </div>
            )}

            <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
              <label className="block">
                <span className="label">Email</span>
                <div className="mt-1 flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
                  <Mail size={16} className="text-slate-400" />
                  <input className="w-full py-2 text-sm outline-none" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
                </div>
              </label>
              <label className="block">
                <span className="label">Password</span>
                <div className="mt-1 flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
                  <LockKeyhole size={16} className="text-slate-400" />
                  <input className="w-full py-2 text-sm outline-none" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
                </div>
              </label>
              <button className="btn-primary w-full" disabled={submitting || !isSupabaseConfigured}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button className="btn-secondary" onClick={() => setForm(DEMO_LOGINS.admin)}>Admin Login</button>
              <button className="btn-secondary" onClick={() => setForm(DEMO_LOGINS.customer)}>Customer Login</button>
            </div>
          </div>
        </div>
      </section>
      <section className="hidden bg-ink p-10 text-white lg:flex lg:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-teal-200">First customer ready</p>
          <h2 className="mt-4 max-w-xl text-5xl font-black leading-tight">A focused recruiting company for teams.</h2>
          <p className="mt-5 max-w-lg text-base text-slate-300">Manage jobs, candidates, resume assessments, and a live hiring board without custom backend overhead.</p>
        </div>
      </section>
    </div>
  );
}
