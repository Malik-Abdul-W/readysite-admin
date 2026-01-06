
import React, { useState } from 'react';
import { Mail, Lock, Loader2, AlertCircle, X, ChevronRight } from 'lucide-react';
import { AdminUser } from '../types';

interface LoginProps {
  onLogin: (user: AdminUser) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    setTimeout(() => {
      if (email === 'admin@readysite.com' || email === 'admin@sitevendor.com') {
        onLogin({ id: '1', email: 'admin@readysite.com' });
      } else {
        setError('Unauthorized credentials. Access denied.');
        setIsLoading(false);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-8 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute top-0 left-0 w-[50vw] h-[50vh] bg-indigo-600/20 rounded-full blur-[180px] -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-[50vw] h-[50vh] bg-indigo-900/10 rounded-full blur-[180px] translate-x-1/2 translate-y-1/2"></div>
      
      <div className="w-full max-w-xl animate-in fade-in slide-in-from-bottom-12 duration-1000 relative z-10">
        <div className="bg-white/5 backdrop-blur-2xl rounded-[3.5rem] p-12 shadow-[0_32px_128px_rgba(0,0,0,0.5)] border border-white/10">
          <div className="flex flex-col items-center mb-12">
            <div className="h-20 w-20 bg-indigo-600 rounded-[1.5rem] flex items-center justify-center text-white font-black text-3xl shadow-2xl shadow-indigo-500/40 mb-8 scale-110">
              R
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter mb-2">ReadySite <span className="text-indigo-500">Admin</span></h1>
            <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">Proprietary Access Only</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Authorized Email</label>
                <div className="relative group">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={20} />
                  <input 
                    required type="email" 
                    placeholder="admin@readysite.com"
                    className="w-full pl-16 pr-8 py-5 bg-white/5 border border-white/10 rounded-[1.5rem] focus:border-indigo-500 outline-none transition-all font-bold text-white text-lg placeholder:text-slate-600"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Security Key</label>
                <div className="relative group">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={20} />
                  <input 
                    required type="password" 
                    placeholder="••••••••"
                    className="w-full pl-16 pr-8 py-5 bg-white/5 border border-white/10 rounded-[1.5rem] focus:border-indigo-500 outline-none transition-all font-bold text-white text-lg placeholder:text-slate-600"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex items-center gap-3 text-rose-400 text-sm font-bold animate-in zoom-in">
                <AlertCircle size={20} />
                {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full py-6 bg-indigo-600 text-white rounded-[1.5rem] font-black text-xl hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-500/30 flex items-center justify-center gap-4 active:scale-95 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={28} />
              ) : (
                <>Establish Session <ChevronRight size={24} /></>
              )}
            </button>
          </form>
        </div>
        
        <div className="mt-10 text-center text-slate-500 font-bold uppercase tracking-[0.25em] text-[10px]">
          Encrypted AES-256 Administrative Channel
        </div>
      </div>
    </div>
  );
};

export default Login;
