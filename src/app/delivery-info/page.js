'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';

export default function DeliveryInfoPage() {
  const router = useRouter();
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    city: 'Lahore',
    postalCode: '',
    address: '',
    paymentMethod: 'COD',
    orderNotes: ''
  });

  useEffect(() => {
    const singleItem = localStorage.getItem('buyNowItem');
    if (singleItem) {
      setCheckoutItem(JSON.parse(singleItem));
    } else {
      const cartItems = JSON.parse(localStorage.getItem('cartProducts') || '[]');
      if (cartItems.length > 0) {
        setCheckoutItem(cartItems[0]);
      }
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('⚠️ Geolocation is not supported by your browser.');
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();

          if (data && data.address) {
            setFormData((prev) => ({
              ...prev,
              city: data.address.city || data.address.town || 'Lahore',
              postalCode: data.address.postcode || '',
              address: data.display_name || ''
            }));
            alert('📍 Live location detected successfully!');
          }
        } catch (error) {
          alert('⚠️ Location fetch failed. Please enter details manually.');
        } finally {
          setLoadingLocation(false);
        }
      },
      () => {
        setLoadingLocation(false);
        alert('❌ Location permission denied.');
      }
    );
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (!checkoutItem) return;

    const activeOrders = JSON.parse(localStorage.getItem('sellerOrders') || '[]');

    const dynamicOrder = {
      id: 'ORD-' + Math.floor(1000 + Math.random() * 9000),
      customerName: `${formData.firstName} ${formData.lastName}`,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      city: formData.city,
      postalCode: formData.postalCode,
      paymentMethod: formData.paymentMethod,
      orderNotes: formData.orderNotes,
      product: checkoutItem.title,
      quantity: checkoutItem.quantity || 1,
      total: Number(checkoutItem.price) * Number(checkoutItem.quantity || 1),
      status: 'Pending',
      date: new Date().toLocaleString()
    };

    localStorage.setItem('sellerOrders', JSON.stringify([dynamicOrder, ...activeOrders]));
    localStorage.removeItem('buyNowItem');
    
    alert('🎉 Order placed successfully!');
    router.push('/');
  };

  if (!checkoutItem) {
    return (
      <div className="bg-slate-50 min-h-screen">
        <Navbar />
        <main className="max-w-md mx-auto px-4 py-24 text-center">
          <h2 className="text-xs font-bold text-slate-400">Checkout pipeline empty.</h2>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen font-sans pb-20">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-10">
        
        {/* Main Grid: Form left side par aur Product summary right side par */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT SIDE: BUYER FORM CARD */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex justify-between items-center border-b border-slate-50 pb-4">
              <div>
                <h1 className="text-lg font-black text-slate-900 tracking-tight">Secured Checkout Gateway</h1>
              </div>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={loadingLocation}
                className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 font-black text-[10px] px-4 py-2.5 rounded-xl uppercase transition"
              >
                {loadingLocation ? '⏳ Fetching Location...' : '📍 Auto Detect My Location'}
              </button>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">First Name</label>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold outline-none text-slate-800" />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Last Name</label>
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold outline-none text-slate-800" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Phone Number</label>
                  <input type="text" name="phone" value={formData.phone} onChange={handleChange} required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold outline-none text-slate-800" />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold outline-none text-slate-800" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">City / Region</label>
                  <input type="text" name="city" value={formData.city} onChange={handleChange} required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold outline-none text-slate-800" />
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Postal / ZIP Code</label>
                  <input type="text" name="postalCode" value={formData.postalCode} onChange={handleChange} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold outline-none text-slate-800" />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Complete Delivery Address</label>
                <textarea name="address" rows="3" value={formData.address} onChange={handleChange} required className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold outline-none resize-none text-slate-800" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Payment Method</label>
                  <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold outline-none text-slate-800">
                    <option value="COD">Cash on Delivery (COD)</option>
                    <option value="Bank Transfer">Direct Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-black text-slate-400 uppercase block mb-1">Order Notes (Optional)</label>
                  <input type="text" name="orderNotes" value={formData.orderNotes} onChange={handleChange} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold outline-none text-slate-800" />
                </div>
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full bg-slate-900 hover:bg-black text-white py-4 rounded-2xl text-xs font-black uppercase tracking-wider transition">
                  Place Secured Order &rarr;
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT SIDE: PRODUCT DYNAMIC IMAGE & SUMMARY CARD */}
          <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-6 shadow-sm space-y-4 lg:sticky lg:top-6">
            <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">Order Summary</h2>
            
            {/* Real Product Image Container */}
            <div className="w-full h-48 bg-slate-50 rounded-2xl p-3 flex items-center justify-center border border-slate-100 overflow-hidden">
              {checkoutItem.mediaUrl ? (
                <img src={checkoutItem.mediaUrl} alt={checkoutItem.title} className="w-full h-full object-contain" />
              ) : (
                <span className="text-4xl">📦</span>
              )}
            </div>

            {/* Product Meta details */}
            <div className="border-b border-slate-50 pb-3">
              <h3 className="text-xs font-black text-slate-800 line-clamp-2">{checkoutItem.title}</h3>
              <p className="text-[10px] text-slate-400 mt-1 font-bold">Qty selected: x{checkoutItem.quantity || 1}</p>
            </div>

            {/* Price breakdown layer */}
            <div className="space-y-2 text-xs font-bold text-slate-600">
              <div className="flex justify-between">
                <span>Unit Price</span>
                <span>Rs. {checkoutItem.price}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charges</span>
                <span className="text-emerald-600 font-black uppercase text-[10px]">Free</span>
              </div>
              <div className="flex justify-between text-slate-900 font-black pt-2 border-t border-slate-100 text-sm">
                <span>Total Payable:</span>
                <span className="text-orange-500">Rs. {checkoutItem.price * (checkoutItem.quantity || 1)}</span>
              </div>
            </div>
          </div>

        </div>

      </main>
    </div>
  );
}