import React from 'react';
import Link from 'next/link';

export function metadata() {
  return { title: 'Terms of Service | ADW Market' };
}

export default function TermsOfService() {
  return (
    <div className="bg-[#F8F9FA] min-h-screen py-16 font-sans antialiased">
      <main className="max-w-3xl mx-auto bg-white p-10 rounded-[32px] border border-slate-200/60 shadow-sm space-y-6">
        <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight border-b border-slate-100 pb-4">📜 Terms of Service</h1>
        <p className="text-xs font-medium text-slate-600 leading-relaxed">Effective Date: 2026</p>
        <p className="text-xs font-medium text-slate-600 leading-relaxed">
          Please read these terms of service carefully before accessing or using the <strong>ADW Market</strong> platform. By accessing or using any part of the site, you agree to be bound by these terms of service.
        </p>
        <h2 className="text-sm font-black text-slate-800 pt-4">1. Vendor Storefronts & Commissions</h2>
        <p className="text-xs font-medium text-slate-600 leading-relaxed">
          Vendors are allowed to list items on the marketplace. A platform commission (e.g., 5% or 3%) is automatically deducted from gross inventory values on logistics orders to maintain operational sustainability.
        </p>
        <h2 className="text-sm font-black text-slate-800 pt-4">2. Limitation of Liability</h2>
        <p className="text-xs font-medium text-slate-600 leading-relaxed">
          ADW Market acts as a digital asset marketplace and storefront facilitator. We are not directly liable for individual physical delivery disputes between buyers and remote vendors, but we ensure order records are transparently preserved.
        </p>
        <div className="pt-6 border-t border-slate-50">
          <Link href="/" className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider px-6 py-3 rounded-xl hover:bg-black transition-all">← Back to Marketplace</Link>
        </div>
      </main>
    </div>
  );
}