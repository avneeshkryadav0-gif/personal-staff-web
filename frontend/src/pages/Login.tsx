import { useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface LoginProps {
  onLogin: (email?: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('alex@company.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) {
        setErrorMsg(error.message);
        return;
      }
      onLogin(data.user?.email || email);
      return;
    }

    setTimeout(() => {
      setLoading(false);
      onLogin(email);
    }, 350);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#171717] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-xl p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-8 h-8 rounded-md bg-[#2563EB] text-white flex items-center justify-center font-semibold text-sm">
            C
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-[#171717] leading-none">
              Chief
            </h1>
            <p className="text-xs text-[#737373] mt-0.5">AI Chief of Staff</p>
          </div>
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-[#171717]">Sign in</h2>
        <p className="text-xs text-[#737373] mt-1 mb-6">
          Access your proactive Action Inbox and approval guardrails.
        </p>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#171717] mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#2563EB] transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#171717] mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-white border border-[#E5E7EB] rounded-lg px-3.5 py-2.5 text-sm text-[#171717] focus:outline-none focus:border-[#2563EB] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                Sign In <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => onLogin('demo@chief.ai')}
            className="w-full py-2 px-3 rounded-lg bg-[#F8F9FA] hover:bg-[#E5E7EB]/60 border border-[#E5E7EB] text-xs font-medium text-[#171717] transition-colors"
          >
            Continue with Hackathon Demo Session
          </button>
        </div>
      </div>
    </div>
  );
}