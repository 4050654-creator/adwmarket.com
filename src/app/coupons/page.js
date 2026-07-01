'use client';
import Navbar from '@/components/Navbar';
export default function CouponsPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-xl font-black text-slate-900 mb-4">Coupons & Offers</h1>
        <p className="text-sm text-slate-600">No active coupons available.</p>
      </main>
    </div>
  );
}