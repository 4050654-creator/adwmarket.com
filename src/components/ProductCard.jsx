'use strict';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function ProductCard({ product, addToCart }) {
  const [isFav, setIsFav] = useState(false);

  // Dono IDs (id ya id_) mein se jo mojood ho, usay dynamic route ke liye get karein
  const prodId = product.id || product.id_ || '';
  const prodUniqueId = product.id || product.id_;

  // Component load hone par check karte hain keh aya product already favorite hai ya nahi
  useEffect(() => {
    const favorites = JSON.parse(localStorage.getItem('adw_favorites') || '[]');
    const found = favorites.find(item => (item.id || item.id_) === prodUniqueId);
    setIsFav(!!found);
  }, [prodUniqueId]);

  const toggleFavorite = (prod) => {
    const favorites = JSON.parse(localStorage.getItem('adw_favorites') || '[]');
    const existIndex = favorites.findIndex(item => (item.id || item.id_) === prodUniqueId);
    
    if (existIndex >= 0) {
      // Agar pehle se added hai, toh remove (un-fav) kar dein aur dil white karein
      const updatedFavorites = favorites.filter((_, index) => index !== existIndex);
      localStorage.setItem('adw_favorites', JSON.stringify(updatedFavorites));
      setIsFav(false);
      alert('💔 Removed from favorites successfully!');
    } else {
      // Agar added nahi hai, toh add kar dein aur dil red karein
      const updatedFavorites = [...favorites, prod];
      localStorage.setItem('adw_favorites', JSON.stringify(updatedFavorites));
      setIsFav(true);
      alert('❤️ Added to favorites successfully!');
    }
    
    // Wishlist/Favorites page par real-time sync ke liye custom event fire karte hain
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm flex flex-col h-full transition hover:shadow-md relative group/card">
      
      {/* Wishlist/Favorites Toggle Heart Button Overlay */}
      <button 
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(product);
        }}
        className={`absolute top-4 right-4 z-20 border border-slate-100 w-9 h-9 rounded-2xl flex items-center justify-center shadow-sm cursor-pointer transition active:scale-95 text-base ${
          isFav ? 'bg-red-50 hover:bg-red-100' : 'bg-white/90 hover:bg-white'
        }`}
        title={isFav ? "Remove from wishlist" : "Add to wishlist"}
      >
        {isFav ? '❤️' : '🤍'}
      </button>

      {/* Media Image wrapped inside Link to enable routing on image click */}
      <Link href={`/product-details/${prodId}`} className="relative h-48 bg-slate-50 flex items-center justify-center p-4 overflow-hidden shrink-0 cursor-pointer group">
        {product.mediaUrl ? (
          <img 
            src={product.mediaUrl} 
            alt={product.title} 
            className="w-full h-full object-contain group-hover:scale-105 transition duration-300" 
          />
        ) : (
          <span className="text-3xl">📦</span>
        )}
        {product.deliveryType === 'Free' && (
          <span className="absolute top-3 left-3 bg-emerald-500 text-white text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg shadow-sm">
            Free Delivery
          </span>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-[11px] font-black text-slate-800 uppercase tracking-wide truncate pr-8">
            {product.title}
          </h3>
          <p className="text-[9px] font-bold text-slate-500 mt-1 mb-2 leading-relaxed line-clamp-2">
            {product.description || 'No description provided.'}
          </p>
          <p className="text-xs font-extrabold text-orange-500">
            Rs. {product.price}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-50 space-y-1.5">
          <div className="flex items-start gap-1.5 text-[8px] font-bold text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100">
            <span>↩️</span>
            <span><strong>Easy Return:</strong> Products can be returned within 3 days of purchase.</span>
          </div>
          <div className="flex items-start gap-1.5 text-[8px] font-bold text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100">
            <span>🛒</span>
            <span><strong>Platform Policy:</strong> ADW Market is a secure e-commerce platform where you can confidently buy crafts and components.</span>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <Link href={`/product-details/${prodId}`} className="flex-1 bg-slate-50 text-slate-700 text-[9px] font-black text-center py-3 rounded-xl hover:bg-slate-100 transition uppercase tracking-wider border border-slate-100 cursor-pointer">
            Details
          </Link>
          <button 
            onClick={() => addToCart(product)} 
            className="flex-1 bg-slate-900 text-white text-[9px] font-black py-3 rounded-xl hover:bg-black transition uppercase tracking-wider flex items-center justify-center gap-1 shadow-sm cursor-pointer"
          >
            <span>🛒</span> ADD
          </button>
        </div>
      </div>
    </div>
  );
}