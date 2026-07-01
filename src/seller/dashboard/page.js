'use client';
import { useState } from 'react';
import { auth, db } from '@/libs/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import Navbar from '@/components/Navbar';

export default function SellerDashboard() {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [imageLink, setImageLink] = useState('');
  const [stock, setStock] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const user = auth.currentUser;
      if (!user) return alert('Pehle login karein!');

      // Automatically 'products' table/collection ban jaye gi database mein
      await addDoc(collection(db, 'products'), {
        storeId: user.uid,
        sellerId: user.uid,
        title: title,
        price: Number(price),
        image: imageLink, // Product ki photo ka direct URL/link
        stock: Number(stock),
        createdAt: serverTimestamp(),
      });

      alert('Product kamyabi se store par lag ਗਈ hai!');
      setTitle('');
      setPrice('');
      setImageLink('');
      setStock('');
    } catch (error) {
      console.error('Product upload error:', error);
      alert('Masla aya: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mb-8">
          <h1 className="text-2xl font-black text-slate-900 mb-2">Seller Control Panel 🎛️</h1>
          <p className="text-sm text-slate-500">Yahan se aap apni nayi product aur saman dukan par laga sakte hain.</p>
        </div>

        {/* Product Uploader Form */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <h2 className="text-lg font-black text-slate-800 mb-6 uppercase tracking-wider border-b border-slate-50 pb-3">Nayi Product Lagayein</h2>
          
          <form onSubmit={handleAddProduct} className="flex flex-col gap-5">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Product Title / Name</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Wireless Gaming Mouse" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Price ($)</label>
                <input type="number" required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="29.99" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Stock Quantity</label>
                <input type="number" required value={stock} onChange={(e) => setStock(e.target.value)} placeholder="50" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Product Photo URL (Direct Link)</label>
              <input type="url" required value={imageLink} onChange={(e) => setImageLink(e.target.value)} placeholder="https://images.unsplash.com/..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
              <p className="text-[10px] text-slate-400 mt-1">Aap Unsplash ya kisi bhi image hosting site ka link yahan paste karein.</p>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-xl mt-2 transition cursor-pointer uppercase tracking-wider text-xs">
              {loading ? 'Saman Upload Horaha Hai...' : 'Product Dukan Par Lagayein'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}