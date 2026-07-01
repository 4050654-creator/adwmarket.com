'use strict';
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);

  const loadOrders = () => {
    const savedOrders = localStorage.getItem('adw_orders');
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleOrderStatus = (orderId) => {
    const updatedOrders = orders.map(order => {
      if (order.orderId === orderId) {
        return { ...order, status: order.status === 'Pending' ? 'Shipped & Completed' : 'Pending' };
      }
      return order;
    });
    setOrders(updatedOrders);
    localStorage.setItem('adw_orders', JSON.stringify(updatedOrders));
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans pb-20 w-full">
      <main className="max-w-4xl mx-auto px-4 py-10 space-y-8 w-full">
        
        {/* Header Section */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight">📦 Dedicated Order Management</h1>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              Review product image, buyer info, and quantities to dispatch orders easily.
            </p>
          </div>
          <Link href="/seller-dashboard" className="bg-slate-900 hover:bg-black text-white px-5 py-3 rounded-2xl text-[9px] font-black uppercase tracking-wider transition shadow-sm cursor-pointer text-center w-full sm:w-auto">
            ← Back to Dashboard
          </Link>
        </div>

        {/* Orders Counter */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
            Total Incoming Orders: {orders.length}
          </span>
        </div>

        {/* Orders Grid/List */}
        {orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-xs font-black text-slate-400 uppercase tracking-wide">No customer orders fetched yet.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((ord, idx) => (
              <div key={ord.orderId || `ord_${idx}`} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
                
                {/* Order Meta Bar */}
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[9px] bg-slate-900 text-white font-black px-3 py-1 rounded-xl tracking-wider uppercase">
                      Order ID: {ord.orderId}
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold ml-3">
                      Total Payout: <span className="text-slate-800 font-black text-xs">Rs. {ord.total}</span>
                    </span>
                  </div>
                  <button 
                    onClick={() => handleToggleOrderStatus(ord.orderId)}
                    className={`px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition cursor-pointer ${
                      ord.status === 'Pending' 
                        ? 'bg-amber-500 text-white hover:bg-amber-600' 
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {ord.status === 'Pending' ? 'Mark Shipped' : '✓ Completed'}
                  </button>
                </div>

                {/* Items Section (with Product Media) */}
                <div className="space-y-4">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-l-2 border-orange-500 pl-2">Purchased Items</h3>
                  <div className="divide-y divide-slate-50">
                    {ord.items?.map((item, itemIdx) => (
                      <div key={item.id || `item_${itemIdx}`} className="flex flex-wrap sm:flex-nowrap items-center gap-4 py-4 first:pt-0 last:pb-0">
                        {/* Showcase Media */}
                        <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden shrink-0 flex items-center justify-center p-1">
                          {item.mediaUrl ? (
                            <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-contain" />
                          ) : (
                            <span className="text-[8px] font-black text-slate-300 uppercase">No Image</span>
                          )}
                        </div>
                        {/* Item Details */}
                        <div className="flex-1 space-y-1">
                          <h4 className="text-xs font-black text-slate-800">{item.title}</h4>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-bold">
                            <span className="text-slate-500">Unit Selling Price: <span className="text-slate-900 font-extrabold">Rs. {item.price}</span></span>
                            <span className="text-slate-500">Real Cost Price: <span className="text-orange-500 font-extrabold">Rs. {item.costPrice}</span></span>
                            <span className="text-slate-500">Quantity: <span className="text-slate-900 font-extrabold">{item.quantity || 1}</span></span>
                          </div>
                          <p className="text-[9px] text-slate-400 font-bold line-clamp-2 max-w-md">{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Buyer Delivery Details Section */}
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-3 text-[10px] font-bold text-slate-700">
                  <p className="font-black text-slate-900 uppercase tracking-wider border-b border-slate-200/60 pb-2 flex items-center gap-1.5">
                    📍 Buyer Delivery Details
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <p><span className="text-slate-400">Full Name:</span> <span className="text-slate-900">{ord.deliveryInfo?.fullName || ord.customer?.name || 'N/A'}</span></p>
                    <p><span className="text-slate-400">Phone:</span> <span className="text-slate-900">{ord.deliveryInfo?.phone || ord.customer?.phone || 'N/A'}</span></p>
                    <p><span className="text-slate-400">City:</span> <span className="text-slate-900">{ord.deliveryInfo?.city || 'N/A'}</span></p>
                    <p><span className="text-slate-400">Zip Code:</span> <span className="text-slate-900">{ord.deliveryInfo?.zipCode || 'N/A'}</span></p>
                  </div>
                  <p><span className="text-slate-400">Address:</span> <span className="text-slate-900 font-extrabold leading-relaxed">{ord.deliveryInfo?.address || ord.customer?.address || 'N/A'}</span></p>
                  
                  {ord.deliveryInfo?.notes && (
                    <p className="pt-2 border-t border-slate-200/40 mt-2">
                      <span className="text-slate-400">Delivery Notes:</span> <span className="italic">{ord.deliveryInfo.notes}</span>
                    </p>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}