'use strict';
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/libs/firebase'; 
import { collection, addDoc } from 'firebase/firestore';

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    
    // --- SECURITY PASSWORD VALIDATION ---
    if (password.length < 8) {
      alert('⚠️ Password must be at least 8 characters long.');
      return;
    }
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[^a-zA-Z0-9]/.test(password);
    
    if (!hasLetter || !hasNumber || !hasSymbol) {
      alert('⚠️ Password must include letters, numbers, and special symbols for strong security.');
      return;
    }
    // ------------------------------------

    setLoading(true);

    try {
      const docRef = await addDoc(collection(db, "users"), {
        fullName,
        email,
        password,
        userType: "customer",
        createdAt: new Date().toISOString()
      });

      // Account bante hi session save karein taake Navbar mein foran show ho jaye
      const activeUserData = { 
        id: docRef.id, 
        fullName, 
        email, 
        userType: "customer" 
      };
      localStorage.setItem('adw_active_user', JSON.stringify(activeUserData));

      alert('🎉 SUCCESS: Your account has been created successfully!');
      router.push('/profile'); 
    } catch (error) {
      console.error("Error adding document: ", error);
      alert('❌ Failed to save user in database.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#F8F9FA] px-4 py-12">
      <div className="w-full max-w-[460px] bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-[0_15px_40px_-20px_rgba(0,0,0,0.06)] space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">Customer Registration</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
            Create your online customer account
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">Full Name</label>
            <input 
              type="text" placeholder="Arham Dadi Wala" value={fullName} onChange={(e) => setFullName(e.target.value)} required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 transition-all"
            />
          </div>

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
              type="password" placeholder="•••••••• (Min 8 chars, Letters, Numbers, Symbols)" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider py-4 rounded-xl shadow-lg transition-all cursor-pointer mt-2 disabled:opacity-70"
          >
            {loading ? 'Registering...' : 'Register Account'}
          </button>
        </form>

        <div className="flex justify-between items-center text-[10px] font-black text-slate-500 uppercase tracking-wider mt-4">
          <div>Already have an account? <Link href="/login" className="text-indigo-600 hover:underline">Login</Link></div>
          <div><Link href="/forgot-password" className="text-rose-600 hover:underline font-black">Forgot Password?</Link></div>
        </div>
      </div>
    </div>
  );
}