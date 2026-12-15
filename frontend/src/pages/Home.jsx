import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import { SlidersHorizontal, ArrowUpDown, Filter, ChevronLeft, ChevronRight, X, AlertCircle } from 'lucide-react';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Pagination States
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [rating, setRating] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Extract URL parameters (like search keyword or initial category)
  const queryParams = new URLSearchParams(location.search);
  const keyword = queryParams.get('keyword') || '';
  const urlCategory = queryParams.get('category') || '';

  // Synchronize URL category with state
  useEffect(() => {
    if (urlCategory) {
      setCategory(urlCategory);
    }
  }, [urlCategory]);

  // Load products when query params, state filters, page, or sort options change
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        // Build request parameters
        const params = {
          page,
          sortBy,
          pageSize: 6,
        };

        if (keyword) params.keyword = keyword;
        if (category) params.category = category;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (rating) params.rating = rating;
        if (inStock) params.inStock = 'true';

        const res = await axios.get('http://localhost:5000/api/products', { params });
        setProducts(res.data.products || []);
        setTotalPages(res.data.pages || 1);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err.response?.data?.message || 'Failed to load products. Check server status.');
        setLoading(false);
      }
    };

    fetchProducts();
  }, [keyword, category, minPrice, maxPrice, rating, inStock, sortBy, page]);

  // Reset filters helper
  const handleResetFilters = () => {
    setCategory('');
    setMinPrice('');
    setMaxPrice('');
    setRating('');
    setInStock(false);
    setSortBy('newest');
    setPage(1);
    if (keyword || urlCategory) {
      navigate('/');
    }
  };

  const handleRemoveSearch = () => {
    const params = new URLSearchParams(location.search);
    params.delete('keyword');
    navigate(params.toString() ? `/?${params.toString()}` : '/');
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const categories = ['Electronics', 'Accessories', 'Home Decor', 'Sports'];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Hero Section */}
      {!keyword && !urlCategory && (
        <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white overflow-hidden py-16 px-8 mb-8 text-center sm:text-left">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between">
            <div className="md:w-2/3 space-y-4">
              <span className="bg-purple-600/30 text-purple-300 text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-purple-500/20">
                Exclusive Deals
              </span>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                Premium Tech & <br />
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Modern Essentials
                </span>
              </h1>
              <p className="text-slate-300 text-sm max-w-lg leading-relaxed">
                Elevate your daily routine with our curated selections. Experience premium quality, seamless secure checkouts, and swift delivery on every order.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => handleResetFilters()}
                  className="btn bg-white hover:bg-slate-100 text-slate-900 text-sm shadow px-6 py-2.5 rounded-lg"
                >
                  Explore Collection
                </button>
              </div>
            </div>
            <div className="hidden md:block md:w-1/3 relative h-56">
              {/* Decorative shapes */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-44 w-44 rounded-full bg-purple-500/20 blur-3xl"></div>
              <div className="absolute top-1/3 left-1/4 h-32 w-32 rounded-lg border border-purple-500/20 rotate-12 transform scale-75 shadow-lg bg-slate-800/40 backdrop-blur-sm"></div>
              <div className="absolute bottom-1/4 right-1/4 h-28 w-28 rounded-full border border-pink-500/10 -rotate-12 transform scale-90 shadow-lg bg-slate-800/40 backdrop-blur-sm"></div>
            </div>
          </div>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 pb-16">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar Filters - Desktop */}
          <aside className="hidden lg:block w-64 flex-shrink-0 space-y-6">
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm sticky top-20">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
                <h2 className="font-semibold text-slate-800 flex items-center gap-2">
                  <Filter className="h-4.5 w-4.5 text-purple-600" />
                  Filters
                </h2>
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-semibold text-purple-600 hover:text-purple-700 transition-colors"
                >
                  Reset All
                </button>
              </div>

              {/* Categories */}
              <div className="space-y-2 mb-6">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Category
                </h3>
                <div className="space-y-1.5">
                  <button
                    onClick={() => { setCategory(''); setPage(1); }}
                    className={`block w-full text-left text-sm py-1.5 px-2.5 rounded-lg font-medium transition-colors ${
                      !category ? 'bg-purple-50 text-purple-700' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => { setCategory(cat); setPage(1); }}
                      className={`block w-full text-left text-sm py-1.5 px-2.5 rounded-lg font-medium transition-colors ${
                        category === cat ? 'bg-purple-50 text-purple-700' : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-6 space-y-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Price Range ($)
                </h3>
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Minimum Rating */}
              <div className="mb-6 space-y-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Minimum Rating
                </h3>
                <select
                  value={rating}
                  onChange={(e) => { setRating(e.target.value); setPage(1); }}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2 focus:outline-none focus:ring-1 focus:ring-purple-500"
                >
                  <option value="">Any Rating</option>
                  <option value="4.5">4.5 Stars & above</option>
                  <option value="4.0">4.0 Stars & above</option>
                  <option value="3.5">3.5 Stars & above</option>
                  <option value="3.0">3.0 Stars & above</option>
                </select>
              </div>

              {/* In stock availability */}
              <div className="flex items-center space-x-2 pt-2 border-t border-slate-100">
                <input
                  type="checkbox"
                  id="inStockOnly"
                  checked={inStock}
                  onChange={(e) => { setInStock(e.target.checked); setPage(1); }}
                  className="rounded text-purple-600 focus:ring-purple-500 h-4 w-4 border-slate-300"
                />
                <label htmlFor="inStockOnly" className="text-sm text-slate-600 font-medium cursor-pointer selection:bg-transparent">
                  In Stock Only
                </label>
              </div>
            </div>
          </aside>

          {/* Product Feed Grid */}
          <main className="flex-1">
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-200 mb-6 gap-4">
              <div>
                {keyword ? (
                  <div className="flex items-center gap-2">
                    <span className="text-slate-600 text-sm">
                      Search results for <strong className="text-slate-900 font-semibold">"{keyword}"</strong>
                    </span>
                    <button
                      onClick={handleRemoveSearch}
                      className="inline-flex items-center p-1 rounded-full hover:bg-slate-200 transition-colors text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <h2 className="text-lg font-bold text-slate-800">
                    {category || 'All Products'}
                  </h2>
                )}
              </div>

              {/* Sorting & Filter buttons */}
              <div className="flex items-center justify-between sm:justify-end gap-3">
                <button
                  onClick={() => setShowMobileFilters(true)}
                  className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Filter
                </button>
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="h-4 w-4 text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                    className="text-sm bg-white border border-slate-200 rounded-lg py-1.5 px-3 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  >
                    <option value="newest">Newest First</option>
                    <option value="priceLow">Price: Low to High</option>
                    <option value="priceHigh">Price: High to Low</option>
                    <option value="topRated">Top Rated</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl flex items-start gap-3 mb-6">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Application Error</p>
                  <p className="text-xs">{error}</p>
                </div>
              </div>
            )}

            {/* Products grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="card bg-white h-[320px] animate-pulse">
                    <div className="bg-slate-200 aspect-square w-full"></div>
                    <div className="p-4 space-y-2">
                      <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                      <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                      <div className="h-3 bg-slate-200 rounded w-full"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white border border-slate-100 rounded-2xl p-16 text-center shadow-sm">
                <SlidersHorizontal className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="font-bold text-slate-800 text-lg mb-1">No products found</h3>
                <p className="text-slate-400 text-sm max-w-sm mx-auto mb-6">
                  We couldn't find any products matching your specific query filters or keywords.
                </p>
                <button onClick={handleResetFilters} className="btn-primary">
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center space-x-2 mt-12 border-t border-slate-100 pt-6">
                    <button
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page === 1}
                      className="p-2 border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {[...Array(totalPages)].map((_, index) => (
                      <button
                        key={index}
                        onClick={() => handlePageChange(index + 1)}
                        className={`px-3.5 py-2 border text-sm font-semibold rounded-lg transition-colors ${
                          page === index + 1
                            ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {index + 1}
                      </button>
                    ))}
                    <button
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page === totalPages}
                      className="p-2 border border-slate-200 rounded-lg bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Drawer Filter - Backdrop & Modal */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 overflow-hidden flex lg:hidden bg-slate-900/40 backdrop-blur-sm">
          <div className="relative ml-auto max-w-xs w-full h-full bg-white shadow-2xl flex flex-col p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
              <h2 className="font-bold text-slate-800 text-base">Filters</h2>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Categories Mobile */}
            <div className="space-y-2 mb-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Category</h3>
              <div className="space-y-1">
                <button
                  onClick={() => { setCategory(''); setPage(1); setShowMobileFilters(false); }}
                  className={`block w-full text-left text-sm py-2 px-3 rounded-lg font-medium ${
                    !category ? 'bg-purple-50 text-purple-700' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => { setCategory(cat); setPage(1); setShowMobileFilters(false); }}
                    className={`block w-full text-left text-sm py-2 px-3 rounded-lg font-medium ${
                      category === cat ? 'bg-purple-50 text-purple-700' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Mobile */}
            <div className="mb-6 space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Price Range ($)</h3>
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2"
                />
                <input
                  type="number"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2"
                />
              </div>
            </div>

            {/* Rating Mobile */}
            <div className="mb-6 space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Minimum Rating</h3>
              <select
                value={rating}
                onChange={(e) => { setRating(e.target.value); setPage(1); }}
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2"
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5 Stars & above</option>
                <option value="4.0">4.0 Stars & above</option>
                <option value="3.5">3.5 Stars & above</option>
                <option value="3.0">3.0 Stars & above</option>
              </select>
            </div>

            {/* Availability Mobile */}
            <div className="flex items-center space-x-2 pt-2 border-t border-slate-100 mb-6">
              <input
                type="checkbox"
                id="inStockOnlyMobile"
                checked={inStock}
                onChange={(e) => { setInStock(e.target.checked); setPage(1); }}
                className="rounded text-purple-600 focus:ring-purple-500 h-4 w-4 border-slate-300"
              />
              <label htmlFor="inStockOnlyMobile" className="text-sm text-slate-600 font-medium cursor-pointer">
                In Stock Only
              </label>
            </div>

            <button
              onClick={() => setShowMobileFilters(false)}
              className="btn-primary w-full py-2.5 mt-auto rounded-lg text-sm"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
