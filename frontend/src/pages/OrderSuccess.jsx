import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, ShoppingBag, ClipboardList } from 'lucide-react';

const OrderSuccess = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const orderId = queryParams.get('orderId') || '';

  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6">
      {/* Circle Icon */}
      <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-emerald-100 text-emerald-600 mb-4 animate-bounce">
        <CheckCircle2 className="h-10 w-10" />
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Thank you!
        </h1>
        <p className="font-bold text-slate-800 text-base">
          Your order has been placed successfully.
        </p>
        <p className="text-slate-400 text-sm leading-relaxed max-w-sm mx-auto">
          We have received your payment and are processing the items. You can trace your shipment delivery status on the orders panel.
        </p>
      </div>

      {orderId && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left">
          <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
            Order Reference
          </span>
          <span className="font-mono text-sm text-slate-800 font-semibold truncate block">
            {orderId}
          </span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <Link to="/orders" className="btn-primary flex-1 py-3 px-6 text-sm">
          <ClipboardList className="h-4.5 w-4.5 mr-2" />
          View My Orders
        </Link>
        <Link to="/" className="btn-secondary py-3 px-6 text-sm">
          <ShoppingBag className="h-4.5 w-4.5 mr-2" />
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
