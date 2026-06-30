import React from 'react';
import Link from 'next/link';

export default function PrivacyPolicy() {
  return (
    <div className="bg-[#F8F9FA] min-h-screen py-16 font-sans antialiased">
      <main className="max-w-3xl mx-auto bg-white p-10 rounded-[32px] border border-slate-200/60 shadow-sm space-y-6">
        <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight border-b border-slate-100 pb-4">🔒 Privacy Policy</h1>
        <p className="text-xs font-medium text-slate-600 leading-relaxed">Effective Date: 2026</p>
        <p className="text-xs font-medium text-slate-600 leading-relaxed">
          Welcome to <strong>ADW Market</strong>. We respect your privacy and are committed to protecting your personal data. This privacy policy informs you about how we look after your personal data when you visit our marketplace and tells you about your privacy rights.
        </p>
        <h2 className="text-sm font-black text-slate-800 pt-4">1. Data We Collect</h2>
        <p className="text-xs font-medium text-slate-600 leading-relaxed">
          We may collect, use, store, and transfer different kinds of personal data about you which you provide when registering as a customer or vendor (e.g., Full Name, Email, Phone Number, Store Name, and Delivery Address).
        </p>
        <h2 className="text-sm font-black text-slate-800 pt-4">2. How We Use Your Data</h2>
        <p className="text-xs font-medium text-slate-600 leading-relaxed">
          We will only use your personal data when the law allows us to. Most commonly, we will use your data to process your logistics orders, manage vendor storefronts, and comply with legal or regulatory obligations.
        </p>
        <div className="pt-6 border-t border-slate-50">
          <Link href="/" className="bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider px-6 py-3 rounded-xl hover:bg-black transition-all">← Back to Marketplace</Link>
        </div>
      </main>
    </div>
  );
}