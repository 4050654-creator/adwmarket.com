'use strict';
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function VendorLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleStoreLogin = (e) => {
    e.preventDefault();
    
    // Fetch master vendor database
    const registeredVendors = JSON.parse(localStorage.getItem('registered_vendors')) || [];
    
    // Account Recovery logic
    const foundVendor = registeredVendors.find(
      (v) => v.email === email && v.password === password
    );

    if (foundVendor) {
      // Restore previous configuration/session securely
      localStorage.setItem('adw_active_seller', JSON.stringify(foundVendor));
      alert(`🔓 Welcome back ${foundVendor.storeName}! Restoring session...`);
      router.push('/seller-dashboard');
    } else {
      alert('❌ Authentication failed. Incorrect enterprise credentials or store not found.');
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#F8F9FA] px-4 py-12">
      <div className="w-full max-w-[460px] bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-[0_15px_40px_-20px_rgba(0,0,0,0.06)] space-y-8">
        
        {/* Header / Branding */}
        <div className="text-center space-y-3">
          <div className="w-12 h-12 bg-gradient-to-tr from-orange-500 to-amber-400 rounded-2xl mx-auto flex items-center justify-center font-black text-white text-base shadow-md shadow-orange-500/10">
            A
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">Store Merchant Sign In</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
              Access your centralized storefront management engine
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleStoreLogin} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">Business E-mail Address</label>
            <input 
              type="email" 
              placeholder="business@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">Security Password</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
            />
          </div>

          <button 
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider py-4 rounded-xl shadow-lg transition-all cursor-pointer mt-2"
          >
            Sign In to Storefront
          </button>
        </form>

        <div className="text-center text-[10px] font-black text-slate-500 uppercase tracking-wider">
          New merchant? <Link href="/vendor-onboarding" className="text-orange-600 hover:underline">Create Storefront</Link>
        </div>

      </div>
    </div>
  );
}