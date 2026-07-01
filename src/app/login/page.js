'use strict';
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/libs/firebase'; 
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email), where("password", "==", password));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        alert('❌ Invalid e-mail or password. Please try again.');
        setLoading(false);
        return;
      }

      // 1. Jaise hi login ho, user ka data local storage mein rakh lein taake profile icon/name show ho
      let loggedInUser = null;
      querySnapshot.forEach((doc) => {
        loggedInUser = { id: doc.id, ...doc.data() };
      });

      localStorage.setItem('adw_active_user', JSON.stringify(loggedInUser));

      alert('🎉 Login Successful! Redirecting to your profile dashboard.');
      
      // 2. User ko direct un ke profile dashboard par bhej dein
      router.push('/profile');

    } catch (error) {
      console.error("Login error: ", error);
      alert('❌ An error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#F8F9FA] px-4 py-12">
      <div className="w-full max-w-[460px] bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-[0_15px_40px_-20px_rgba(0,0,0,0.06)] space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">Customer Login</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
            Access your customer dashboard
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">E-mail Address</label>
            <input 
              type="email" placeholder="user@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">Password</label>
            <input 
              type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider py-4 rounded-xl shadow-lg transition-all cursor-pointer mt-2 disabled:opacity-70"
          >
            {loading ? 'Logging in...' : 'Login Account'}
          </button>
        </form>

        <div className="text-center text-[10px] font-black text-slate-500 uppercase tracking-wider">
          Don&apos;t have an account? <Link href="/register" className="text-indigo-600 hover:underline">Register</Link>
        </div>
      </div>
    </div>
  );
}
