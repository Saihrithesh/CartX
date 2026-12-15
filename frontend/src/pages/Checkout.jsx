import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Loader2, CreditCard, ShieldCheck, ShoppingBag, ArrowLeft } from 'lucide-react';

const Checkout = () => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState('');

  // Protect Checkout from empty carts
  if (cartItems.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  const shippingCost = cartTotal > 150 ? 0.00 : 15.00;
  const taxCost = cartTotal * 0.08;
  const orderTotal = cartTotal + shippingCost + taxCost;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!address || !city || !postalCode || !country) {
      setError('Please fill in all shipping fields');
      return;
    }

    try {
      setPlacingOrder(true);
      setError('');

      // Map cartItems to schema format
      const formattedItems = cartItems.map((item) => ({
        product: item.product._id,
        title: item.product.title,
        price: item.product.price,
        quantity: item.quantity,
        image: item.product.images?.[0] || '',
      }));

      const res = await axios.post('http://localhost:5000/api/orders', {
        shippingAddress: {
          address,
          city,
          postalCode,
          country,
        },
        items: formattedItems,
        totalAmount: Number(orderTotal.toFixed(2)),
        paymentMethod: 'Card',
      });

      // Clear local shopping cart state
      clearCart();
      
      // Redirect to success view
      navigate(`/order-success?orderId=${res.data._id}`);
    } catch (err) {
      console.error('Checkout error:', err);
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
      setPlacingOrder(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-8">Checkout</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl mb-6 text-sm font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Shipping Form - Left Columns */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="font-extrabold text-slate-800 text-lg border-b border-slate-100 pb-3">
            Shipping Information
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Street Address
              </label>
              <input
                type="text"
                placeholder="123 Main St, Apt 4B"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  City
                </label>
                <input
                  type="text"
                  placeholder="New York"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Postal / ZIP Code
                </label>
                <input
                  type="text"
                  placeholder="10001"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  required
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Country
                </label>
                <input
                  type="text"
                  placeholder="United States"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Payment Method Option */}
            <div className="pt-6 border-t border-slate-100 space-y-4">
              <h3 className="font-extrabold text-slate-800 text-base">Payment Method</h3>
              <div className="border border-purple-200 bg-purple-50/50 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-5 w-5 text-purple-600" />
                  <div>
                    <p className="font-bold text-sm text-slate-800">Direct Checkout Simulator</p>
                    <p className="text-xs text-slate-500">Order gets set to "Paid" automatically on purchase.</p>
                  </div>
                </div>
                <ShieldCheck className="h-5 w-5 text-purple-600" />
              </div>
            </div>

            <div className="pt-4 flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="btn-secondary py-3 px-6 text-sm"
              >
                Return to Cart
              </button>
              <button
                type="submit"
                disabled={placingOrder}
                className="flex-1 btn-primary py-3 px-6 text-sm font-bold"
              >
                {placingOrder ? (
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                ) : null}
                {placingOrder ? 'Processing Order...' : `Pay & Place Order ($${orderTotal.toFixed(2)})`}
              </button>
            </div>
          </form>
        </div>

        {/* Order Summary Sidebar - Right Column */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-6">
          <h2 className="font-extrabold text-slate-800 text-lg border-b border-slate-100 pb-3">
            Review Items
          </h2>

          <div className="space-y-4 max-h-[250px] overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.product?._id} className="flex gap-4 items-center">
                <div className="h-12 w-12 rounded-lg bg-slate-50 border border-slate-100 overflow-hidden flex-shrink-0">
                  <img
                    src={item.product?.images?.[0]}
                    alt={item.product?.title}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-xs text-slate-800 truncate">
                    {item.product?.title}
                  </h4>
                  <p className="text-[10px] text-slate-400">Qty: {item.quantity}</p>
                </div>
                <span className="font-bold text-xs text-slate-800">
                  ${(item.product?.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <hr className="border-slate-100" />

          <div className="space-y-3 text-xs text-slate-500">
            <div className="flex justify-between">
              <span>Items Subtotal</span>
              <span className="font-semibold text-slate-700">${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping cost</span>
              <span className="font-semibold text-slate-700">
                {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Tax (8%)</span>
              <span className="font-semibold text-slate-700">${taxCost.toFixed(2)}</span>
            </div>
            <hr className="border-slate-100 my-1" />
            <div className="flex justify-between text-sm font-extrabold text-slate-900">
              <span>Order Total</span>
              <span>${orderTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
