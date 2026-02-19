
import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

const AuthScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Secret Admin Access Logic - Hidden from UI
    if (email.trim().toLowerCase() === 'admin' && password === 'anish898') {
      localStorage.setItem('nexus_admin_session', 'true');
      window.location.reload();
      return;
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      console.error(err);
      setError("Authorization Failed. Please verify credentials or contact system administrator.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#020617] relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none"></div>
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/10 rounded-full blur-[150px] animate-pulse"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-600/5 rounded-full blur-[150px]"></div>

      <div className="relative z-10 w-full max-w-lg">
        <div className="bg-slate-900/40 backdrop-blur-3xl border border-white/10 p-12 rounded-[4rem] shadow-[0_0_100px_rgba(0,0,0,0.5)] glow-border animate-reveal">
          <div className="text-center mb-12">
            <div className="w-20 h-20 bg-blue-600 rounded-3xl mx-auto flex items-center justify-center shadow-[0_0_40px_rgba(37,99,235,0.4)] mb-8 float">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0014 11V4h7v2.5" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 11c0 3.517 1.009 6.799 2.753 9.571m3.44-2.04l-.054-.09A10.003 10.003 0 0110 11V4H3v2.5" />
              </svg>
            </div>
            <h1 className="text-5xl font-black text-white tracking-tighter font-pro">NEXUS CORE</h1>
            <p className="text-blue-500 font-black text-[10px] uppercase tracking-[0.6em] mt-3">Advanced Personnel Verification</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] ml-1">Access Identity</label>
              <input 
                type="text" required value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email or Personnel ID"
                className="w-full px-8 py-6 bg-black/40 border border-white/5 rounded-3xl focus:border-blue-500 outline-none transition-all text-white font-bold placeholder:text-slate-800"
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] ml-1">Security Keyphrase</label>
              <input 
                type="password" required value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-8 py-6 bg-black/40 border border-white/5 rounded-3xl focus:border-blue-500 outline-none transition-all text-white font-bold placeholder:text-slate-800"
              />
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl animate-bounce">
                <p className="text-red-400 text-[10px] font-black uppercase text-center tracking-tighter leading-tight">{error}</p>
              </div>
            )}

            <button 
              type="submit" disabled={loading}
              className="w-full py-7 bg-blue-600 hover:bg-blue-700 text-white rounded-[2.5rem] font-black text-xs uppercase tracking-[0.5em] shadow-2xl transition-all disabled:opacity-50 active:scale-95"
            >
              {loading ? 'Decrypting...' : (isLogin ? 'Establish Link' : 'Register Profile')}
            </button>
          </form>

          <div className="mt-12 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-[10px] font-black text-slate-600 hover:text-blue-400 uppercase tracking-[0.3em] transition-colors"
            >
              {isLogin ? "Bypass to Registration Hub" : "Return to Authentication Terminal"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
