import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault(); // Prevent navigating to product details page on click
    if (product.stock === 0) return;
    try {
      setAdding(true);
      await addToCart(product, 1);
      // Show success short indicator or simply let context notify
      setTimeout(() => setAdding(false), 600);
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
        stars.push(<Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400 opacity-60" />);
      } else {
        stars.push(<Star key={i} className="h-3.5 w-3.5 text-slate-300" />);
      }
    }
    return stars;
  };

  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;

  return (
    <Link to={`/products/${product._id}`} className="group card flex flex-col bg-white hover:-translate-y-0.5 transform duration-200">
      {/* Product Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
        <img
          src={product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600'}
          alt={product.title}
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        
        {/* Category tag */}
        <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-slate-700 text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-sm">
          {product.category}
        </span>

        {/* Stock Status Pill */}
        {isOutOfStock ? (
          <span className="absolute top-3 right-3 bg-red-100 text-red-800 text-[10px] font-semibold px-2.5 py-1 rounded-full">
            Out of Stock
          </span>
        ) : isLowStock ? (
          <span className="absolute top-3 right-3 bg-amber-100 text-amber-800 text-[10px] font-semibold px-2.5 py-1 rounded-full">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      {/* Info Body */}
      <div className="flex flex-col flex-1 p-4">
        {/* Rating */}
        <div className="flex items-center space-x-1 mb-1.5">
          <div className="flex">{renderStars(product.rating || 0)}</div>
          <span className="text-xs text-slate-400 font-medium ml-1">
            ({product.rating || 0})
          </span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-slate-800 line-clamp-1 group-hover:text-purple-600 transition-colors mb-1">
          {product.title}
        </h3>

        {/* Short description */}
        <p className="text-xs text-slate-400 line-clamp-2 mb-4 leading-relaxed flex-1">
          {product.description}
        </p>

        {/* Price & Action */}
        <div className="flex items-center justify-between mt-auto">
          <span className="text-base font-extrabold text-slate-900">
            ${product.price?.toFixed(2)}
          </span>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock || adding}
            className={`p-2 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1 ${
              isOutOfStock
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : adding
                ? 'bg-purple-100 text-purple-600'
                : 'bg-purple-50 text-purple-600 hover:bg-purple-600 hover:text-white'
            }`}
            title={isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          >
            {adding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
