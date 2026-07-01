'use strict';
'use client';
import { useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, collection, query, where, getDocs } from "firebase/firestore";
import Link from 'next/link';

const firebaseConfig = {
  apiKey: "AIzaSyCRxIsyLjNBreafjz81Cj5kzbHHLHTzoR8",
  authDomain: "ecommers-website-developer.firebaseapp.com",
  projectId: "ecommers-website-developer",
  storageBucket: "ecommers-website-developer.firebasestorage.app",
  messagingSenderId: "106482938385",
  appId: "1:106482938385:web:34c42369437a6b191b37b0"
};

export default function OrdersPage() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    const auth = getAuth(app);
    
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await fetchOrders(currentUser.uid);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchOrders = async (userId) => {
    try {
      const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
      const db = getFirestore(app);
      
      const q = query(collection(db, "orders"), where("userId", "==", userId));
      const querySnapshot = await getDocs(q);
      
      const fetchedOrders = [];
      querySnapshot.forEach((doc) => {
        fetchedOrders.push({ id: doc.id, ...doc.data() });
      });
      
      setOrders(fetchedOrders.reverse());
    } catch (error) {
      console.error("Error fetching orders: ", error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-slate-50 min-h-screen w-full flex-1 flex items-center justify-center">
        <main className="max-w-md mx-auto px-4 py-12 text-center bg-white p-8 rounded-3xl border border-slate-100 shadow-sm w-full">
          <p className="font-black text-slate-700 text-xs uppercase tracking-wider">Please login to view your orders & cancellations.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen w-full flex-1">
      <main className="max-w-4xl mx-auto px-4 py-10 space-y-6 w-full">
        
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h1 className="text-lg font-black text-slate-900 tracking-tight">My Orders & Cancellations</h1>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Track, review, or cancel your placed store orders.</p>
        </div>

        {loading ? (
          <div className="text-center py-12 text-xs font-black text-slate-400 uppercase tracking-wider bg-white rounded-3xl border border-slate-100">Loading your orders...</div>
        ) : orders.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl text-center shadow-sm border border-slate-100 flex flex-col items-center">
            <span className="text-5xl">📦</span>
            <p className="font-black text-slate-700 mt-4 text-xs tracking-tight">You haven&apos;t placed any orders yet.</p>
            <Link href="/shop" className="inline-block mt-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[10px] uppercase tracking-wider px-8 py-4 rounded-2xl transition cursor-pointer shadow-sm">Start Shopping</Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex justify-between items-center">
                <div>
                  <p className="text-[9px] font-black bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md inline-block tracking-wider uppercase">Order ID: {order.id}</p>
                  <p className="text-sm font-black text-slate-800 mt-2">Total: ${order.total || order.amount}</p>
                  <p className="text-[10px] font-bold text-slate-400 mt-0.5">Date: {order.date || "Recent"}</p>
                </div>
                
                <div>
                  {order.status === 'Cancelled' || order.status === 'cancelled' ? (
                    <span className="bg-rose-50 text-rose-600 px-4 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase">
                      Cancelled
                    </span>
                  ) : order.status === 'Delivered' || order.status === 'delivered' ? (
                    <span className="bg-emerald-50 text-emerald-600 px-4 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase">
                      Delivered
                    </span>
                  ) : (
                    <span className="bg-amber-50 text-amber-600 px-4 py-2.5 rounded-xl text-xs font-black tracking-wider uppercase">
                      {order.status || 'Processing'}
                    </span>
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
