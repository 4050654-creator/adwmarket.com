'use strict';
'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function MarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const searchQuery = searchParams.get('search') || '';
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    const savedProducts = localStorage.getItem('sellerProducts');
    if (savedProducts) setProducts(JSON.parse(savedProducts));

    const savedCart = localStorage.getItem('adw_cart');
    if (savedCart) setCart(JSON.parse(savedCart));

    const savedFavs = localStorage.getItem('adw_favorites');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    
    const handleStorageSync = () => {
      const updatedFavs = localStorage.getItem('adw_favorites');
      if (updatedFavs) setFavorites(JSON.parse(updatedFavs));
    };
    
    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const handleAddToBasket = (e, prod) => {
    e.stopPropagation(); 
    
    const isAlreadyInCart = cart.some(item => item.id === prod.id);
    if (isAlreadyInCart) {
      alert(`"${prod.title}" is already in your basket!`);
      return;
    }

    const updatedCart = [...cart, prod];
    setCart(updatedCart);
    localStorage.setItem('adw_cart', JSON.stringify(updatedCart));
    alert(`✅ Added "${prod.title}" to your basket successfully!`);
  };

  const handleToggleFavorite = (e, prod) => {
    e.stopPropagation();
    
    let updatedFavs;
    const isFav = favorites.some(fav => fav.id === prod.id);
    
    if (isFav) {
      updatedFavs = favorites.filter(fav => fav.id !== prod.id);
      alert(`💔 Removed "${prod.title}" from favorites.`);
    } else {
      updatedFavs = [...favorites, prod];
      alert(`❤️ Added "${prod.title}" to your favorites layout!`);
    }
    
    setFavorites(updatedFavs);
    localStorage.setItem('adw_favorites', JSON.stringify(updatedFavs));
    window.dispatchEvent(new Event('storage'));
  };

  const filteredProducts = products.filter((prod) => {
    const titleMatch = prod.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = prod.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return titleMatch || descMatch;
  });

  return (
    <>
      <header className="bg-white border-b border-slate-100 py-8 px-4 text-center shadow-sm">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight sm:text-3xl">
          ADW Premium Marketplace
        </h1>
        <p className="text-[11px] font-bold text-slate-400 mt-1">
          Explore elite craft inventory, dynamic digitizing patterns and customized tools.
        </p>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">
            {searchQuery ? `Search Filter Results (${filteredProducts.length})` : 'Live Inventory Catalog'}
          </h2>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-col items-center justify-center space-y-2">
            <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <h3 className="text-xs font-black text-slate-800">No assets match your criteria</h3>
            <p className="text-[10px] text-slate-400 font-bold">Try typing a different name in the search box.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {filteredProducts.map((prod) => {
              const isFavorite = favorites.some(fav => fav.id === prod.id);
              
              return (
                <div 
                  key={prod.id} 
                  onClick={() => router.push(`/product-details?id=${prod.id}`)}
                  className="bg-white border border-slate-100 p-4 rounded-3xl shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between group h-[360px] relative"
                >
                  <div className="space-y-3">
                    <div className="w-full h-36 bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden flex items-center justify-center relative p-2">
                      {prod.mediaUrl ? (
                        prod.mediaType === 'video' ? (
                          <video src={prod.mediaUrl} muted loop autoPlay className="w-full h-full object-contain" />
                        ) : (
                          <img src={prod.mediaUrl} alt={prod.title} className="w-full h-full object-contain" />
                        )
                      ) : (
                        <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      )}
                      
                      <button
                        type="button"
                        onClick={(e) => handleToggleFavorite(e, prod)}
                        className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-xl border border-slate-100 shadow-sm transition hover:scale-110 flex items-center justify-center group/fav"
                      >
                        <svg 
                          className={`w-3.5 h-3.5 transition ${isFavorite ? 'text-red-500 fill-red-500' : 'text-slate-400 group-hover/fav:text-red-500'}`} 
                          fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"
                        >
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                      </button>

                      {(!prod.deliveryType || prod.deliveryType === 'Free') && (
                        <span className="absolute top-2 left-2 bg-emerald-500 text-white text-[7px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
                          Free Delivery
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-[12px] font-black text-slate-900 group-hover:text-orange-500 transition truncate">
                        {prod.title}
                      </h3>
                      <p className="text-[9px] text-slate-400 font-medium line-clamp-2 mt-0.5">
                        {prod.description || 'No description provided.'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-50 flex items-center justify-between mt-2 gap-2">
                    <span className="text-xs font-black text-slate-900 shrink-0">Rs. {prod.price}</span>
                    
                    <button
                      type="button"
                      onClick={(e) => handleAddToBasket(e, prod)}
                      className="bg-slate-900 hover:bg-black text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-1.5 rounded-lg transition flex items-center gap-1"
                    >
                      <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                        <circle cx="9" cy="21" r="1"></circle>
                        <circle cx="20" cy="21" r="1"></circle>
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                      </svg>
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}

export default function MarketplacePage() {
  return (
    <div className="bg-slate-50 min-h-screen font-sans pb-20">
      <Suspense fallback={<div className="text-center py-20 text-xs font-bold text-slate-400">Loading catalog feed...</div>}>
        <MarketplaceContent />
      </Suspense>
    </div>
  );
}