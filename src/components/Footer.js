'use client';
import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 py-12">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Column 1: Logo & Info */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xs">A</span>
            <span className="text-base font-black text-slate-900 tracking-tight">ADW MARKET</span>
          </div>
          <p className="text-[10px] font-medium text-slate-500 leading-relaxed max-w-xs">
            A highly optimized digital asset marketplace and vendor storefront platform. Built for seamless transactions and secure deliveries.
          </p>
        </div>

        {/* Column 2: Marketplace Links */}
        <div className="flex flex-col gap-3">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-1">Marketplace</h4>
          <Link href="/" className="text-[11px] font-bold text-slate-600 hover:text-slate-900 transition">Home Feed</Link>
          <Link href="/shop/1" className="text-[11px] font-bold text-slate-600 hover:text-slate-900 transition">All Stores</Link>
          <Link href="/checkout" className="text-[11px] font-bold text-slate-600 hover:text-slate-900 transition">Shopping Basket</Link>
        </div>

        {/* Column 3: Vendor Portal Links */}
        <div className="flex flex-col gap-3">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-1">Vendor Portal</h4>
          <Link href="/seller-dashboard" className="text-[11px] font-bold text-slate-600 hover:text-slate-900 transition">Dashboard</Link>
          <Link href="/seller-dashboard/new-listing" className="text-[11px] font-bold text-slate-600 hover:text-slate-900 transition">Add New Listing</Link>
        </div>

        {/* Column 4: Support & Social Links */}
        <div className="flex flex-col gap-3">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-1">Support & Social</h4>
          <span className="text-[11px] font-medium text-slate-500">Need help with an order?</span>
          
          <button 
            onClick={() => {
              navigator.clipboard.writeText("adwsupportcenter@gmail.com");
              alert("Email address copied to clipboard!");
            }}
            className="text-[11px] font-black text-blue-600 hover:underline break-words transition cursor-pointer text-left"
            title="Click to copy email address"
          >
            adwsupportcenter@gmail.com
          </button>
          <span className="text-[8px] text-slate-400 -mt-2">📄 Click to copy email</span>

          <div className="mt-2 pt-2 border-t border-slate-50">
            <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">Connect with us</span>
            <a 
              href="https://www.youtube.com/@Arhamdadiwala" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 border border-red-100 px-3 py-2 rounded-xl hover:bg-red-100 transition text-[10px] font-black tracking-wider shadow-sm"
            >
              <span className="text-base">▶️</span> YouTube Channel
            </a>
          </div>
        </div>

      </div>

      {/* Bottom Copyright */}
      <div className="max-w-7xl mx-auto px-4 mt-12 pt-6 border-t border-slate-50 flex flex-col md:flex-row justify-between items-center gap-4 text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">
        <span>© 2026 ADW MARKET. ALL RIGHTS RESERVED.</span>
        <div className="flex items-center gap-6">
          <Link href="/privacy-policy" className="hover:text-slate-600 transition">Privacy Policy</Link>
          <Link href="/terms-of-service" className="hover:text-slate-600 transition">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}