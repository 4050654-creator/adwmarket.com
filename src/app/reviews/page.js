'use strict';
'use client';

export default function ReviewsPage() {
  return (
    <div className="bg-slate-50 min-h-screen w-full flex-1">
      <main className="max-w-4xl mx-auto px-4 py-10 w-full space-y-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h1 className="text-lg font-black text-slate-900 tracking-tight">My Reviews</h1>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-1">No reviews added yet.</p>
        </div>
      </main>
    </div>
  );
}