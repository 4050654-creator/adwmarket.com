'use client';
import Navbar from '@/components/Navbar';
export default function FollowedStoresPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-xl font-black text-slate-900 mb-4">Followed Stores</h1>
        <p className="text-sm text-slate-600">You are not following any stores yet.</p>
      </main>
    </div>
  );
}