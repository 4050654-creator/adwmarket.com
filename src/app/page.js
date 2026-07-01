'use strict';
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function MarketplacePage() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSeller, setActiveSeller] = useState(null);

  useEffect(() => {
    loadMarketplaceData();
    const session = localStorage.getItem('adw_active_seller');
    if (session) {
      try {
        setActiveSeller(JSON.parse(session));
      } catch(e) {
        console.error(e);
      }
    }
  }, []);

  const loadMarketplaceData = () => {
    const savedProducts = localStorage.getItem('sellerProducts');
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    } else {
      setProducts([]);
    }
  };

  const handleProductClick = (productId) => {
    router.push(`/product-details?id=${productId}`);
  };

  const filteredProducts = products.filter((prod) => {
    return prod.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
           prod.description?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="bg-[#F8F9FA] min-h-screen font-sans w-full flex-1 pb-20 antialiased">
      
      {/* ULTRA PREMIUM HERO / SHOWCASE HEADER */}
      <div className="bg-gradient-to-br from-[#0A0E1A] via-[#0F1426] to-[#1A1F36] border-b border-white/10 text-white py-24 px-6 w-full relative overflow-hidden shadow-2xl">
        {/* Animated ambient background glows */}
        <div className="absolute top-[-10%] right-0 w-[600px] h-[600px] bg-indigo-600/30 blur-[150px] rounded-full pointer-events-none animate-pulse" />
        <div className="absolute bottom-[-20%] left-0 w-[500px] h-[500px] bg-amber-500/15 blur-[140px] rounded-full pointer-events-none" />

        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
          <div className="space-y-6 max-w-2xl text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full backdrop-blur-xl shadow-inner">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="text-[10px] font-extrabold text-emerald-400 uppercase tracking-widest">Enterprise Engine • Live Verified Platform</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white leading-tight md:leading-none bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-indigo-200">
              ADW Digital Marketplace
            </h1>
            <p className="text-sm font-medium text-slate-400 max-w-xl leading-relaxed mx-auto md:mx-0">
              Explore highly optimized components, digital craft patterns, and merchant storefronts seamlessly connected with enterprise profit analytical systems.
            </p>
          </div>
          
          {/* VENDOR MERCHANT PORTAL ACCESS - ULTRA PREMIUM */}
          <div className="shrink-0 w-full md:w-auto flex justify-center md:justify-end">
            {activeSeller ? (
              <div className="bg-white/5 border border-white/10 p-6 rounded-[32px] backdrop-blur-2xl flex flex-col items-center md:items-end gap-4 text-right w-full md:w-80 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)] transition-all hover:border-white/20">
                <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest bg-amber-500/10 px-4 py-1.5 rounded-full border border-amber-500/20">
                  Logged In As Store Merchant
                </span>
                <span className="text-lg font-black text-white truncate max-w-full tracking-tight">
                  {activeSeller.storeName}
                </span>
                <button 
                  onClick={() => router.push('/seller-dashboard')}
                  className="bg-white text-[#0A0E1A] text-xs font-black uppercase tracking-wider px-6 py-4 rounded-2xl hover:bg-slate-100 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer shadow-xl shadow-white/5 w-full md:w-auto mt-1"
                >
                  Access Dashboard
                </button>
              </div>
            ) : (
              <Link 
                href="/vendor-onboarding"
                className="group relative inline-flex items-center justify-center overflow-hidden bg-gradient-to-r from-amber-500 to-orange-500 text-[#0A0E1A] text-xs font-black uppercase tracking-wider px-10 py-5 rounded-[32px] transition-all duration-300 hover:scale-[1.04] active:scale-[0.98] shadow-[0_20px_50px_-12px_rgba(245,130,48,0.4)] cursor-pointer w-full md:w-auto border border-amber-400/30"
              >
                {/* Shine overlay animation */}
                <span className="absolute inset-0 flex h-full w-full justify-center [transform:skewX(-12deg)_translateX(-100%)] group-hover:[transform:skewX(-12deg)_translateX(100%)] transition-all duration-1000 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                <span className="relative z-10">Start Your Store</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* SEARCH & FILTER ENGINE */}
      <main className="max-w-6xl mx-auto px-6 mt-14 space-y-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 rounded-[32px] border border-slate-200/80 shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] backdrop-blur-xl">
          <div className="relative w-full sm:w-96">
            <input 
              type="text" 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assets, patterns, listings..."
              className="w-full bg-[#F1F3F5] border border-transparent rounded-2xl px-6 py-4 text-xs font-extrabold text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-indigo-500/40 focus:ring-4 focus:ring-indigo-500/5 transition-all duration-300"
            />
          </div>
          <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider bg-slate-50 border border-slate-200/60 px-5 py-3.5 rounded-2xl shadow-sm">
            {filteredProducts.length} Active Listing(s)
          </span>
        </div>

        {/* ULTRA PREMIUM FEED GRID */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white py-32 rounded-[40px] border border-slate-200/60 shadow-xl shadow-slate-200/40 text-center space-y-6 max-w-2xl mx-auto">
            <div className="w-24 h-24 bg-gradient-to-tr from-slate-50 to-slate-100 text-slate-400 rounded-3xl flex items-center justify-center mx-auto text-3xl border border-slate-200/60 shadow-inner">
              🔍
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-black text-slate-800 tracking-tight uppercase">Zero results found</h2>
              <p className="text-xs text-slate-400 font-extrabold max-w-xs mx-auto leading-relaxed">Adjust your keywords or check back later for new vendor additions.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {filteredProducts.map((prod) => {
              const isFree = !prod.deliveryType || prod.deliveryType === 'Free';
              return (
                <div 
                  key={prod.id} 
                  onClick={() => handleProductClick(prod.id)}
                  className="bg-white rounded-[36px] border border-slate-200/80 shadow-[0_8px_30px_rgba(0,0,0,0.03)] overflow-hidden flex flex-col justify-between h-[440px] cursor-pointer group hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] hover:-translate-y-1.5 transition-all duration-300 relative"
                >
                  {/* Premium Media Container */}
                  <div className="w-full h-64 bg-[#F8F9FA] relative overflow-hidden flex items-center justify-center p-8 rounded-t-[36px]">
                    {prod.mediaUrl ? (
                      prod.mediaType === 'video' ? (
                        <video src={prod.mediaUrl} muted className="w-full h-full object-contain rounded-2xl" />
                      ) : (
                        <img src={prod.mediaUrl} alt={prod.title} className="w-full h-full object-contain rounded-2xl group-hover:scale-105 transition duration-500 ease-out" />
                      )
                    ) : (
                      <span className="text-4xl">📦</span>
                    )}

                    {isFree && (
                      <span className="absolute top-8 left-8 bg-emerald-500 text-white text-[9px] font-black uppercase px-4 py-2 rounded-xl tracking-wider shadow-lg shadow-emerald-500/10">
                        Free Delivery
                      </span>
                    )}
                  </div>

                  {/* Premium Meta Information */}
                  <div className="p-7 flex flex-col justify-between flex-1 bg-white border-t border-slate-100/80 rounded-b-[36px]">
                    <div className="space-y-2">
                      <span className="block text-[9px] font-black uppercase tracking-wider text-indigo-600 truncate bg-indigo-50/80 w-fit px-3 py-1 rounded-md border border-indigo-100">
                        Store: {prod.storeName || 'Merchant Listing'}
                      </span>
                      <h3 className="text-sm font-black text-slate-800 leading-snug group-hover:text-indigo-600 transition-colors duration-200 truncate">
                        {prod.title}
                      </h3>
                      <p className="text-[11px] font-bold text-slate-400 line-clamp-2 leading-relaxed">
                        {prod.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-5 mt-4">
                      <div>
                        <span className="block text-[8px] font-black uppercase text-slate-400 tracking-widest">Selling Pricing</span>
                        <span className="text-base font-black text-orange-500 tracking-tight">Rs. {prod.price}</span>
                      </div>
                      <span className="bg-[#0A0E1A] text-white text-[10px] font-black uppercase px-6 py-4 rounded-2xl group-hover:bg-indigo-600 transition-colors duration-200 shadow-md">
                        View & Checkout
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}