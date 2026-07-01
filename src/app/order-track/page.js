'use strict';
'use client';
import { useState } from 'react';

export default function OrderTrackPage() {
  const [orderId, setOrderId] = useState('');
  const [orderDetails, setOrderDetails] = useState(null);
  const [error, setError] = useState('');

  const handleTrack = (e) => {
    e.preventDefault();
    setError('');
    setOrderDetails(null);

    if (!orderId) {
      setError('⚠️ Please enter a valid Order ID.');
      return;
    }

    // LocalStorage se tamam orders nikalte hain
    const savedOrders = localStorage.getItem('adw_orders');
    if (savedOrders) {
      const orders = JSON.parse(savedOrders);
      const foundOrder = orders.find(ord => ord.orderId === orderId);

      if (foundOrder) {
        setOrderDetails(foundOrder);
      } else {
        setError('❌ No order found with this ID. Please double-check your Order ID.');
      }
    } else {
      setError('❌ No orders placed in the system yet.');
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans py-12 px-4 w-full flex-1 flex items-center justify-center">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center mx-auto font-black text-base shadow-sm">
            ADW
          </div>
          <h1 className="text-lg font-black text-slate-900 tracking-tight">Track Your Order</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Enter your Order ID to track real-time logistics status.</p>
        </div>

        {/* Tracking Form */}
        <form onSubmit={handleTrack} className="space-y-4">
          <div>
            <label className="block text-[8px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Unique Order ID</label>
            <input 
              type="text" 
              value={orderId} 
              onChange={(e) => setOrderId(e.target.value)} 
              placeholder="e.g., ord_171XXXXXX" 
              className="w-full bg-slate-50 border border-slate-100 p-3.5 rounded-xl focus:outline-none focus:border-slate-300 text-xs text-slate-800 font-extrabold tracking-wide" 
              required 
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-slate-900 text-white font-black uppercase tracking-wider py-4 rounded-xl hover:bg-black transition shadow-sm cursor-pointer"
          >
            🔍 Track Order
          </button>
        </form>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-2xl text-center">
            <p className="text-[11px] font-black text-red-600">{error}</p>
          </div>
        )}

        {/* Order Details Result */}
        {orderDetails && (
          <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl space-y-4">
            <div>
              <span className="text-[8px] bg-slate-900 text-white font-black px-2 py-0.5 rounded-md tracking-wider uppercase">ID: {orderDetails.orderId}</span>
              <h3 className="text-xs font-black text-slate-800 mt-2">Order Payout: <span className="text-orange-500">Rs. {orderDetails.total}</span></h3>
            </div>

            <div className="border-t border-slate-200/60 pt-3 space-y-1">
              <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Current Logistics Status</span>
              <span className={`inline-block px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-wider ${orderDetails.status === 'Pending' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'}`}>
                {orderDetails.status}
              </span>
            </div>

            <div className="border-t border-slate-200/60 pt-3 space-y-1">
              <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Destination</span>
              <p className="text-[10px] font-black text-slate-700">{orderDetails.customer?.address}, {orderDetails.customer?.city}</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}