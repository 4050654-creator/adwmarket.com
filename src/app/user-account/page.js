'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function UserAccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [myOrders, setMyOrders] = useState([]);

  useEffect(() => {
    // 1. Load active authenticated profile session safely
    try {
      const storedUser = JSON.parse(localStorage.getItem('adw_user') || 'null');
      if (storedUser && (storedUser.name || storedUser.email)) {
        setUser(storedUser);
      } else {
        alert('⚠️ Please sign in or register your account to access profile.');
        router.push('/register');
      }
    } catch (err) {
      console.error("Session parsing error:", err);
      router.push('/register');
    }

    // 2. Load orders history
    const allOrders = JSON.parse(localStorage.getItem('adw_orders') || '[]');
    setMyOrders(allOrders);
  }, [router]);

  // Switch roles dynamically for testing capabilities
  const switchRole = (newRole) => {
    if (user) {
      const updatedUser = { ...user, role: newRole };
      localStorage.setItem('adw_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  };

  // Secure active account session drop
  const handleLogout = () => {
    localStorage.removeItem('adw_user');
    setUser(null);
    alert('🚪 You have been signed/logged out successfully!');
    router.push('/register');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 font-sans flex items-center justify-center p-4">
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Redirecting to sign in...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-16">
      <main className="max-w-5xl mx-auto px-4 py-12 space-y-10">
        
        {/* Profile Info & Secure Logout Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-10 shadow-sm text-center max-w-xl mx-auto space-y-8">
          <div className="w-20 h-20 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto text-3xl">
            👤
          </div>

          <div>
            <h1 className="text-xl font-black text-slate-800 uppercase tracking-tight">
              Welcome, {user ? user.name : 'Loading...'}
            </h1>
            <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-wider max-w-xs mx-auto leading-relaxed">
              Logged in as: <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-black">{user.role}</span>
            </p>
          </div>

          {/* Role Switcher Controller for Testing Account Views */}
          <div className="pt-4 border-t border-slate-50 flex justify-center gap-2">
            <button 
              onClick={() => switchRole('buyer')} 
              className={`text-[8px] font-black px-4 py-2 rounded-lg cursor-pointer uppercase tracking-wider transition ${user?.role === 'buyer' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-500'}`}
            >
              Set as Buyer
            </button>
            <button 
              onClick={() => switchRole('seller')} 
              className={`text-[8px] font-black px-4 py-2 rounded-lg cursor-pointer uppercase tracking-wider transition ${user?.role === 'seller' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-500'}`}
            >
              Set as Seller
            </button>
          </div>

          {/* Active Session Secure Logout Button */}
          <div className="pt-4 border-t border-slate-50">
            <button 
              onClick={handleLogout}
              className="w-full bg-red-50 text-red-600 border border-red-100 text-[10px] font-black py-3.5 rounded-xl hover:bg-red-100 transition uppercase tracking-wider cursor-pointer shadow-sm"
            >
              🚪 Sign out / Logout
            </button>
          </div>
        </div>

        {/* Dynamic Multi-Profile Management Portals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Buyer / Customer Orders Panel */}
          <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-slate-800 border-b border-slate-50 pb-4 mb-4">
                <span className="text-xl">🛍️</span>
                <h2 className="text-xs font-black uppercase tracking-tight">My Buyer Order History</h2>
              </div>
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {myOrders.length === 0 ? (
                  <p className="text-[9px] font-bold text-slate-400 py-6 uppercase tracking-wider text-center">You haven&apos;t placed any logistics orders yet.</p>
                ) : (
                  myOrders.map((ord, idx) => (
                    <div key={idx} className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex justify-between items-center">
                      <div>
                        <span className="block text-[9px] font-extrabold text-slate-800 uppercase">Order ID: {ord.orderId}</span>
                        <span className="block text-[8px] font-bold text-slate-400 mt-0.5">{ord.date}</span>
                      </div>
                      <div className="text-right">
                        <span className="block text-xs font-black text-slate-900">Rs. {ord.total}</span>
                        <span className="inline-block mt-1 bg-amber-50 text-amber-600 text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg border border-amber-100">{ord.status || 'Pending'}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-50">
              <Link href="/" className="block w-full bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-black text-center py-3.5 rounded-xl hover:bg-slate-100 transition uppercase tracking-wider shadow-sm cursor-pointer">
                Continue Shopping as Buyer
              </Link>
            </div>
          </div>

          {/* Conditional Seller / Vendor Dashboard Hub Panel - Visible ONLY to registered Sellers */}
          {user && user.role === 'seller' ? (
            <div className="bg-white border border-orange-100 rounded-3xl p-8 shadow-sm flex flex-col justify-between ring-1 ring-orange-50">
              <div>
                <div className="flex items-center gap-2 text-slate-800 border-b border-slate-50 pb-4 mb-4">
                  <span className="text-xl">🏪</span>
                  <h2 className="text-xs font-black uppercase tracking-tight text-orange-600">Seller / Vendor Hub</h2>
                </div>
                <p className="text-[9px] font-bold text-slate-400 leading-relaxed mb-6 uppercase tracking-wider">
                  Manage your store inventory, upload products, track vendor payouts, and monitor live sales from the vendor seller dashboard.
                </p>
              </div>
              <div className="space-y-4">
                <Link href="/seller-dashboard" className="block w-full bg-orange-500 text-white text-[10px] font-black text-center py-4 rounded-xl hover:bg-orange-600 transition uppercase tracking-wider shadow-sm cursor-pointer">
                  Go to Seller Dashboard
                </Link>
                <Link href="/seller" className="block w-full bg-slate-900 text-white text-[10px] font-black text-center py-4 rounded-xl hover:bg-black transition uppercase tracking-wider shadow-sm cursor-pointer">
                  Manage Vendor Shop Items
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-slate-800 border-b border-slate-50 pb-4 mb-4">
                  <span className="text-xl">🏪</span>
                  <h2 className="text-xs font-black uppercase tracking-tight">Vendor Services</h2>
                </div>
                <p className="text-[9px] font-bold text-slate-400 leading-relaxed mb-6 uppercase tracking-wider">
                  Create your own vendor shop on ADW Market, list electronics and crafting items, and access the store control system.
                </p>
              </div>
              <Link href="/register" className="block w-full bg-slate-900 text-white text-[10px] font-black text-center py-4 rounded-xl hover:bg-black transition uppercase tracking-wider shadow-sm cursor-pointer">
                Register as a Vendor/Seller
              </Link>
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
