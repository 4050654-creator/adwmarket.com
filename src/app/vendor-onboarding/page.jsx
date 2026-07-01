'use strict';
'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/libs/firebase'; 
import { collection, addDoc, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';

export default function VendorOnboarding() {
  const [storeName, setStoreName] = useState('');
  const [brandId, setBrandId] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const router = useRouter();

  useEffect(() => {
    // Check if there's an active session to see if vendor is editing settings
    const activeUser = localStorage.getItem('adw_active_user');
    if (activeUser) {
      const user = JSON.parse(activeUser);
      if (user.userType === 'vendor') {
        setIsEditing(true);
        setCurrentUserId(user.id);
        setStoreName(user.fullName || '');
        setEmail(user.email || '');
        // Fetch store brandId from stores collection
        const fetchStoreDetails = async () => {
          try {
            const storesRef = collection(db, "stores");
            const q = query(storesRef, where("ownerId", "==", user.id));
            const querySnapshot = await getDocs(q);
            querySnapshot.forEach((docSnap) => {
              setBrandId(docSnap.data().brandId || '');
            });
          } catch (err) {
            console.error("Error fetching store data", err);
          }
        };
        fetchStoreDetails();
      }
    }
  }, []);

  const handleCreateStore = async (e) => {
    e.preventDefault();
    
    if (password && password.length < 8) {
      alert('⚠️ Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);

    try {
      if (isEditing && currentUserId) {
        // --- UPDATE STORE SETTINGS ---
        const userRef = doc(db, "users", currentUserId);
        const userUpdates = { fullName: storeName };
        if (password) userUpdates.password = password;
        
        await updateDoc(userRef, userUpdates);

        // Update stores collection
        const storesRef = collection(db, "stores");
        const q = query(storesRef, where("ownerId", "==", currentUserId));
        const querySnapshot = await getDocs(q);
        
        querySnapshot.forEach(async (document) => {
          const storeRef = doc(db, "stores", document.id);
          await updateDoc(storeRef, { storeName, brandId });
        });

        // Update Local Storage Session
        const updatedSession = { id: currentUserId, fullName: storeName, email, userType: "vendor" };
        localStorage.setItem('adw_active_user', JSON.stringify(updatedSession));

        alert('🎉 SUCCESS: Store settings have been updated successfully!');
      } else {
        // --- CREATE NEW STORE ---
        const userRef = await addDoc(collection(db, "users"), {
          fullName: storeName,
          email,
          password,
          userType: "vendor",
          createdAt: new Date().toISOString()
        });

        const vendorId = userRef.id;

        await addDoc(collection(db, "stores"), {
          ownerId: vendorId,
          storeName,
          brandId,
          email
        });

        const activeUserData = { id: vendorId, fullName: storeName, email, userType: "vendor" };
        localStorage.setItem('adw_active_user', JSON.stringify(activeUserData));

        alert('🎉 SUCCESS: Storefront successfully created & linked to Firebase Database!');
      }
      
      router.push('/profile');
      
    } catch (error) {
      console.error("Error processing store:", error);
      alert('❌ Failed to process storefront/settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-[#F8F9FA] px-4 py-12">
      <div className="w-full max-w-[500px] bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-[0_15px_40px_-20px_rgba(0,0,0,0.06)] space-y-8">
        
        <div className="text-center space-y-3">
          <div className="w-12 h-12 bg-gradient-to-tr from-orange-500 to-amber-400 rounded-2xl mx-auto flex items-center justify-center font-black text-white text-base shadow-md shadow-orange-500/10">
            A
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
              {isEditing ? 'Edit Store Settings' : 'Vendor Onboarding Portal'}
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
              {isEditing 
                ? 'Update your storefront details and credentials below' 
                : 'Provide complete business details to establish your automated vendor account'}
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateStore} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">Full Store Name</label>
            <input 
              type="text" placeholder="John Doe" value={storeName} onChange={(e) => setStoreName(e.target.value)} required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">Brand / Storefront Identity</label>
            <input 
              type="text" placeholder="Elite Crafts Studio" value={brandId} onChange={(e) => setBrandId(e.target.value)} required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">Business E-mail Address</label>
            <input 
              type="email" placeholder="business@email.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isEditing} required
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all disabled:opacity-50"
            />
            {isEditing && <p className="text-[8px] text-slate-400 font-bold pl-1">Email cannot be modified once registered.</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">
              {isEditing ? 'New Security Password (Optional)' : 'Security Password Setup'}
            </label>
            <input 
              type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required={!isEditing}
              className="w-full bg-[#F8F9FA] border border-slate-200 rounded-xl px-4 py-3.5 text-xs font-semibold text-slate-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 transition-all"
            />
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider py-4 rounded-xl shadow-lg transition-all cursor-pointer mt-2 disabled:opacity-75"
          >
            {loading ? (isEditing ? 'Updating Settings...' : 'Creating Store...') : (isEditing ? 'Save Settings' : 'Create Store')}
          </button>
        </form>

        {!isEditing && (
          <div className="text-center text-[10px] font-black text-slate-500 uppercase tracking-wider">
            Already registered? <Link href="/vendor-login" className="text-orange-600 hover:underline">Store Login</Link>
          </div>
        )}

      </div>
    </div>
  );
}