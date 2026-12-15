import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, ShieldAlert, Truck, CheckCircle2, ChevronRight, RefreshCw } from 'lucide-react';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get('http://localhost:5000/api/admin/orders');
      setOrders(res.data || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching admin orders list:', err);
      setError('Failed to retrieve system order listings.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${id}`, {
        status: newStatus,
      });
      fetchOrders(); // Refresh table data
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-amber-50 text-amber-700';
      case 'Processing': return 'bg-blue-50 text-blue-700';
      case 'Shipped': return 'bg-indigo-50 text-indigo-700';
      case 'Delivered': return 'bg-emerald-50 text-emerald-700';
      case 'Cancelled': return 'bg-red-50 text-red-700';
      default: return 'bg-slate-50 text-slate-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      
      {/* Header and Refresh */}
      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage Orders</h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            Track user checkouts and update delivery status enums.
          </p>
        </div>
        <button
          onClick={fetchOrders}
          className="btn-secondary text-xs flex items-center gap-1.5 py-2 px-4"
          title="Refresh Table Data"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Orders Table */}
      {loading && orders.length === 0 ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-600"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white text-center border border-slate-100 rounded-2xl p-16 shadow-sm">
          <Package className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-800 text-lg mb-1">No orders found</h3>
          <p className="text-slate-400 text-xs">
            Customers haven't submitted any checkout orders yet.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Date</th>
                  <th className="p-4 sm:px-6">Customer</th>
                  <th className="p-4 sm:px-6">Reference ID</th>
                  <th className="p-4 sm:px-6">Products</th>
                  <th className="p-4 sm:px-6">Revenue</th>
                  <th className="p-4 sm:px-6">Delivery Status</th>
                  <th className="p-4 sm:px-6 text-right">Update Phase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Date */}
                    <td className="p-4 sm:px-6 whitespace-nowrap text-xs">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>

                    {/* Customer */}
                    <td className="p-4 sm:px-6">
                      <div className="text-xs">
                        <p className="font-bold text-slate-800">{order.userId?.name || 'Guest User'}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{order.userId?.email || 'N/A'}</p>
                      </div>
                    </td>

                    {/* Reference ID */}
                    <td className="p-4 sm:px-6 font-mono text-[10px] text-slate-500">
                      {order._id}
                    </td>

                    {/* Products summary list */}
                    <td className="p-4 sm:px-6 max-w-[200px] truncate text-xs">
                      {order.products?.map((item) => (
                        <span key={item._id} className="block truncate">
                          {item.title} (x{item.quantity})
                        </span>
                      ))}
                    </td>

                    {/* Total Sales */}
                    <td className="p-4 sm:px-6 font-extrabold text-slate-900">
                      ${order.totalAmount?.toFixed(2)}
                    </td>

                    {/* Status badge */}
                    <td className="p-4 sm:px-6">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>

                    {/* Update status dropdown */}
                    <td className="p-4 sm:px-6 text-right">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="text-xs bg-white border border-slate-200 rounded py-1 px-2 focus:outline-none focus:ring-1 focus:ring-purple-500 font-semibold text-slate-700"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default OrderManagement;
