'use client';
import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';

export default function ProductDetailsPage({ params }) {
  // Unwrapping the params promise safely for Next.js App Router
  const resolvedParams = use(params);
  const id = resolvedParams?.id;

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ name: '', comment: '' });

  useEffect(() => {
    if (id) {
      const sellerProducts = JSON.parse(localStorage.getItem('sellerProducts') || '[]');
      const marketplaceItems = JSON.parse(localStorage.getItem('adw_inventory') || '[]');
      const allItems = [...sellerProducts, ...marketplaceItems];
      
      const found = allItems.find(p => String(p.id) === String(id) || String(p.id_) === String(id));
      setProduct(found || null);

      const storedReviews = JSON.parse(localStorage.getItem(`adw_reviews_${id}`) || '[]');
      setReviews(storedReviews);
    }
  }, [id]);

  const addToCart = (prod) => {
    const cart = JSON.parse(localStorage.getItem('adw_cart') || '[]');
    const exist = cart.find(item => String(item.id) === String(prod.id) || String(item.id_) === String(prod.id_));
    
    let updatedCart;
    if (exist) {
      updatedCart = cart.map(item => (String(item.id) === String(prod.id) || String(item.id_) === String(prod.id_)) ? { ...item, quantity: (item.quantity || 1) + 1 } : item);
    } else {
      updatedCart = [...cart, { ...prod, quantity: 1 }];
    }
    
    localStorage.setItem('adw_cart', JSON.stringify(updatedCart));
    alert('✅ Added to basket successfully!');
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!newReview.name || !newReview.comment) return;

    const reviewObj = { ...newReview, date: new Date().toLocaleDateString() };
    const updatedReviews = [reviewObj, ...reviews];
    
    setReviews(updatedReviews);
    localStorage.setItem(`adw_reviews_${id}`, JSON.stringify(updatedReviews));
    setNewReview({ name: '', comment: '' });
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans flex-1 w-full">
        <h2 className="text-[11px] font-black text-slate-600 uppercase tracking-wider">Loading component details...</h2>
        <Link href="/" className="mt-4 text-[9px] font-bold text-indigo-600 underline uppercase tracking-widest">Back to Store</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-16 flex-1 w-full">
      <main className="max-w-5xl mx-auto px-4 py-10 w-full">
        <Link href="/" className="text-[10px] font-black text-slate-400 uppercase tracking-wider hover:text-slate-700 transition mb-6 inline-block">
          ← Back to home
        </Link>

        <div className="bg-white border border-slate-100 rounded-3xl p-8 grid grid-cols-1 md:grid-cols-2 gap-12 shadow-sm mb-10">
          <div className="h-96 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center p-6 overflow-hidden">
            {product.mediaUrl ? (
              <img src={product.mediaUrl} alt={product.title || product.name} className="w-full h-full object-contain" />
            ) : (
              <span className="text-6xl">📦</span>
            )}
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <h1 className="text-xl font-black text-slate-800 uppercase tracking-tight">{product.title || product.name}</h1>
              <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wide">{product.description}</p>
              <p className="text-2xl font-extrabold text-orange-500 mt-6">Rs. {product.price}</p>
              
              <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 text-[10px] font-bold text-slate-600 leading-relaxed">
                <p>↩️ <strong>Returns Policy:</strong> Products can be returned within 3 days of purchase.</p>
                <p>🛒 <strong>Platform Policy:</strong> ADW Market is a highly secure e-commerce platform. For support, email us directly at <strong>4050654@gmail.com</strong>.</p>
              </div>
            </div>

            <button onClick={() => addToCart(product)} className="w-full bg-slate-900 text-white text-[11px] font-black py-4 rounded-xl hover:bg-black transition mt-8 uppercase tracking-wider shadow-sm cursor-pointer">
              Add to basket
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm">
          <h2 className="text-base font-black text-slate-800 uppercase tracking-tight mb-6">Customer Reviews & Feedbacks</h2>

          <form onSubmit={handleReviewSubmit} className="mb-8 p-5 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
            <div>
              <label className="block text-[8px] font-black text-slate-400 uppercase tracking-wider mb-1">Your Name</label>
              <input type="text" required value={newReview.name} onChange={(e) => setNewReview({...newReview, name: e.target.value})} placeholder="Ali Khan" className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-[11px] font-bold text-slate-700 outline-none focus:ring-2 focus:ring-slate-200 transition" />
            </div>
            <div>
              <label className="block text-[8px] font-black text-slate-400 uppercase tracking-wider mb-1">Comment / Feedback</label>
              <textarea rows="3" required value={newReview.comment} onChange={(e) => setNewReview({...newReview, comment: e.target.value})} placeholder="Share your experience with this product..." className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-[10px] font-bold text-slate-700 outline-none resize-none focus:ring-2 focus:ring-slate-200 transition" />
            </div>
            <button type="submit" className="bg-slate-900 text-white text-[9px] font-black uppercase tracking-wider px-6 py-3 rounded-xl hover:bg-black transition cursor-pointer">
              Post Review
            </button>
          </form>

          <div className="space-y-4">
            {reviews.length === 0 ? (
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">No reviews posted yet. Be the first to leave feedback!</p>
            ) : (
              reviews.map((rev, idx) => (
                <div key={idx} className="border-b border-slate-100 pb-4 last:border-0 space-y-1">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-black text-slate-700">{rev.name}</h4>
                    <span className="text-[8px] font-bold text-slate-400">{rev.date}</span>
                  </div>
                  <p className="text-[10px] font-bold text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-50">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}