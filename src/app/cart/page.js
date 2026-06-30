'use strict';
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Lahore');
  const [postalCode, setPostalCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  useEffect(() => {
    loadCart();
    window.addEventListener('storage', loadCart);
    return () => window.removeEventListener('storage', loadCart);
  }, []);

  const loadCart = () => {
    const items = localStorage.getItem('adw_cart');
    if (items) {
      setCartItems(JSON.parse(items));
    } else {
      setCartItems([]);
    }

    // Prefill user details if registered
    const storedUser = localStorage.getItem('adw_user');
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        setName(u.name || '');
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleRemove = (id) => {
    const updated = cartItems.filter(item => item.id !== id);
    setCartItems(updated);
    localStorage.setItem('adw_cart', JSON.stringify(updated));
    window.dispatchEvent(new Event('storage'));
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => {
      const price = parseFloat(item.price) || 0;
      const delivery = parseFloat(item.deliveryCharges) || 0;
      return sum + price + delivery;
    }, 0);
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      alert('⚠️ Your basket is empty.');
      return;
    }

    if (!name || !phone || !address || !postalCode) {
      alert('⚠️ Please fill in all delivery details.');
      return;
    }

    // Generate Order Object
    const newOrder = {
      orderId: 'ord_' + Date.now().toString(),
      items: cartItems,
      total: calculateTotal(),
      customer: {
        name,
        phone,
        address,
        city,
        postalCode,
        deliveryNotes
      },
      status: 'Pending',
      createdAt: new Date().toLocaleString()
    };

    // Save order to seller dashboard orders array
    const existingOrders = localStorage.getItem('adw_orders');
    const ordersList = existingOrders ? JSON.parse(existingOrders) : [];
    
    const updatedOrders = [newOrder, ...ordersList];
    localStorage.setItem('adw_orders', JSON.stringify(updatedOrders));

    // Clear the cart
    localStorage.setItem('adw_cart', '[]');
    setCartItems([]);
    window.dispatchEvent(new Event('storage'));

    alert('🎉 Order placed successfully! Transmitted directly to Seller Dashboard SMS Gateway.');
    router.push('/');
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans py-10 px-4 w-full flex-1">
      <main className="max-w-5xl mx-auto">
        <h1 className="text-xl font-black text-slate-900 tracking-tight mb-1">Shopping Basket</h1>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-8">Review your selected items and finalize shipping details.</p>

        {cartItems.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-100 shadow-sm text-center space-y-3">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto text-base">
              🛒
            </div>
            <div>
              <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">Your basket is empty</h2>
              <p className="text-[9px] text-slate-400 font-bold mt-0.5">Explore the marketplace to add elite craft patterns and components.</p>
            </div>
            <button 
              onClick={() => router.push('/')}
              className="bg-slate-900 text-white text-[9px] font-black uppercase tracking-wider px-5 py-3 rounded-xl hover:bg-black transition cursor-pointer inline-block mt-2"
            >
              Go to Marketplace
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            
            {/* Basket Items List */}
            <div className="md:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-xl overflow-hidden shrink-0 flex items-center justify-center p-1">
                      {item.mediaUrl ? (
                        <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-[10px]">📦</span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-[11px] font-black text-slate-800 leading-tight">{item.title}</h3>
                      <p className="text-[9px] font-bold text-slate-400 mt-0.5">Price: Rs. {item.price}</p>
                      {item.deliveryCharges && item.deliveryCharges > 0 && (
                        <p className="text-[8px] font-extrabold text-amber-600 mt-0.5">Delivery: Rs. {item.deliveryCharges}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-extrabold text-slate-900 shrink-0">
                      Rs. {(parseFloat(item.price) || 0) + (parseFloat(item.deliveryCharges) || 0)}
                    </span>
                    <button 
                      onClick={() => handleRemove(item.id)}
                      className="text-[8px] font-black bg-red-50 text-red-600 px-2 py-1.5 rounded-lg uppercase hover:bg-red-100 transition cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center text-xs font-black uppercase tracking-wider text-slate-800">
                <span>Subtotal Payout</span>
                <span>Rs. {calculateTotal()}</span>
              </div>
            </div>

            {/* Checkout Details Form */}
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
              <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">Shipping Details</h2>
              
              <form onSubmit={handleCheckout} className="space-y-3 text-[10px] font-bold text-slate-600">
                <div>
                  <label className="block text-[8px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Receiver Full Name</label>
                  <input 
                    type="text" value={name} onChange={(e) => setName(e.target.value)}
                    placeholder="Full name" required
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Contact Phone Number</label>
                  <input 
                    type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX" required
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Delivery City</label>
                  <select 
                    value={city} onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-black text-slate-800 outline-none focus:border-slate-300 cursor-pointer"
                  >
                    <option value="Lahore">Lahore</option>
                    <option value="Karachi">Karachi</option>
                    <option value="Islamabad">Islamabad</option>
                    <option value="Faisalabad">Faisalabad</option>
                    <option value="Rawalpindi">Rawalpindi</option>
                    <option value="Multan">Multan</option>
                    <option value="Peshawar">Peshawar</option>
                    <option value="Quetta">Quetta</option>
                    <option value="Other">Other City</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Postal / Zip Code</label>
                  <input 
                    type="text" value={postalCode} onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="e.g., 54000" required
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-slate-300"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Detailed Street Address</label>
                  <textarea 
                    rows="2" value={address} onChange={(e) => setAddress(e.target.value)}
                    placeholder="House/Street/Area details" required
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-slate-300 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[8px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Delivery Instructions / Notes (Optional)</label>
                  <textarea 
                    rows="1" value={deliveryNotes} onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="e.g., Leave at front gate"
                    className="w-full bg-slate-50 border border-slate-100 p-2.5 rounded-xl text-xs font-extrabold text-slate-800 outline-none focus:border-slate-300 resize-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-slate-900 text-white font-black uppercase tracking-wider py-3.5 rounded-xl hover:bg-black transition cursor-pointer mt-2"
                >
                  Place Order Now
                </button>
              </form>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}