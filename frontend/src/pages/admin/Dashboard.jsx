import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { DollarSign, ShoppingBag, Users, Calendar, Trophy, ChevronRight, LayoutDashboard, ShoppingCart, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await axios.get('http://localhost:5000/api/admin/dashboard');
        setStats(res.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching admin dashboard metrics:', err);
        setError(err.response?.data?.message || 'Failed to retrieve analytics dashboard.');
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-red-600">
        <p className="font-bold text-lg mb-2">Failed to load analytics</p>
        <p className="text-sm">{error || 'Server error.'}</p>
      </div>
    );
  }

  // --- SVG Chart Calculations ---
  const chartData = stats.monthlySales || [];
  const maxSales = Math.max(...chartData.map((d) => d.sales), 100);
  
  const chartWidth = 500;
  const chartHeight = 150;
  const paddingX = 40;
  const paddingY = 20;

  const points = chartData.map((d, index) => {
    const x = paddingX + (index * (chartWidth - paddingX * 2)) / (chartData.length - 1 || 1);
    const y = chartHeight - paddingY - (d.sales / maxSales) * (chartHeight - paddingY * 2);
    return { x, y, sales: d.sales, month: d.month };
  });

  const linePath = points.length > 0
    ? `M ${points[0].x} ${points[0].y} ` + points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${chartHeight - paddingY} L ${points[0].x} ${chartHeight - paddingY} Z`
    : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Dashboard Nav Headers */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <LayoutDashboard className="h-7 w-7 text-purple-600" />
            Admin Control Center
          </h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            System overview and sales metrics log.
          </p>
        </div>

        {/* Quick Route Buttons */}
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/products" className="btn-secondary text-xs px-4 py-2 font-bold">
            Manage Catalog
          </Link>
          <Link to="/admin/orders" className="btn-secondary text-xs px-4 py-2 font-bold">
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Analytics Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Sales/Revenue Card */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <DollarSign className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Total Revenue</span>
            <span className="text-2xl font-black text-slate-800">${stats.totalSales?.toFixed(2)}</span>
          </div>
        </div>

        {/* Orders Card */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Total Orders</span>
            <span className="text-2xl font-black text-slate-800">{stats.totalOrders}</span>
          </div>
        </div>

        {/* Customers Card */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Active Customers</span>
            <span className="text-2xl font-black text-slate-800">{stats.totalUsers}</span>
          </div>
        </div>

        {/* Average Value Card */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Calendar className="h-6 w-6" />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Avg Order Value</span>
            <span className="text-2xl font-black text-slate-800">
              ${stats.totalOrders > 0 ? (stats.totalSales / stats.totalOrders).toFixed(2) : '0.00'}
            </span>
          </div>
        </div>

      </div>

      {/* Main Charts & Listings grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Sales Line Graph - Left Column */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm flex flex-col">
          <h2 className="font-extrabold text-slate-800 text-base mb-6 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-purple-600" />
            Monthly Sales Trend
          </h2>

          {/* SVG Graph rendering */}
          <div className="flex-1 w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-center relative min-h-[180px]">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.25"/>
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.00"/>
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1={paddingX} y1={paddingY} x2={chartWidth - paddingX} y2={paddingY} stroke="#e2e8f0" strokeDasharray="3" />
              <line x1={paddingX} y1={chartHeight - paddingY} x2={chartWidth - paddingX} y2={chartHeight - paddingY} stroke="#cbd5e1" strokeWidth="1.5" />

              {/* Area path */}
              {points.length > 0 && (
                <path d={areaPath} fill="url(#purpleGradient)" />
              )}

              {/* Line path */}
              {points.length > 0 && (
                <path d={linePath} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" />
              )}

              {/* Data points */}
              {points.map((p, index) => (
                <g key={index}>
                  <circle cx={p.x} cy={p.y} r="4" className="fill-purple-600 stroke-white stroke-2 hover:r-6 cursor-pointer transition-all" />
                  {/* Tooltip sales label */}
                  <text x={p.x} y={p.y - 8} textAnchor="middle" className="text-[8px] font-black fill-slate-700 font-sans">
                    ${p.sales?.toFixed(0)}
                  </text>
                  {/* X-axis labels */}
                  <text x={p.x} y={chartHeight - 4} textAnchor="middle" className="text-[7px] font-bold fill-slate-400 font-sans uppercase">
                    {p.month}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Top selling catalog - Right Column */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
          <h2 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" />
            Top Selling Products
          </h2>

          {stats.topProducts?.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              No product sales recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {stats.topProducts?.map((product) => (
                <div key={product._id} className="flex gap-4 items-center border-b border-slate-50 pb-4 last:border-0 last:pb-0">
                  <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-xs text-slate-800 truncate">
                      {product.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-medium">{product.qtySold} items sold</p>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-xs text-slate-800 block">
                      ${product.revenue?.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default Dashboard;
