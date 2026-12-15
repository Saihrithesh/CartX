import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';

const Cart = () => {
  const { cartItems, updateCartQty, removeFromCart, cartTotal, loading } = useCart();
  const navigate = useNavigate();

  const handleQtyChange = (productId, currentQty, type) => {
    const newQty = type === 'inc' ? currentQty + 1 : currentQty - 1;
    if (newQty >= 1) {
      updateCartQty(productId, newQty);
    }
  };

  // Shipping Calculation
  const shippingCost = cartTotal > 150 || cartTotal === 0 ? 0.00 : 15.00;
  const taxCost = cartTotal * 0.08; // 8% sales tax
  const orderTotal = cartTotal + shippingCost + taxCost;

  if (loading && cartItems.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-8">
        Your Shopping Cart
      </h1>

      {cartItems.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-16 text-center shadow-sm">
          <ShoppingBag className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="font-bold text-slate-800 text-lg mb-1">Your cart is empty</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto mb-6">
            Looks like you haven't added anything to your cart yet. Head back to the store to explore our catalog.
          </p>
          <Link to="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Items List - Left Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
              <div className="divide-y divide-slate-100">
                {cartItems.map((item) => (
                  <div key={item.product?._id || item.product} className="p-6 flex flex-col sm:flex-row items-center gap-6">
                    {/* Item Image */}
                    <div className="h-20 w-20 rounded-xl overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
                      <img
                        src={item.product?.images?.[0]}
                        alt={item.product?.title}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>

                    {/* Item Details */}
                    <div className="flex-1 text-center sm:text-left space-y-1">
                      <Link
                        to={`/products/${item.product?._id}`}
                        className="font-bold text-slate-800 hover:text-purple-600 transition-colors text-sm line-clamp-1"
                      >
                        {item.product?.title}
                      </Link>
                      <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">
                        {item.product?.category}
                      </span>
                      <div className="font-black text-slate-900 text-sm sm:hidden pt-1">
                        ${item.product?.price?.toFixed(2)}
                      </div>
                    </div>

                    {/* Qty Controls */}
                    <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                      <button
                        onClick={() => handleQtyChange(item.product?._id, item.quantity, 'dec')}
                        disabled={item.quantity <= 1}
                        className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                      >
                        -
                      </button>
                      <span className="px-3 text-xs font-bold text-slate-800 w-8 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => handleQtyChange(item.product?._id, item.quantity, 'inc')}
                        disabled={item.quantity >= item.product?.stock}
                        className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30 transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {/* Price and Deletion */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-6 sm:gap-2 w-full sm:w-auto">
                      <div className="hidden sm:block font-black text-slate-900 text-base">
                        ${(item.product?.price * item.quantity).toFixed(2)}
                      </div>
                      
                      <button
                        onClick={() => removeFromCart(item.product?._id)}
                        className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        title="Remove item"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Continue Shopping
            </Link>
          </div>

          {/* Checkout Summary Pane - Right Column */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
            <h2 className="font-extrabold text-slate-800 text-lg border-b border-slate-100 pb-3">
              Order Summary
            </h2>

            <div className="space-y-3.5 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-800">${cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Shipping</span>
                <span className="font-semibold text-slate-800">
                  {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Sales Tax (8%)</span>
                <span className="font-semibold text-slate-800">${taxCost.toFixed(2)}</span>
              </div>
              
              {shippingCost > 0 && (
                <div className="text-xs bg-purple-50 text-purple-700 p-3 rounded-lg font-medium leading-relaxed">
                  Add <strong className="font-bold">${(150 - cartTotal).toFixed(2)}</strong> more to get Free Shipping!
                </div>
              )}

              <hr className="border-slate-100 my-2" />

              <div className="flex justify-between text-base font-extrabold text-slate-900">
                <span>Total Due</span>
                <span>${orderTotal.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="btn-primary w-full py-3 rounded-xl text-sm font-bold shadow-md hover:shadow-lg shadow-purple-100 hover:shadow-purple-200"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4 ml-2" />
            </button>
          </div>

        </div>
      )}
    </div>
  );
};

export default Cart;
