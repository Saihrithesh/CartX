import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { Star, ShoppingCart, ArrowLeft, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import ProductCard from '../components/ProductCard';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  // Load details on mount or ID change
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError(null);
        setQuantity(1);
        setAdded(false);

        const res = await axios.get(`http://localhost:5000/api/products/${id}`);
        setProduct(res.data.product);
        setRelatedProducts(res.data.relatedProducts || []);
        setLoading(false);
      } catch (err) {
        console.error('Error loading product details:', err);
        setError(err.response?.data?.message || 'Failed to load product details.');
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  const handleQtyChange = (type) => {
    if (type === 'inc') {
      if (quantity < product.stock) {
        setQuantity(quantity + 1);
      }
    } else {
      if (quantity > 1) {
        setQuantity(quantity - 1);
      }
    }
  };

  const handleAddToCart = async () => {
    if (!product || product.stock === 0) return;
    try {
      setAdding(true);
      await addToCart(product, quantity);
      setAdding(false);
      setAdded(true);
      // Reset success status after a delay
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      console.error(err);
      setAdding(false);
    }
  };

  // Helper to render stars
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400 opacity-60" />);
      } else {
        stars.push(<Star key={i} className="h-4 w-4 text-slate-300" />);
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="font-bold text-slate-800 text-lg mb-2">Failed to load product</h3>
        <p className="text-slate-500 text-sm mb-6">{error || 'Product not found.'}</p>
        <Link to="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Shop
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stock === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back Link */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-sm text-slate-500 hover:text-purple-600 font-medium mb-8 transition-colors group"
      >
        <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-0.5 transform duration-150" />
        Back
      </button>

      {/* Main product columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white border border-slate-100 rounded-3xl p-6 sm:p-10 shadow-sm mb-16">
        
        {/* Left Column: Image Container */}
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
          <img
            src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600'}
            alt={product.title}
            className="w-full h-full object-cover object-center"
          />
          <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
            {product.category}
          </span>
        </div>

        {/* Right Column: Info Details */}
        <div className="flex flex-col justify-center space-y-6">
          {/* Header titles */}
          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">
              {product.title}
            </h1>
            
            {/* Rating summary */}
            <div className="flex items-center space-x-2">
              <div className="flex">{renderStars(product.rating || 0)}</div>
              <span className="text-sm font-semibold text-slate-700">
                {product.rating || 0}
              </span>
              <span className="text-slate-400 text-sm">|</span>
              <span className="text-slate-400 text-sm font-medium">
                {product.reviews?.length || 0} customer reviews
              </span>
            </div>
          </div>

          {/* Pricing & Stock status */}
          <div className="flex items-center justify-between py-4 border-y border-slate-100">
            <span className="text-3xl font-black text-slate-900">
              ${product.price?.toFixed(2)}
            </span>

            {isOutOfStock ? (
              <span className="px-3.5 py-1.5 bg-red-100 text-red-800 text-xs font-bold rounded-full">
                Out of Stock
              </span>
            ) : product.stock <= 5 ? (
              <span className="px-3.5 py-1.5 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
                Only {product.stock} items left in stock
              </span>
            ) : (
              <span className="px-3.5 py-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full">
                In Stock & ready to ship
              </span>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Description
            </h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Quantity Selector & Action Button */}
          {!isOutOfStock && (
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center space-x-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Quantity
                </span>
                <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                  <button
                    onClick={() => handleQtyChange('dec')}
                    disabled={quantity <= 1}
                    className="p-2.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 text-sm font-bold text-slate-800 select-none w-10 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQtyChange('inc')}
                    disabled={quantity >= product.stock}
                    className="p-2.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex gap-4">
                <button
                  onClick={handleAddToCart}
                  disabled={adding}
                  className={`flex-1 btn-primary py-3 px-8 text-sm ${
                    added ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : ''
                  }`}
                >
                  {adding ? (
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  ) : added ? (
                    <CheckCircle2 className="h-5 w-5 mr-2" />
                  ) : (
                    <ShoppingCart className="h-5 w-5 mr-2" />
                  )}
                  {added ? 'Added to Cart!' : 'Add to Shopping Cart'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-10 shadow-sm mb-16">
        <h2 className="text-xl font-bold text-slate-800 mb-6 pb-3 border-b border-slate-100">
          Customer Reviews ({product.reviews?.length || 0})
        </h2>

        {product.reviews?.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">
            No reviews have been written for this product yet.
          </p>
        ) : (
          <div className="space-y-6 divide-y divide-slate-100">
            {product.reviews.map((review, index) => (
              <div key={review._id} className={`space-y-2 ${index > 0 ? 'pt-6' : ''}`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-800">
                    {review.name}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex">{renderStars(review.rating)}</div>
                <p className="text-sm text-slate-600 leading-relaxed font-medium">
                  {review.comment}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Related Products Grid */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-800 pb-3 border-b border-slate-100">
            You might also like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((relProduct) => (
              <ProductCard key={relProduct._id} product={relProduct} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
