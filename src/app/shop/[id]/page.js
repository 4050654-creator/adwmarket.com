'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, getDoc, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCRxIsyLjNBreafjz81Cj5kzbHHLHTzoR8",
  authDomain: "ecommers-website-developer.firebaseapp.com",
  projectId: "ecommers-website-developer",
  storageBucket: "ecommers-website-developer.firebasestorage.app",
  messagingSenderId: "106482938385",
  appId: "1:106482938385:web:34c42369437a6b191b37b0"
};

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProductAndReviews = async () => {
      if (!id) return;
      try {
        const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
        const db = getFirestore(app);
        
        // 1. Fetch Product Details
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          // Static Fallback Check
          const staticProducts = [
            { id: '1', title: 'Pro Wireless Headphones', price: 299, description: 'Experience studio-grade sound quality with active noise cancellation.', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=300' },
            { id: '2', title: 'Luxury Leather Watch', price: 149, description: 'Timeless craftsmanship meets modern elegance.', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?q=80&w=300' },
            { id: '3', title: 'RGB Mechanical Keyboard', price: 99, description: 'Enhance your gaming setup with tactile mechanical keys.', image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=300' },
            { id: '4', title: 'Curved Gaming Monitor', price: 449, description: 'Get the competitive edge with a 144Hz refresh rate.', image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=300' }
          ];
          const found = staticProducts.find(p => p.id === id);
          setProduct(found || null);
        }

        // 2. Fetch Product Reviews
        const q = query(collection(db, "reviews"), where("productId", "==", id));
        const querySnapshot = await getDocs(q);
        const loadedReviews = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setReviews(loadedReviews);

      } catch (error) {
        console.error("Error fetching product details or reviews:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProductAndReviews();
  }, [id]);

  const handleQuantityChange = (type) => {
    if (type === 'increment') {
      setQuantity(prev => prev + 1);
    } else if (type === 'decrement' && quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    const auth = getAuth(app);
    const user = auth.currentUser;

    if (!user) {
      alert("Please sign in to leave a review.");
      return;
    }
    if (!newReview.trim()) return;

    setSubmitting(true);
    try {
      const db = getFirestore(app);
      const reviewData = {
        productId: id,
        userId: user.uid,
        userName: user.displayName || user.email.split('@')[0],
        text: newReview,
        createdAt: new Date().toISOString()
      };
      
      const docRef = await addDoc(collection(db, "reviews"), reviewData);
      setReviews(prev => [...prev, { id: docRef.id, ...reviewData }]);
      setNewReview('');
      alert("Review posted successfully!");
    } catch (error) {
      console.error("Error posting review:", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 py-12 text-center">
          <p className="text-sm text-slate-600">Loading product details...</p>
        </main>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-slate-50 min-h-screen">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-black text-slate-900 mb-2">Product Not Found</h1>
          <p className="text-sm text-slate-600">The product you are looking for does not exist or has been removed.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <Navbar />
      
      <main className="max-w-6xl mx-auto px-4 py-8 sm:py-12 space-y-8">
        {/* Main Product Details Section */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <div className="w-full h-80 relative overflow-hidden rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100">
            <img 
              src={product.image || product.thumbnail || 'https://via.placeholder.com/400'} 
              alt={product.title} 
              className="object-contain h-full w-full p-4" 
            />
          </div>

          <div className="flex flex-col h-full justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900">{product.title}</h1>
              <p className="text-xl font-black text-indigo-600 mt-4">${product.price}</p>
              <p className="text-sm text-slate-600 mt-6 leading-relaxed">{product.description || 'No detailed description available for this item.'}</p>
            </div>
            
            <div className="space-y-4 mt-8">
              {/* Quantity Controller */}
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold text-slate-700">Quantity:</span>
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                  <button onClick={() => handleQuantityChange('decrement')} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold cursor-pointer transition">-</button>
                  <span className="px-6 py-2 text-xs font-black text-slate-800 bg-white">{quantity}</span>
                  <button onClick={() => handleQuantityChange('increment')} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold cursor-pointer transition">+</button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => {
                    let cart = JSON.parse(localStorage.getItem('cart')) || [];
                    const existItem = cart.find(item => item.id === product.id);
                    if (existItem) {
                      existItem.quantity += quantity;
                    } else {
                      cart.push({ ...product, quantity });
                    }
                    localStorage.setItem('cart', JSON.stringify(cart));
                    alert("Product added to cart successfully!");
                  }}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-4 rounded-xl text-xs font-bold transition cursor-pointer shadow-md"
                >
                  Add To Cart
                </button>
                <button 
                  onClick={() => {
                    const buyItem = { ...product, quantity };
                    localStorage.setItem('buyNowItem', JSON.stringify(buyItem));
                    router.push('/delivery-info');
                  }}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-xl text-xs font-black transition cursor-pointer shadow-md"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews & Comments Section */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-10 shadow-sm space-y-6">
          <h2 className="text-lg font-black text-slate-900 border-b border-slate-100 pb-4">Customer Reviews & Feedback</h2>

          <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No reviews yet. Be the first to leave a comment below!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-black text-slate-800">{rev.userName}</span>
                    <span className="text-[9px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-slate-600">{rev.text}</p>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddReview} className="space-y-3 pt-4 border-t border-slate-100">
            <textarea 
              rows="3" 
              placeholder="Share your thoughts or feedback about this product..."
              value={newReview}
              onChange={(e) => setNewReview(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 p-4 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
            ></textarea>
            <button 
              type="submit" 
              disabled={submitting}
              className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl text-xs font-bold transition cursor-pointer shadow-sm disabled:opacity-50"
            >
              {submitting ? 'Posting...' : 'Post Review'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}