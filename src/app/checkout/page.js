'use strict';
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Delivery Information States
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  // Payment Method and Free Gateway States
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [transactionId, setTransactionId] = useState('');
  const [paymentProof, setPaymentProof] = useState(null);

  useEffect(() => {
    const savedCart = localStorage.getItem('adw_cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
    setLoading(false);
  }, []);

  const grossTotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const calculateShippingCost = (item) => {
    if (!item.deliveryType || item.deliveryType === 'Free' || item.deliveryType === '0') {
      return 0;
    }
    const parsedPrice = parseInt(item.deliveryType, 10);
    return isNaN(parsedPrice) ? 0 : parsedPrice;
  };

  const shippingCost = cartItems.reduce((acc, item) => acc + calculateShippingCost(item), 0);
  const isFreeShipping = shippingCost === 0;

  // Dynamic Admin Commission System (5% flat profit rate as requested)
  const commissionPercentage = 5; 
  const adminProfit = Math.round(grossTotal * (commissionPercentage / 100));
  const netOrderAmount = grossTotal + shippingCost;

  const handleQuantityChange = (id, delta) => {
    const updated = cartItems.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return { ...item, quantity: Math.max(1, newQty) };
      }
      return item;
    });
    setCartItems(updated);
    localStorage.setItem('adw_cart', JSON.stringify(updated));
  };

  const handleRemoveItem = (id) => {
    const updated = cartItems.filter(item => item.id !== id);
    setCartItems(updated);
    localStorage.setItem('adw_cart', JSON.stringify(updated));
  };

  // Convert uploaded image to base64 so it can be saved securely in LocalStorage
  const handleProofUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentProof(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    if (!fullName || !phone || !city || !address || !zipCode) {
      alert('⚠️ Please fill in all mandatory delivery information fields.');
      return;
    }

    if (paymentMethod !== 'COD' && !transactionId) {
      alert('⚠️ Please enter the Transaction ID (TID) for online payment verification.');
      return;
    }

    if (cartItems.length === 0) {
      alert('🛒 Your checkout cart is empty.');
      return;
    }

    const newOrder = {
      orderId: 'ord_' + Date.now().toString(),
      items: cartItems,
      deliveryInfo: { fullName, phone, city, address, zipCode, notes: deliveryNotes },
      paymentDetails: { 
        method: paymentMethod, 
        grossAmount: grossTotal,
        shippingCost: shippingCost,
        adminCommission: adminProfit,
        totalAmount: netOrderAmount,
        transactionId: transactionId || 'N/A',
        proofImage: paymentProof || null
      },
      date: new Date().toLocaleDateString(),
      status: 'Pending Verification'
    };

    const existingOrders = localStorage.getItem('adw_orders');
    const ordersList = existingOrders ? JSON.parse(existingOrders) : [];
    ordersList.push(newOrder);
    localStorage.setItem('adw_orders', JSON.stringify(ordersList));

    const existingVendorOrders = localStorage.getItem('sellerOrders');
    const vendorOrdersList = existingVendorOrders ? JSON.parse(existingVendorOrders) : [];
    vendorOrdersList.push(newOrder);
    localStorage.setItem('sellerOrders', JSON.stringify(vendorOrdersList));

    localStorage.removeItem('adw_cart');

    alert(`🎉 Order successfully placed via ${paymentMethod}! Admin will verify payment shortly.`);
    router.push('/');
  };

  if (loading) {
    return (
      <div className="bg-[#F8F9FA] min-h-screen font-sans flex items-center justify-center w-full">
        <div className="text-center space-y-3 bg-white p-10 rounded-3xl border border-slate-200/60 shadow-sm">
          <div className="text-3xl animate-spin mx-auto">⏳</div>
          <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">Loading invoice specification...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8F9FA] min-h-screen font-sans w-full flex-1 py-14 antialiased">
      <main className="max-w-5xl mx-auto px-6">
        
        <div className="flex justify-between items-center bg-white px-6 py-4 rounded-2xl border border-slate-200/60 shadow-sm mb-8">
          <div className="text-xs font-black text-slate-900 tracking-tight uppercase flex items-center gap-2">
            📦 Secure Checkout Invoice
          </div>
          <button 
            onClick={() => router.push('/')}
            className="bg-slate-50 border border-slate-200 text-[9px] font-black uppercase tracking-widest px-5 py-3 rounded-xl hover:bg-slate-100 transition-all cursor-pointer shadow-sm"
          >
            ← Back to Marketplace
          </button>
        </div>

        <form onSubmit={handleConfirmOrder} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="bg-white p-8 rounded-[32px] border border-slate-200/60 shadow-sm space-y-5">
            <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">Delivery Information</h2>
            
            <div className="space-y-1">
              <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Full Name</label>
              <input 
                type="text" value={fullName} onChange={(e) => setFullName(e.target.value)}
                placeholder="Arham dadi wala" required
                className="w-full bg-[#F1F3F5] border border-transparent rounded-xl px-5 py-3.5 text-xs font-extrabold text-slate-800 outline-none focus:bg-white focus:border-indigo-500/40 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Phone Number</label>
                <input 
                  type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300 1234567" required
                  className="w-full bg-[#F1F3F5] border border-transparent rounded-xl px-5 py-3.5 text-xs font-extrabold text-slate-800 outline-none focus:bg-white focus:border-indigo-500/40 transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">City</label>
                <input 
                  type="text" value={city} onChange={(e) => setCity(e.target.value)}
                  placeholder="Lahore" required
                  className="w-full bg-[#F1F3F5] border border-transparent rounded-xl px-5 py-3.5 text-xs font-extrabold text-slate-800 outline-none focus:bg-white focus:border-indigo-500/40 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Delivery Address</label>
              <input 
                type="text" value={address} onChange={(e) => setAddress(e.target.value)}
                placeholder="House no, Street name, Area..." required
                className="w-full bg-[#F1F3F5] border border-transparent rounded-xl px-5 py-3.5 text-xs font-extrabold text-slate-800 outline-none focus:bg-white focus:border-indigo-500/40 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Postal / Zip Code</label>
              <input 
                type="text" value={zipCode} onChange={(e) => setZipCode(e.target.value)}
                placeholder="54000" required
                className="w-full bg-[#F1F3F5] border border-transparent rounded-xl px-5 py-3.5 text-xs font-extrabold text-slate-800 outline-none focus:bg-white focus:border-indigo-500/40 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Delivery Notes (Optional)</label>
              <textarea 
                rows={2} value={deliveryNotes} onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Leave at front desk, ring bell..."
                className="w-full bg-[#F1F3F5] border border-transparent rounded-xl px-5 py-3.5 text-xs font-extrabold text-slate-800 outline-none focus:bg-white focus:border-indigo-500/40 transition-all"
              />
            </div>

            {/* Payment Methods Selection Block */}
            <div className="space-y-2.5 border-t border-slate-100 pt-4">
              <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Select Payment Method</label>
              <div className="grid grid-cols-2 gap-2 text-[9px] font-bold text-slate-700">
                <div 
                  onClick={() => setPaymentMethod('COD')}
                  className={`p-3.5 rounded-xl border cursor-pointer text-center transition-all uppercase tracking-wider ${paymentMethod === 'COD' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-black' : 'bg-[#F1F3F5] border-transparent hover:bg-slate-200'}`}
                >
                  💰 Cash On Delivery
                </div>
                <div 
                  onClick={() => setPaymentMethod('JazzCash')}
                  className={`p-3.5 rounded-xl border cursor-pointer text-center transition-all uppercase tracking-wider ${paymentMethod === 'JazzCash' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-black' : 'bg-[#F1F3F5] border-transparent hover:bg-slate-200'}`}
                >
                  ✨ JazzCash
                </div>
                <div 
                  onClick={() => setPaymentMethod('EasyPaisa')}
                  className={`p-3.5 rounded-xl border cursor-pointer text-center transition-all uppercase tracking-wider ${paymentMethod === 'EasyPaisa' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-black' : 'bg-[#F1F3F5] border-transparent hover:bg-slate-200'}`}
                >
                  💚 EasyPaisa
                </div>
                <div 
                  onClick={() => setPaymentMethod('BankTransfer')}
                  className={`p-3.5 rounded-xl border cursor-pointer text-center transition-all uppercase tracking-wider ${paymentMethod === 'BankTransfer' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-black' : 'bg-[#F1F3F5] border-transparent hover:bg-slate-200'}`}
                >
                  🏦 Bank Accounts
                </div>
              </div>
            </div>

            {/* Free Digital Auto-Gateway Instructions Block With Your Number */}
            { paymentMethod !== 'COD' && (
              <div className="bg-indigo-50/30 p-5 rounded-2xl border border-indigo-100/60 space-y-4 text-[10px] font-bold text-slate-700">
                <div>
                  <span className="block font-black text-slate-900 uppercase tracking-wider mb-1">📱 Free Automated Verification</span>
                  <p className="text-[9px] font-medium text-slate-500 leading-relaxed">
                    Transfer the total amount to: <strong className="text-indigo-600">0315-4050868</strong> (Title: Arham Dadiwala) via your mobile app or bank.
                  </p>
                </div>
                
                <div className="space-y-1">
                  <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Enter Transaction ID (TID) *</label>
                  <input 
                    type="text" value={transactionId} onChange={(e) => setTransactionId(e.target.value)}
                    placeholder="0315-4050868" required
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-extrabold text-slate-800 outline-none focus:border-indigo-500 transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400">Upload Receipt Screenshot (Optional)</label>
                  <input 
                    type="file" accept="image/*" onChange={handleProofUpload}
                    className="w-full text-[9px] text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-[9px] file:font-black file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                  />
                </div>
                {paymentProof && (
                  <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-slate-100">
                    <span className="text-[10px]">✅ Screenshot attached</span>
                    <button type="button" onClick={() => setPaymentProof(null)} className="text-[8px] text-red-600 underline cursor-pointer ml-auto">Remove</button>
                  </div>
                )}
              </div>
            )}

          </div>

          <div className="bg-white p-8 rounded-[32px] border border-slate-200/60 shadow-sm flex flex-col justify-between h-fit space-y-6">
            <div className="space-y-4">
              <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">Order Summary Invoice</h2>

              {cartItems.length === 0 ? (
                <p className="text-[10px] font-bold text-slate-400 py-4 text-center">Your checkout cart is empty.</p>
              ) : (
                <div className="divide-y divide-slate-50 max-h-[250px] overflow-y-auto">
                  {cartItems.map(item => (
                    <div key={item.id} className="py-3 space-y-2">
                      <div className="flex justify-between items-center gap-4">
                        <div className="space-y-0.5 max-w-[150px]">
                          <span className="block text-xs font-black text-slate-800 leading-tight truncate">{item.title}</span>
                          <span className="block text-[8px] font-extrabold uppercase text-slate-400 tracking-wider">Unit Price: Rs. {item.price}</span>
                        </div>

                        <div className="flex items-center bg-[#F1F3F5] rounded-xl p-1 gap-2 shrink-0">
                          <button 
                            type="button"
                            onClick={() => handleQuantityChange(item.id, -1)}
                            className="w-6 h-6 bg-white rounded-lg flex items-center justify-center font-black text-[9px] cursor-pointer shadow-sm hover:bg-slate-50 transition"
                          >
                            -
                          </button>
                          <span className="text-[9px] font-black text-slate-800 w-3 text-center">{item.quantity}</span>
                          <button 
                            type="button"
                            onClick={() => handleQuantityChange(item.id, 1)}
                            className="w-6 h-6 bg-white rounded-lg flex items-center justify-center font-black text-[9px] cursor-pointer shadow-sm hover:bg-slate-50 transition"
                          >
                            +
                          </button>
                        </div>

                        <span className="text-xs font-black text-slate-900 shrink-0">Rs. {item.price * item.quantity}</span>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-[8px] font-black text-red-600 hover:text-red-800 uppercase tracking-wider bg-red-50 border border-red-100 px-3 py-1.5 rounded-lg cursor-pointer transition"
                        >
                          ❌ Remove Item
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-3">
              <div className="flex justify-between items-center text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
                <span>Gross Inventory Value</span>
                <span className="text-slate-800 font-bold">Rs. {grossTotal}</span>
              </div>
              <div className="flex justify-between items-center text-[9px] font-extrabold text-slate-500 uppercase tracking-wider">
                <span>Shipping Expenses</span>
                <span className={`${isFreeShipping ? 'text-emerald-600 font-black' : 'text-slate-800 font-bold'}`}>
                  {isFreeShipping ? 'FREE SHIPPING' : `Rs. ${shippingCost}`}
                </span>
              </div>
              
              {/* Admin Platform Commission System Display */}
              <div className="flex justify-between items-center bg-indigo-50/40 border border-indigo-100/50 p-2.5 rounded-xl text-[9px] font-extrabold text-indigo-800 uppercase tracking-wider">
                <span>Platform Commission ({commissionPercentage}%)</span>
                <span className="font-black">Rs. {adminProfit}</span>
              </div>

              <div className="flex justify-between items-center border-t border-slate-200/60 pt-3">
                <span className="text-xs font-black uppercase text-slate-900 tracking-wider">Net Payout Amount</span>
                <span className="text-lg font-black text-slate-900 tracking-tight">Rs. {netOrderAmount}</span>
              </div>

              <button 
                type="submit"
                className="w-full bg-[#0A0E1A] hover:bg-slate-900 text-white text-[10px] font-black uppercase tracking-wider py-5 rounded-2xl transition-all cursor-pointer shadow-lg shadow-slate-900/10 mt-2"
              >
                Confirm Logistics Order
              </button>
            </div>
          </div>

        </form>
      </main>
    </div>
  );
}