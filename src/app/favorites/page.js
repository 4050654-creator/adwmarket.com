'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';

export default function FavoritesPage() {
  const [favItems, setFavItems] = useState([]);

  const loadFavorites = () => {
    const items = JSON.parse(localStorage.getItem('adw_favorites') || '[]');
    setFavItems(items);
  };

  useEffect(() => {
    loadFavorites();
    
    // Storage eventlistener add kiya hai taa keh heart button click hone par page auto-sync ho jaye
    window.addEventListener('storage', loadFavorites);
    return () => window.removeEventListener('storage', loadFavorites);
  }, []);

  // Wishlist se item remove karne ka function
  const removeFromFavorites = (id) => {
    const updated = favItems.filter(item => (item.id || item.id_) !== id);
    setFavItems(updated);
    localStorage.setItem('adw_favorites', JSON.stringify(updated));
    alert('💔 Removed from favorites!');
  };

  // Cart mein add karne ke liye function (hamaare paasHomePage mein addToCart ka function hota hai, but local handling ke liye yahan bhi define kar sakte hain)
  const addToCart = (prod) => {
    const cart = JSON.parse(localStorage.getItem('adw_cart') || '[]');
    const exist = cart.find(item => (item.id || item.id_) === (prod.id || prod.id_));
    
    let updatedCart;
    if (exist) {
      updatedCart = cart.map(item => (item.id || item.id_) === (prod.id || prod.id_) ? { ...item, quantity: (item.quantity || 1) + 1 } : item);
    } else {
      updatedCart = [...cart, { ...prod, quantity: 1 }];
    }
    
    localStorage.setItem('adw_cart', JSON.stringify(updatedCart));
    alert('✅ Added to basket from Favorites successfully!');
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-10 font-sans flex-1">
      <div className="mb-8 border-b border-slate-100 pb-4">
        <h1 className="text-xl font-black text-slate-800 uppercase tracking-tight">My Favorites Wishlist</h1>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Your shortlisted premium items saved to check out anytime.</p>
      </div>

      {favItems.length === 0 ? (
        <div className="bg-white border border-slate-100 p-12 rounded-3xl text-center shadow-sm max-w-lg mx-auto flex flex-col items-center">
          <span className="text-5xl block mb-4">❤️</span>
          <h2 className="text-xs font-black text-slate-700 uppercase tracking-wider">Your Wishlist is Empty</h2>
          <p className="text-[9px] font-bold text-slate-400 mt-1 mb-6 max-w-xs leading-relaxed">Tap the heart icon on any product to save it here.</p>
          <Link href="/" className="bg-indigo-600 text-white text-[9px] font-black uppercase tracking-wider px-6 py-3.5 rounded-xl hover:bg-indigo-700 transition shadow-sm">
            Back to Home Shop
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {favItems.map((prod) => (
            <div key={prod.id || prod.id_} className="relative group/favitem">
              {/* Remove from Favorites Button */}
              <button 
                onClick={() => removeFromFavorites(prod.id || prod.id_)}
                className="absolute top-4 left-4 z-30 bg-red-50 hover:bg-red-100 border border-red-100 text-[8px] font-black text-red-600 uppercase tracking-wider px-2.5 py-1.5 rounded-xl cursor-pointer transition"
              >
                Remove
              </button>
              <ProductCard product={prod} addToCart={addToCart} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}