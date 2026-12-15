import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ClipboardList, ShieldCheck, Truck, PackageCheck, Package, CircleAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await axios.get('http://localhost:5000/api/orders');
        setOrders(res.data || []);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(err.response?.data?.message || 'Failed to load order history.');
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Processing':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Shipped':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'Delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Cancelled':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Pending':
        return <Package className="h-4 w-4" />;
      case 'Processing':
        return <PackageCheck className="h-4 w-4" />;
      case 'Shipped':
        return <Truck className="h-4 w-4" />;
      case 'Delivered':
        return <ShieldCheck className="h-4 w-4" />;
      case 'Cancelled':
        return <CircleAlert className="h-4 w-4" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-extrabold text-slate-900 mb-8 flex items-center gap-3">
        <ClipboardList className="h-7 w-7 text-purple-600" />
        Order History
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl mb-6 text-sm">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-16 text-center shadow-sm">
          <Package className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="font-bold text-slate-800 text-lg mb-1">No orders found</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto mb-6">
            You haven't placed any orders yet. Place some items in your cart and checkout to get started!
          </p>
          <Link to="/" className="btn-primary px-6 py-2.5">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
              
              {/* Order Header info */}
              <div className="bg-slate-50/50 p-4 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Order Placed</span>
                    <span className="font-semibold text-slate-700">{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Total Amount</span>
                    <span className="font-semibold text-slate-700">${order.totalAmount?.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Payment Method</span>
                    <span className="font-semibold text-slate-700">{order.paymentMethod}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Reference ID</span>
                    <span className="font-mono text-slate-600 truncate max-w-[100px] block">{order._id}</span>
                  </div>
                </div>

                {/* Status Indicator */}
                <div className="flex items-center sm:justify-end">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 border rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)}
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Products in Order list */}
              <div className="divide-y divide-slate-100">
                {order.products?.map((item) => (
                  <div key={item._id} className="p-6 flex gap-4 items-center">
                    <div className="h-14 w-14 rounded-lg bg-slate-50 border border-slate-100 overflow-hidden flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.product}`}
                        className="font-bold text-slate-800 hover:text-purple-600 text-sm truncate block"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-400">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-extrabold text-sm text-slate-800">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Order Footer - Shipping Address */}
              <div className="bg-slate-50/20 p-4 sm:px-6 border-t border-slate-100 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
                <span>
                  <strong>Shipping Address:</strong> {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.postalCode}, {order.shippingAddress?.country}
                </span>
                <span className="font-semibold text-purple-700">
                  Payment Status: {order.paymentStatus}
                </span>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
