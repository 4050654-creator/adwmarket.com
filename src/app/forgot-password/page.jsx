'use strict';
'use client';
import { useState } from 'react';
import { db } from '@/libs/firebase'; 
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. E-mail dhoondhein database mein
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        alert('❌ No account found with this e-mail address.');
        setLoading(false);
        return;
      }

      // 2. Password Security Validation check karein reset karte waqt bhi
      if (newPassword.length < 8) {
        alert('⚠️ New password must be at least 8 characters long.');
        setLoading(false);
        return;
      }
      const hasLetter = /[a-zA-Z]/.test(newPassword);
      const hasNumber = /\d/.test(newPassword);
      const hasSymbol = /[^a-zA-Z0-9]/.test(newPassword);
      
      if (!hasLetter || !hasNumber || !hasSymbol) {
        alert('⚠️ New password must include letters, numbers, and special symbols.');
        setLoading(false);
        return;
      }

      // 3. User ka document update karein
      let docId = '';
      querySnapshot.forEach((document) => {
        docId = document.id;
      });

      const userDocRef = doc(db, "users", docId);
      await updateDoc(userDocRef, {
        password: newPassword
      });

      alert('🔒 Password successfully updated! You can now login with your new password.');
      setEmail('');
      setNewPassword('');

    } catch (error) {
      console.error("Error resetting password: ", error);
      alert('❌ Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#F8F9FA] px-4 py-12">
      <div className="w-full max-w-[460px] bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-[0_15px_40px_-20px_rgba(0,0,0,0.06)] space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">Forgot Password</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
            Recover your account securely
          </p>
        </div>

        <form onSubmit={handlePasswordReset} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">E-mail Address</label>
            <input 
              type="email" placeholder="user@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">New Password</label>
            <input 
              type="password" placeholder="•••••••• (Min 8 chars, letters, numbers, symbols)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 transition-all"
            />
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-black uppercase tracking-wider py-4 rounded-xl shadow-lg transition-all cursor-pointer mt-2 disabled:opacity-70"
          >
            {loading ? 'Updating Password...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  );
}