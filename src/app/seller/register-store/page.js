'use client';
import { useState } from 'react';
import { auth, db } from '@/libs/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function RegisterStorePage() {
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegisterStore = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) {
        alert('Pehle login karein!');
        router.push('/login');
        return;
      }

      // Automatically 'stores' table/collection ban jaye gi aur seller ki UID as store ID use ho gi
      await setDoc(doc(db, 'stores', user.uid), {
        id: user.uid,
        sellerId: user.uid,
        storeName: storeName,
        description: description,
        createdAt: serverTimestamp(),
      });

      alert('Aapka store kamyabi se ban gaya hai!');
      router.push('/seller/dashboard'); // Seller dashboard par redirect
    } catch (error) {
      console.error('Store registration error:', error.message);
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <Navbar />
      <main className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <h1 className="text-2xl font-black text-slate-900 mb-2 text-center">Apna Store Banayein</h1>
          <p className="text-xs text-slate-500 mb-6 text-center">Saman (products) lagane ke liye apni dukan ka naam register karein.</p>
          
          <form onSubmit={handleRegisterStore} className="flex flex-col gap-4">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Store Name / Shop Title</label>
              <input type="text" required value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="Ahmad Electronics" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Store Description</label>
              <textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Hum behtareen quality ki chezain bechte hain..." rows="3" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm resize-none"></textarea>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-orange-600 hover:bg-orange-705 text-white font-bold py-3 rounded-xl mt-2 transition cursor-pointer">
              {loading ? 'Store Register Horaha Hai...' : 'Store Register Karein'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}