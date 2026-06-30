'use strict';
'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function SellerDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [storeName, setStoreName] = useState('');

  const [newProduct, setNewProduct] = useState({
    title: '',
    price: '',       
    costPrice: '',    
    description: '',
    mediaUrl: '',
    mediaType: 'image',
    deliveryType: 'Free', 
    deliveryCharges: '0'
  });

  const loadSellerData = () => {
    const savedProducts = localStorage.getItem('sellerProducts');
    if (savedProducts) setProducts(JSON.parse(savedProducts));

    const savedOrders = localStorage.getItem('adw_orders');
    if (savedOrders) setOrders(JSON.parse(savedOrders));

    const registeredStore = localStorage.getItem('registered_store');
    if (registeredStore) {
      try {
        const storeObj = JSON.parse(registeredStore);
        if (storeObj?.storeName) setStoreName(storeObj.storeName);
      } catch (err) {
        console.log('Store name parse error', err);
      }
    }
  };

  useEffect(() => {
    loadSellerData();
    window.addEventListener('storage', loadSellerData);
    const interval = setInterval(loadSellerData, 2000);
    return () => {
      window.removeEventListener('storage', loadSellerData);
      clearInterval(interval);
    };
  }, []);

  const handleMediaUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const allowedVideoTypes = ['video/mp4', 'video/quicktime'];
    const isImage = allowedImageTypes.includes(file.type);
    const isVideo = allowedVideoTypes.includes(file.type);

    if (!isImage && !isVideo) {
      alert('❌ Invalid Format! Please upload an image (JPG, PNG) or video (MP4).');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = reader.result;
      if (isVideo) {
        if (editingProduct) setEditingProduct({ ...editingProduct, mediaUrl: base64Data, mediaType: 'video' });
        else setNewProduct({ ...newProduct, mediaUrl: base64Data, mediaType: 'video' });
      } else {
        const img = new Image();
        img.src = base64Data;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 400;
          canvas.height = (img.height * 400) / img.width;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6); 
          if (editingProduct) setEditingProduct({ ...editingProduct, mediaUrl: compressedBase64, mediaType: 'image' });
          else setNewProduct({ ...newProduct, mediaUrl: compressedBase64, mediaType: 'image' });
        };
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddOrUpdateProduct = (e) => {
    e.preventDefault();
    
    if (editingProduct) {
      const targetDeliveryType = editingProduct.deliveryType || 'Free';
      const targetCharges = targetDeliveryType === 'Free' ? '0' : (editingProduct.deliveryCharges || '0');
      const payload = { 
        ...editingProduct, 
        deliveryType: targetDeliveryType, 
        deliveryCharges: targetCharges 
      };
      
      const updated = products.map(p => p.id === editingProduct.id ? payload : p);
      setProducts(updated);
      localStorage.setItem('sellerProducts', JSON.stringify(updated));
      localStorage.setItem('adw_inventory', JSON.stringify(updated));
      setEditingProduct(null);
      alert('✅ Product updated successfully!');
    } else {
      if (!newProduct.title || !newProduct.price || !newProduct.costPrice) {
        alert('⚠️ Please enter both Selling Price and Cost Price for auto-profit calculation.');
        return;
      }
      const targetDeliveryType = newProduct.deliveryType || 'Free';
      const targetCharges = targetDeliveryType === 'Free' ? '0' : (newProduct.deliveryCharges || '0');
      
      const productWithId = { 
        ...newProduct, 
        id: 'prod_' + Date.now().toString(), 
        deliveryType: targetDeliveryType, 
        deliveryCharges: targetCharges 
      };
      const updated = [productWithId, ...products];
      
      setProducts(updated);
      localStorage.setItem('sellerProducts', JSON.stringify(updated));
      localStorage.setItem('adw_inventory', JSON.stringify(updated));
      setNewProduct({ title: '', price: '', costPrice: '', description: '', mediaUrl: '', mediaType: 'image', deliveryType: 'Free', deliveryCharges: '0' });
      alert('✅ Product added live to marketplace with profit calculation tracking!');
    }
  };

  const handleRemoveProduct = (id) => {
    if (!confirm("Remove product from inventory?")) return;
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    localStorage.setItem('sellerProducts', JSON.stringify(updated));
    localStorage.setItem('adw_inventory', JSON.stringify(updated));
  };

  const filteredProducts = products.filter((prod) => {
    return prod.title?.toLowerCase().includes(searchQuery.toLowerCase()) || prod.description?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const totalRevenue = orders.reduce((sum, ord) => sum + (parseFloat(ord.total) || 0), 0);
  const estimatedProfit = orders.reduce((sum, ord) => {
    const orderItemsProfit = ord.items?.reduce((itemSum, item) => {
      const sp = parseFloat(item.price) || 0;
      const cp = parseFloat(item.costPrice) || 0;
      return itemSum + (sp - cp);
    }, 0) || 0;
    return sum + orderItemsProfit;
  }, 0);

  return (
    <div className="bg-slate-50 min-h-screen font-sans pb-20 w-full flex-1">
      <main className="max-w-6xl mx-auto px-4 py-10 space-y-8 w-full">
        
        {/* --- PROFESSIONAL HEADER & E-COMMERCE CONTROLS --- */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">E-Storefront Dashboard</h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Manage stock inventory, logistics, and track automatic margins.</p>
            {storeName && (
              <span className="inline-block mt-3 bg-indigo-50 text-indigo-600 border border-indigo-100 text-[9px] font-black uppercase px-3 py-1.5 rounded-xl tracking-wider">
                🏪 Active Store: {storeName}
              </span>
            )}
          </div>
          
          <div className="flex gap-3 w-full md:w-auto shrink-0">
            <Link href="/vendor-onboarding" className="w-full md:w-auto text-center bg-orange-600 hover:bg-orange-500 text-white px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-wider transition shadow-sm cursor-pointer">
              ⚙️ Edit Store Settings
            </Link>
          </div>
        </div>

        {/* E-COMMERCE ANALYTICS METRICS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm items-center">
          <div className="bg-emerald-50 border border-emerald-100 px-6 py-4 rounded-2xl">
            <span className="block text-[9px] font-black text-emerald-500 uppercase tracking-widest">Auto Net Profit Margin</span>
            <span className="block text-xl font-black text-slate-900 tracking-tight mt-0.5">Rs. {estimatedProfit.toFixed(0)}</span>
          </div>
          <div className="bg-slate-50 border border-slate-100 px-6 py-4 rounded-2xl">
            <span className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">Gross Revenue Collected</span>
            <span className="block text-xl font-black text-slate-900 tracking-tight mt-0.5">Rs. {totalRevenue.toFixed(0)}</span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
            <input 
              type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search active inventory items..."
              className="w-full bg-slate-50 text-slate-900 border border-slate-100 rounded-xl pl-10 pr-4 py-3 text-xs font-bold outline-none focus:border-slate-200 transition"
            />
          </div>
        </div>

        {/* --- DEDICATED ORDERS NAVIGATION PANEL --- */}
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              Store Notifications Hub
            </h2>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              You currently have {orders.length} incoming customer orders waiting for fulfillment.
            </p>
          </div>
          
          <Link href="/seller-dashboard/orders" className="w-full md:w-auto text-center bg-orange-600 hover:bg-orange-500 text-white px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-wider transition shadow-sm cursor-pointer shrink-0">
            📦 Manage Orders & Dispatch
          </Link>
        </div>

        {/* INVENTORY MASTER SET */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* INPUT FORM CONTAINER */}
          <div className="lg:col-span-1 bg-white border border-slate-100 p-6 rounded-3xl space-y-4 shadow-sm">
            <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider">➕ Add / Edit Product</h2>
            <form onSubmit={handleAddOrUpdateProduct} className="space-y-3">
              <div>
                <label className="text-[8px] font-black text-slate-400 uppercase block mb-0.5">Product Title</label>
                <input 
                  type="text" 
                  value={editingProduct ? editingProduct.title : newProduct.title} 
                  onChange={(e) => editingProduct ? setEditingProduct({...editingProduct, title: e.target.value}) : setNewProduct({...newProduct, title: e.target.value})} 
                  required 
                  className="w-full bg-slate-50 text-slate-900 border border-slate-100 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-slate-300 transition" 
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[8px] font-black text-slate-400 uppercase block mb-0.5">Selling Price (Rs.)</label>
                  <input 
                    type="number" 
                    value={editingProduct ? editingProduct.price : newProduct.price} 
                    onChange={(e) => editingProduct ? setEditingProduct({...editingProduct, price: e.target.value}) : setNewProduct({...newProduct, price: e.target.value})} 
                    required 
                    className="w-full bg-slate-50 text-slate-900 border border-slate-100 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-slate-300 transition" 
                  />
                </div>
                <div>
                  <label className="text-[8px] font-black text-indigo-500 uppercase block mb-0.5">Real Product Cost Price (Rs.)</label>
                  <input 
                    type="number" 
                    value={editingProduct ? editingProduct.costPrice : newProduct.costPrice} 
                    onChange={(e) => editingProduct ? setEditingProduct({...editingProduct, costPrice: e.target.value}) : setNewProduct({...newProduct, costPrice: e.target.value})} 
                    required 
                    placeholder="Cost"
                    className="w-full bg-indigo-50/30 text-slate-900 border border-indigo-100 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-indigo-300 transition" 
                  />
                </div>
              </div>
              <div>
                <label className="text-[8px] font-black text-slate-400 uppercase block mb-0.5">Product Description</label>
                <textarea 
                  rows="2" 
                  value={editingProduct ? editingProduct.description : newProduct.description} 
                  onChange={(e) => editingProduct ? setEditingProduct({...editingProduct, description: e.target.value}) : setNewProduct({...newProduct, description: e.target.value})} 
                  required 
                  className="w-full bg-slate-50 text-slate-900 border border-slate-100 rounded-xl px-3 py-2 text-xs font-bold outline-none resize-none focus:border-slate-300 transition" 
                />
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2">
                <div>
                  <label className="text-[7px] font-black text-slate-400 uppercase block mb-0.5">Delivery Option</label>
                  <select 
                    value={editingProduct ? (editingProduct.deliveryType || 'Free') : newProduct.deliveryType} 
                    onChange={(e) => editingProduct ? setEditingProduct({...editingProduct, deliveryType: e.target.value}) : setNewProduct({...newProduct, deliveryType: e.target.value})} 
                    className="w-full bg-white text-slate-900 border border-slate-100 rounded-lg p-1.5 text-[10px] font-bold outline-none cursor-pointer"
                  >
                    <option value="Free">Free Home Delivery</option>
                    <option value="Paid">Paid Delivery</option>
                  </select>
                </div>
                <div>
                  <label className="text-[7px] font-black text-slate-400 uppercase block mb-0.5">Delivery Charges (Rs.)</label>
                  <input 
                    type="number" 
                    disabled={(editingProduct ? (editingProduct.deliveryType || 'Free') : newProduct.deliveryType) === 'Free'} 
                    value={editingProduct ? (editingProduct.deliveryCharges || '') : newProduct.deliveryCharges} 
                    onChange={(e) => editingProduct ? setEditingProduct({...editingProduct, deliveryCharges: e.target.value}) : setNewProduct({...newProduct, deliveryCharges: e.target.value})} 
                    className="w-full bg-white text-slate-900 border border-slate-100 rounded-lg p-1.5 text-[10px] font-bold outline-none disabled:bg-slate-100 disabled:text-slate-400" 
                  />
                </div>
              </div>
              <div>
                <label className="text-[8px] font-black text-slate-400 uppercase block mb-0.5">Showcase Media</label>
                <label className="flex flex-col items-center justify-center w-full h-20 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer bg-slate-50 relative overflow-hidden">
                  <span className="text-[8px] font-black text-slate-500 uppercase">Upload Media</span>
                  <input type="file" accept=".jpg,.jpeg,.png,.webp,.mp4,.mov" onChange={handleMediaUpload} className="hidden" />
                  {(editingProduct?.mediaUrl || newProduct.mediaUrl) && (
                    <div className="absolute inset-0 bg-slate-50 flex items-center justify-center p-1">
                      {newProduct.mediaType === 'video' || editingProduct?.mediaType === 'video' ? (
                        <span className="text-[8px] font-black uppercase text-slate-500">🎥 Video</span>
                      ) : (
                        <img src={editingProduct ? editingProduct.mediaUrl : newProduct.mediaUrl} alt="prev" className="h-full w-auto object-contain" />
                      )}
                    </div>
                  )}
                </label>
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white py-3.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition hover:bg-black cursor-pointer shadow-sm">
                {editingProduct ? 'Update Item' : 'Save To Inventory'}
              </button>
            </form>
          </div>

          {/* WAREHOUSE GRID */}
          <div className="lg:col-span-2 bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
            <h2 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-4">📦 Active Warehouse Inventory</h2>
            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-xs font-black text-slate-400">No components in inventory</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {filteredProducts.map((prod) => (
                  <div key={prod.id} className="bg-slate-50 p-3 rounded-2xl flex flex-col justify-between h-[320px] border border-slate-100">
                    <div className="space-y-1">
                      <div className="w-full h-24 bg-white rounded-xl border border-slate-100 overflow-hidden flex items-center justify-center p-1">
                        {prod.mediaUrl && <img src={prod.mediaUrl} alt="" className="w-full h-full object-contain" />}
                      </div>
                      <h4 className="text-[10px] font-black text-slate-800 truncate">{prod.title}</h4>
                      <p className="text-[9px] font-extrabold text-slate-500">Cost (CP): Rs. {prod.costPrice}</p>
                      <p className="text-xs font-extrabold text-orange-500">Selling Price: Rs. {prod.price}</p>
                      <div className="bg-indigo-50 border border-indigo-100 inline-block px-2 py-0.5 rounded-md">
                        <span className="text-[7px] font-black text-indigo-600 uppercase tracking-wider">Est. Profit: Rs. {parseFloat(prod.price) - parseFloat(prod.costPrice)}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <button onClick={() => setEditingProduct(prod)} className="bg-white border border-slate-200 text-slate-700 text-[8px] font-black py-1.5 rounded-xl uppercase cursor-pointer hover:bg-slate-100 transition">Edit</button>
                      <button onClick={() => handleRemoveProduct(prod.id)} className="bg-red-50 text-red-600 text-[8px] font-black py-1.5 rounded-xl uppercase cursor-pointer hover:bg-red-100 transition">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}