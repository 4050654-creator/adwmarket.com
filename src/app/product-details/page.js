'use strict';
'use client';
import { useState, useEffect } from 'react';
import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

// 1. Aapka purana saara code ab is Content component ke andar chalega
function ProductDetailsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get('id');
  
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('description');

  // Review & Comments States (E-commerce Social Proof)
  const [reviews, setReviews] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [selectedImage, setSelectedImage] = useState(null);

  // Advanced Payment Selection State
  const [paymentMethod, setPaymentMethod] = useState('COD');

  useEffect(() => {
    const timer = setTimeout(() => {
      if (productId) {
        const savedInventory = localStorage.getItem('sellerProducts');
        if (savedInventory) {
          const inventory = JSON.parse(savedInventory);
          const found = inventory.find(p => p.id === productId);
          setProduct(found || null);
        }
        
        // Load existing product reviews from local storage
        const savedReviews = localStorage.getItem(`reviews_${productId}`);
        if (savedReviews) {
          setReviews(JSON.parse(savedReviews));
        }
      }
      setLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [productId]);

  // Convert uploaded image to Base64 to store in localStorage
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Review / Feedback Handler
  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const reviewObj = {
      id: 'rev_' + Date.now().toString(),
      user: 'Verified Buyer',
      rating: newRating,
      comment: newComment,
      imageUrl: selectedImage,
      date: new Date().toLocaleDateString()
    };

    const updatedReviews = [reviewObj, ...reviews];
    setReviews(updatedReviews);
    localStorage.setItem(`reviews_${productId}`, JSON.stringify(updatedReviews));

    // Reset Form
    setNewComment('');
    setNewRating(5);
    setSelectedImage(null);
  };

  const handleAddToBasket = () => {
    if (!product) return;
    
    const existingCart = localStorage.getItem('adw_cart');
    const cartItems = existingCart ? JSON.parse(existingCart) : [];

    const existIndex = cartItems.findIndex(item => item.id === product.id);
    if (existIndex >= 0) {
      cartItems[existIndex].quantity += quantity;
    } else {
      cartItems.push({ ...product, quantity, selectedPayment: paymentMethod });
    }

    localStorage.setItem('adw_cart', JSON.stringify(cartItems));
    alert(`🛒 Product successfully added to the shopping basket with ${paymentMethod} payment method!`);
    router.push('/cart');
  };

  // Direct Buy Now Trigger (Bypasses cart/basket, straight to delivery info/checkout)
  const handleBuyNow = () => {
    if (!product) return;
    
    const existingCart = localStorage.getItem('adw_cart');
    const cartItems = existingCart ? JSON.parse(existingCart) : [];

    const existIndex = cartItems.findIndex(item => item.id === product.id);
    if (existIndex >= 0) {
      cartItems[existIndex].quantity += quantity;
    } else {
      cartItems.push({ ...product, quantity, selectedPayment: paymentMethod });
    }

    localStorage.setItem('adw_cart', JSON.stringify(cartItems));

    // Direct checkout page par redirect karein
    router.push('/checkout'); 
  };

  if (loading) {
    return (
      <div className="bg-[#F8F9FA] min-h-screen font-sans flex items-center justify-center w-full">
        <div className="text-center space-y-3 bg-white p-10 rounded-3xl border border-slate-200/60 shadow-sm">
          <div className="text-3xl animate-spin mx-auto">⏳</div>
          <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">Synchronizing component specification...</h2>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-[#F8F9FA] min-h-screen font-sans flex items-center justify-center w-full py-10 px-4">
        <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-200/60 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto text-base font-black">❌</div>
          <div>
            <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">Component Not Found</h2>
            <p className="text-[9px] text-slate-400 font-bold mt-0.5 uppercase tracking-wide">The requested listing could not be fetched from active vendor inventory.</p>
          </div>
          <button 
            onClick={() => router.push('/')}
            className="w-full bg-[#0A0E1A] text-white text-[9px] font-black uppercase tracking-widest py-3.5 rounded-xl hover:bg-slate-900 transition-all cursor-pointer shadow-sm"
          >
            ← Back to Marketplace Feed
          </button>
        </div>
      </div>
    );
  }

  const isFree = !product.deliveryType || product.deliveryType === 'Free';

  return (
    <div className="bg-[#F8F9FA] min-h-screen font-sans w-full flex-1 py-14 antialiased">
      <main className="max-w-5xl mx-auto px-6 space-y-8">
        
        {/* Navigation & SKU Master Panel */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white px-5 py-3.5 rounded-2xl border border-slate-200/60 shadow-sm">
          <button 
            onClick={() => router.back()}
            className="bg-slate-50 border border-slate-200 text-[9px] font-black uppercase tracking-widest px-5 py-3 rounded-xl hover:bg-slate-100 transition-all cursor-pointer shadow-sm"
          >
            ← Back to Marketplace
          </button>
          <div className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg">
            SKU ID: <span className="text-slate-800 font-black">{product.id || 'N/A'}</span>
          </div>
        </div>

        {/* Primary Premium Showcase Grid */}
        <div className="bg-white rounded-[40px] border border-slate-200/60 shadow-[0_10px_40px_rgb(0,0,0,0.03)] overflow-hidden grid grid-cols-1 md:grid-cols-2 gap-10 p-8">
          
          {/* Visual Media Showcase */}
          <div className="w-full h-[450px] bg-[#F8F9FA] rounded-[32px] overflow-hidden flex items-center justify-center p-6 relative group">
            {product.mediaUrl ? (
              product.mediaType === 'video' ? (
                <video src={product.mediaUrl} controls className="w-full h-full object-contain rounded-2xl" />
              ) : (
                <img src={product.mediaUrl} alt={product.title} className="w-full h-full object-contain rounded-2xl group-hover:scale-[1.03] transition duration-500 ease-out" />
              )
            ) : (
              <span className="text-5xl">📦</span>
            )}
            {isFree && (
              <span className="absolute top-8 left-8 bg-emerald-500 text-white text-[9px] font-black uppercase px-3 py-1.5 rounded-xl tracking-wider shadow-md">
                Free Home Delivery
              </span>
            )}
          </div>

          {/* Core Specification Details */}
          <div className="flex flex-col justify-between py-2 space-y-6">
            <div className="space-y-3">
              <span className="inline-block text-[9px] font-black uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-md">
                Store: {product.storeName || 'Merchant Listing'}
              </span>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {product.title}
              </h1>

              {/* Standard Trust Signal: Star Ratings */}
              <div className="flex items-center gap-1.5 text-amber-500 text-[10px]">
                ★★★★★ <span className="font-bold text-slate-500">(4.8 Verified Merchant Rating)</span>
              </div>

              <p className="text-xs font-medium text-slate-500 leading-relaxed border-t border-slate-100 pt-3">
                {product.description}
              </p>
            </div>

            <div className="space-y-4 border-t border-slate-100 pt-5">
              <div className="flex items-baseline gap-3">
                <span className="block text-[8px] font-extrabold uppercase text-slate-400 tracking-widest">Selling Pricing</span>
                <span className="text-3xl font-black text-orange-500 tracking-tight">Rs. {product.price}</span>
              </div>

              {!isFree && (
                <div className="bg-slate-50 border border-slate-100 px-4 py-3 rounded-2xl flex justify-between items-center text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                  <span>Additional Logistics / Delivery Charges</span>
                  <span className="text-slate-900 font-black">Rs. {product.deliveryCharges}</span>
                </div>
              )}

              {/* Advanced Payment Method Selection */}
              <div className="space-y-2 border-t border-slate-50 pt-3">
                <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Select Payment Gateway / Method</label>
                <div className="grid grid-cols-2 gap-2 text-[9px] font-bold text-slate-700">
                  <div 
                    onClick={() => setPaymentMethod('COD')}
                    className={`p-3 rounded-xl border cursor-pointer text-center transition-all uppercase tracking-wider ${paymentMethod === 'COD' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-black' : 'bg-[#F1F3F5] border-transparent hover:bg-slate-200'}`}
                  >
                    💰 Cash On Delivery
                  </div>
                  <div 
                    onClick={() => setPaymentMethod('JazzCash')}
                    className={`p-3 rounded-xl border cursor-pointer text-center transition-all uppercase tracking-wider ${paymentMethod === 'JazzCash' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-black' : 'bg-[#F1F3F5] border-transparent hover:bg-slate-200'}`}
                  >
                    ✨ JazzCash
                  </div>
                  <div 
                    onClick={() => setPaymentMethod('EasyPaisa')}
                    className={`p-3 rounded-xl border cursor-pointer text-center transition-all uppercase tracking-wider ${paymentMethod === 'EasyPaisa' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-black' : 'bg-[#F1F3F5] border-transparent hover:bg-slate-200'}`}
                  >
                    💚 EasyPaisa
                  </div>
                  <div 
                    onClick={() => setPaymentMethod('BankTransfer')}
                    className={`p-3 rounded-xl border cursor-pointer text-center transition-all uppercase tracking-wider ${paymentMethod === 'BankTransfer' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-black' : 'bg-[#F1F3F5] border-transparent hover:bg-slate-200'}`}
                  >
                    🏦 Bank Accounts
                  </div>
                </div>
              </div>

              {/* Quantity Selector + Cart Basket + Direct Buy Now Panel */}
              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-center gap-4">
                  <div className="flex items-center bg-[#F1F3F5] rounded-2xl p-2 gap-3">
                    <button 
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="w-8 h-8 bg-white rounded-xl flex items-center justify-center font-black text-xs cursor-pointer shadow-sm hover:bg-slate-50 transition"
                    >
                      -
                    </button>
                    <span className="text-xs font-black text-slate-800 w-4 text-center">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(q => q + 1)}
                      className="w-8 h-8 bg-white rounded-xl flex items-center justify-center font-black text-xs cursor-pointer shadow-sm hover:bg-slate-50 transition"
                    >
                      +
                    </button>
                  </div>

                  <button 
                    onClick={handleAddToBasket}
                    className="flex-1 bg-slate-100 border border-slate-200 hover:bg-slate-200 text-slate-800 text-[10px] font-black uppercase tracking-wider py-4 rounded-2xl transition-all duration-200 cursor-pointer shadow-sm"
                  >
                    Add to Cart
                  </button>
                </div>

                {/* Direct Buy Now Button (Premium Styling) */}
                <button 
                  onClick={handleBuyNow}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-900 text-[11px] font-black uppercase tracking-wider py-5 rounded-2xl transition-all duration-300 hover:scale-[1.01] cursor-pointer shadow-lg shadow-orange-500/10"
                >
                  ⚡ Buy Now Direct via {paymentMethod}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Information & Review/Comment Module */}
        <div className="bg-white rounded-[32px] border border-slate-200/60 shadow-sm p-6 space-y-6">
          <div className="flex border-b border-slate-100 pb-2 gap-8 text-xs font-black uppercase tracking-wider text-slate-400">
            <span 
              onClick={() => setActiveTab('description')} 
              className={`cursor-pointer pb-2 border-b-2 transition-all ${activeTab === 'description' ? 'border-indigo-600 text-indigo-600' : 'border-transparent hover:text-slate-700'}`}
            >
              Description
            </span>
            <span 
              onClick={() => setActiveTab('reviews')} 
              className={`cursor-pointer pb-2 border-b-2 transition-all ${activeTab === 'reviews' ? 'border-indigo-600 text-indigo-600' : 'border-transparent hover:text-slate-700'}`}
            >
              Buyer Feedbacks & Reviews ({reviews.length})
            </span>
          </div>

          {/* Tab Content Panels */}
          {activeTab === 'description' ? (
            <div className="text-[11px] font-bold text-slate-600 leading-relaxed min-h-[100px]">
              <p>{product.description || 'Highly optimized digital asset blueprint and design implementation asset.'}</p>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Review Input / Comment Box Section */}
              <form onSubmit={handleSubmitReview} className="bg-slate-50 border border-slate-100 p-6 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">Leave Verified Product Feedback</span>
                  <div className="flex gap-1 text-amber-500 cursor-pointer text-xs">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} onClick={() => setNewRating(star)} className={newRating >= star ? 'opacity-100' : 'opacity-30'}>
                        ★
                      </span>
                    ))}
                  </div>
                </div>

                <textarea 
                  rows={3} 
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="How was the product delivery? Did you receive the exact asset? Share your experience..."
                  required
                  className="w-full bg-white border border-slate-200/60 rounded-xl p-4 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500/40 transition"
                />

                {/* Media / Image Upload Engine in Comments */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <label className="bg-white border border-slate-200 text-[8px] font-black uppercase tracking-wider px-4 py-3 rounded-xl cursor-pointer hover:bg-slate-50 transition shadow-sm">
                      📷 Attach Product Pic
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                    {selectedImage && (
                      <span className="text-[8px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-md uppercase tracking-wider">
                        Picture Attached ✓
                      </span>
                    )}
                  </div>

                  <button 
                    type="submit"
                    className="w-full sm:w-auto bg-[#0A0E1A] text-white text-[9px] font-black uppercase tracking-wider px-6 py-3.5 rounded-xl hover:bg-slate-900 transition cursor-pointer shadow-sm"
                  >
                    Submit Review
                  </button>
                </div>

                {/* Image Preview Window */}
                {selectedImage && (
                  <div className="pt-2 flex items-center gap-3">
                    <span className="text-[8px] font-extrabold uppercase text-slate-400 tracking-wider">Visual Proof Preview:</span>
                    <img src={selectedImage} alt="Preview" className="w-16 h-16 object-cover rounded-xl border border-slate-200 bg-white p-1" />
                  </div>
                )}
              </form>

              {/* Comments Feed Listing */}
              <div className="space-y-4">
                <span className="block text-[8px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-50 pb-1">Recent Buyer Reviews / Shared Visual Proofs</span>
                
                {reviews.length === 0 ? (
                  <p className="text-[10px] font-bold text-slate-400 py-6 text-center">No reviews submitted for this component yet. Be the first verified buyer to drop feedback.</p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev.id} className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-0.5">
                          <span className="block text-xs font-extrabold text-slate-800">{rev.user}</span>
                          <div className="text-[8px] text-amber-500">
                            {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                          </div>
                        </div>
                        <span className="text-[8px] font-black uppercase tracking-wider text-slate-400 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-100">
                          {rev.date}
                        </span>
                      </div>

                      <p className="text-[11px] font-medium text-slate-600 leading-relaxed">
                        {rev.comment}
                      </p>

                      {/* Display Picture attached to comment if exists */}
                      {rev.imageUrl && (
                        <div className="pt-2">
                          <span className="block text-[7px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Visual Proof Shared by Buyer:</span>
                          <img src={rev.imageUrl} alt="Review Attachment" className="w-32 h-32 object-cover rounded-2xl border border-slate-100 bg-slate-50 p-1 hover:scale-[1.02] transition-all cursor-pointer" />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

            </div>
          )}
        </div>

      </main>
    </div>
  );
}

// 2. Yeh Wrapper Vercel ko bataega ke useSearchParams suspense boundary ke andar hai
export default function ProductDetailsPage() {
  return (
    <Suspense fallback={
      <div className="bg-[#F8F9FA] min-h-screen font-sans flex items-center justify-center w-full">
        <div className="text-center space-y-3 bg-white p-10 rounded-3xl border border-slate-200/60 shadow-sm">
          <div className="text-3xl animate-spin mx-auto">⏳</div>
          <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">Loading Marketplace Specification...</h2>
        </div>
      </div>
    }>
      <ProductDetailsContent />
    </Suspense>
  );
}