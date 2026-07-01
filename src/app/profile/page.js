'use strict';
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { db } from '@/libs/firebase'; 
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // 1. Check karein ke local storage mein active user mojood hai ya nahi
    const activeUser = localStorage.getItem('adw_active_user');
    
    if (!activeUser) {
      setLoading(false);
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(activeUser);
    
    // 2. Real-time data verification (Database se update fetch karna)
    const verifyUserSession = async () => {
      try {
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("email", "==", parsedUser.email));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          let dbUser = null;
          querySnapshot.forEach((doc) => {
            dbUser = { id: doc.id, ...doc.data() };
          });
          setUser(dbUser);
        } else {
          // Agar database se account delete/not found ho
          localStorage.removeItem('adw_active_user');
          router.push('/login');
        }
      } catch (error) {
        console.error("Database sync error:", error);
        setUser(parsedUser); // Agar internet issue ho toh local storage wala data show karein
      } finally {
        setLoading(false);
      }
    };

    verifyUserSession();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('adw_active_user');
    alert('ログアウトしました (Logged out successfully)');
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest animate-pulse">Loading your dashboard...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="text-center space-y-2">
          <h1 className="text-lg font-black text-slate-900 uppercase">Access Denied</h1>
          <p className="text-xs font-semibold text-slate-500">Please sign in to view your profile and dashboard.</p>
        </div>
      </div>
    );
  }

  const isSeller = user.userType === 'vendor';
  const profileInitial = user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U';

  return (
    <div className="bg-slate-50 min-h-screen">
      
      {/* Mini Header / Navigation */}
      <header className="bg-white border-b border-slate-100 px-6 py-4 flex justify-between items-center">
        <Link href="/" className="text-xs font-black text-slate-900 uppercase tracking-wider">Home Store</Link>
        <button onClick={handleLogout} className="bg-rose-50 hover:bg-rose-100 text-rose-600 text-[10px] font-black uppercase tracking-wider px-4 py-2.5 rounded-xl transition-all cursor-pointer">
          Logout
        </button>
      </header>
      
      <main className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {/* Welcome Banner */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm mb-6 sm:mb-8 flex flex-col sm:flex-row items-center gap-6">
          <div className="bg-indigo-600 text-white w-20 h-20 rounded-full flex items-center justify-center font-black text-2xl flex-shrink-0 shadow-lg shadow-indigo-500/10">
            {profileInitial}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 capitalize tracking-tight">Welcome, {user.fullName}</h1>
            <p className="text-xs font-semibold text-slate-500">{user.email}</p>
            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
              isSeller ? 'bg-orange-50 text-orange-700 border border-orange-100' : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
            }`}>
              {isSeller ? 'Seller Account' : 'Customer Account'}
            </span>
          </div>
        </div>

        {/* Dynamic Dashboards Section */}
        {isSeller ? (
          /* SELLER DASHBOARD VIEW */
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
            <div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight">Seller Dashboard Control Panel</h2>
              <p className="text-xs font-medium text-slate-400 mt-1">Manage your products, storefront settings, and check online metrics.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <Link href="/seller-dashboard" className="bg-orange-600 hover:bg-orange-500 text-white text-center py-4 rounded-2xl text-xs font-black uppercase tracking-wider shadow-lg transition cursor-pointer">
                Go to Store Dashboard
              </Link>
              <Link href="/vendor-onboarding" className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-center py-4 rounded-2xl text-xs font-black uppercase tracking-wider transition cursor-pointer">
                Edit Store Settings
              </Link>
            </div>
          </div>
        ) : (
          /* CUSTOMER DASHBOARD VIEW */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <span className="text-2xl mb-3 block">📦</span>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">My Orders</h3>
                <p className="text-xs font-medium text-slate-500 mt-1">Track, review, or cancel your placed store orders.</p>
              </div>
              <Link href="/orders" className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-center py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition">
                Open Orders
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <span className="text-2xl mb-3 block">🌟</span>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">My Favorites</h3>
                <p className="text-xs font-medium text-slate-500 mt-1">Access your saved and favorite items quickly.</p>
              </div>
              <Link href="/favorites" className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-center py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition">
                Open Favorites
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <span className="text-2xl mb-3 block">🏢</span>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Start Selling</h3>
                <p className="text-xs font-medium text-slate-500 mt-1">Want to sell your own items? Setup your storefront.</p>
              </div>
              <Link href="/vendor-onboarding" className="bg-indigo-600 hover:bg-indigo-500 text-white text-center py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition">
                Register a Store
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <span className="text-2xl mb-3 block">⭐</span>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">My Reviews</h3>
                <p className="text-xs font-medium text-slate-500 mt-1">Check all product reviews you have submitted.</p>
              </div>
              <Link href="/reviews" className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-center py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition">
                Open Reviews
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}