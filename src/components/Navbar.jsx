'use strict';
'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
// Next.js ka Image component import karein takay logo optimized ho
import Image from 'next/image';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const syncUser = () => {
      try {
        const activeVendor = localStorage.getItem('registered_store');
        const activeUser = localStorage.getItem('adw_active_user') || localStorage.getItem('adw_user');

        if (activeVendor) {
          const vendorObj = JSON.parse(activeVendor);
          setUser({
            fullName: vendorObj?.storeName || 'Vendor Store',
            userType: 'vendor'
          });
        } else if (activeUser) {
          const userObj = JSON.parse(activeUser);
          setUser({
            fullName: userObj?.fullName || userObj?.name || 'Customer',
            userType: userObj?.userType || 'customer'
          });
        } else {
          setUser(null);
        }
      } catch (e) {
        setUser(null);
      }
    };

    syncUser();
    window.addEventListener('storage', syncUser);
    
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('storage', syncUser);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adw_active_user');
    localStorage.removeItem('adw_user');
    localStorage.removeItem('registered_store');
    setUser(null);
    setDropdownOpen(false);
    alert('🚪 You have been signed/logged out successfully!');
    router.push('/register');
  };

  const profileInitial = user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U';
  const isSeller = user?.userType === 'vendor';

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm w-full">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Logo Section - PERFECTLY EDGED & PADDED CIRCLE */}
        <Link href="/" className="flex items-center gap-2 shrink-0 h-16 pl-0 pr-3 mr-auto">
          <div className="h-16 w-16 flex items-center justify-center shrink-0 overflow-hidden relative">
            <img 
              src="/adw-logo.png" 
              alt="ADW Market Logo" 
              className="absolute w-[145%] h-[145%] max-w-none object-contain"
            />
          </div>
          <span className="text-xl font-black text-slate-900 tracking-tight flex items-center">
            <span className="ml-1 text-sm tracking-wide uppercase">ADW Market</span>
          </span>
        </Link>
        {/* Logo Section End */}

        {/* Search Bar */}
        <div className="hidden md:flex flex-1 max-w-lg mx-6 relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
          <input 
            type="text" 
            placeholder="Search components, products, items..." 
            className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-2.5 pl-10 pr-4 text-[10px] font-bold outline-none focus:border-slate-200 transition"
          />
        </div>

        {/* Navigation Links & Account Section */}
        <div className="flex items-center gap-5 text-xs font-black text-slate-600 uppercase tracking-wider">
          <Link href="/" className="hover:text-slate-900 transition cursor-pointer">🏠 Home</Link>
          <Link href="/" className="hover:text-slate-900 transition cursor-pointer">🛍️ Store</Link>
          
          {/* --- ACTIVE DASHBOARD BUTTON IN NAVBAR --- */}
          {user ? (
            isSeller ? (
              <Link href="/seller-dashboard" className="bg-orange-50 text-orange-600 border border-orange-100 px-4 py-2.5 rounded-xl hover:bg-orange-100 transition text-[9px] font-black tracking-wider shadow-sm flex items-center gap-1">
                🏪 Dashboard
              </Link>
            ) : (
              <Link href="/profile" className="bg-indigo-50 text-indigo-600 border border-indigo-100 px-4 py-2.5 rounded-xl hover:bg-indigo-100 transition text-[9px] font-black tracking-wider shadow-sm flex items-center gap-1">
                👤 My Profile
              </Link>
            )
          ) : null}

          {/* Active Profile/Account Dropdown or Login Button */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl text-[10px] font-black text-slate-700 hover:bg-slate-100 transition cursor-pointer select-none"
              >
                <span className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white text-[10px]">
                  {profileInitial}
                </span>
                <span className="max-w-[65px] truncate">{user.fullName}</span>
                <span className="text-[7px] text-slate-400">▼</span>
              </button>

              {/* Active Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50 flex flex-col gap-1">
                  <div className="px-4 py-2 border-b border-slate-50">
                    <span className="block text-[8px] font-extrabold text-slate-400 uppercase tracking-wider">Logged in as</span>
                    <span className="block text-[10px] font-black text-slate-800 truncate">{user.fullName}</span>
                    <span className="inline-block mt-1 bg-slate-100 text-[7px] font-black uppercase px-2 py-0.5 rounded-md text-slate-600">
                      {isSeller ? 'Vendor' : 'Customer'}
                    </span>
                  </div>

                  {isSeller && (
                    <Link href="/seller-dashboard" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-[9px] font-extrabold text-orange-600 hover:bg-orange-50 transition cursor-pointer uppercase tracking-wider">
                      🏪 Dashboard Control
                    </Link>
                  )}

                  <Link href="/profile" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-[9px] font-extrabold text-slate-700 hover:bg-slate-50 transition cursor-pointer uppercase tracking-wider">
                    👤 My Account
                  </Link>

                  <Link href="/favorites" onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-[9px] font-extrabold text-slate-700 hover:bg-slate-50 transition cursor-pointer uppercase tracking-wider">
                    ❤️ Favorites / Wishlist
                  </Link>

                  <div className="border-t border-slate-50 pt-1 mt-1">
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-[9px] font-black text-red-600 hover:bg-red-50 transition cursor-pointer uppercase tracking-wider"
                    >
                      🚪 Logout Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link href="/register" className="bg-slate-900 text-white px-5 py-2.5 rounded-xl hover:bg-black transition shadow-sm cursor-pointer text-[9px]">
              🔐 Join / Login
            </Link>
          )}
          
          <Link href="/checkout" className="relative cursor-pointer text-base">
            🛒
          </Link>
        </div>
      </div>
    </nav>
  );
}