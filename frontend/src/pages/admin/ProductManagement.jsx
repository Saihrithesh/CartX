import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Search, X, Loader2, Image, Sparkles } from 'lucide-react';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search state
  const [keyword, setKeyword] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [imageLink, setImageLink] = useState('');
  const [description, setDescription] = useState('');

  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/products', {
        params: { keyword, pageSize: 50 },
      });
      setProducts(res.data.products || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching admin products list:', err);
      setError('Failed to load catalog products.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [keyword]);

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Electronics');
    setPrice('');
    setStock('');
    setImageLink('');
    setDescription('');
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product._id);
    setTitle(product.title);
    setCategory(product.category);
    setPrice(product.price);
    setStock(product.stock);
    setImageLink(product.images?.[0] || '');
    setDescription(product.description);
    setIsModalOpen(true);
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await axios.delete(`http://localhost:5000/api/products/${id}`);
        fetchProducts();
      } catch (err) {
        alert(err.response?.data?.message || 'Delete failed.');
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!title || !price || !category || !stock || !description) {
      alert('Please fill in all required inputs.');
      return;
    }

    const payload = {
      title,
      category,
      price: Number(price),
      stock: Number(stock),
      images: imageLink ? [imageLink] : undefined,
      description,
    };

    try {
      setSaving(true);
      if (editingId) {
        await axios.put(`http://localhost:5000/api/products/${editingId}`, payload);
      } else {
        await axios.post('http://localhost:5000/api/products', payload);
      }
      setSaving(false);
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save product.');
      setSaving(false);
    }
  };

  const categories = ['Electronics', 'Accessories', 'Home Decor', 'Sports'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-200 pb-4 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Manage Catalog</h1>
          <p className="text-xs text-slate-400 font-semibold mt-1">
            Add, update details, adjust stock inventory numbers, or delete items.
          </p>
        </div>
        <button onClick={openAddModal} className="btn-primary text-sm font-semibold self-start sm:self-auto py-2.5 px-5">
          <Plus className="h-4 w-4 mr-2" />
          Add New Product
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="flex bg-white border border-slate-100 rounded-xl p-4 shadow-sm items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search items by name..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2 focus:bg-white focus:outline-none focus:ring-1 focus:ring-purple-500"
          />
          <Search className="absolute left-3.5 top-2.5 h-4.5 w-4.5 text-slate-400" />
        </div>
      </div>

      {/* Products Table */}
      {loading && products.length === 0 ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-purple-600"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white text-center border border-slate-100 rounded-2xl p-16 shadow-sm">
          <Sparkles className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-800 text-lg mb-1">Catalog empty</h3>
          <p className="text-slate-400 text-xs max-w-xs mx-auto">
            No products found matching your search. Create one using the add button!
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="p-4 sm:px-6">Preview</th>
                  <th className="p-4 sm:px-6">Title</th>
                  <th className="p-4 sm:px-6">Category</th>
                  <th className="p-4 sm:px-6">Price</th>
                  <th className="p-4 sm:px-6">Stock</th>
                  <th className="p-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Preview Image */}
                    <td className="p-4 sm:px-6">
                      <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-50 border border-slate-100">
                        <img
                          src={product.images?.[0]}
                          alt={product.title}
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                    </td>

                    {/* Title */}
                    <td className="p-4 sm:px-6 text-slate-900 font-bold max-w-[200px] truncate">
                      {product.title}
                    </td>

                    {/* Category */}
                    <td className="p-4 sm:px-6">{product.category}</td>

                    {/* Price */}
                    <td className="p-4 sm:px-6 font-extrabold text-slate-900">
                      ${product.price?.toFixed(2)}
                    </td>

                    {/* Stock status indicator */}
                    <td className="p-4 sm:px-6">
                      <span className={`inline-flex px-2 py-0.5 rounded text-xs font-semibold ${
                        product.stock === 0
                          ? 'bg-red-50 text-red-700'
                          : product.stock <= 5
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {product.stock} left
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-4 sm:px-6 text-right space-x-3">
                      <button
                        onClick={() => openEditModal(product)}
                        className="text-purple-600 hover:text-purple-700 font-semibold p-1 hover:bg-purple-50 rounded"
                        title="Edit Details"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(product._id, product.title)}
                        className="text-slate-400 hover:text-red-600 p-1 hover:bg-red-50 rounded"
                        title="Delete Product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Dialog overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="relative bg-white max-w-lg w-full rounded-2xl shadow-xl overflow-hidden p-6 sm:p-8 space-y-6">
            
            {/* Modal Title */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h2 className="font-extrabold text-slate-800 text-lg">
                {editingId ? 'Edit Product Details' : 'Add New Inventory Product'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="space-y-4">
              
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Product Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sony Wireless Earbuds"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>

              {/* Grid: Category, Price, Stock */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Price ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="99.99"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Stock count *
                  </label>
                  <input
                    type="number"
                    placeholder="25"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    required
                    className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Image URL Link */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Image className="h-3.5 w-3.5 text-slate-400" />
                  Image URL Link (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={imageLink}
                  onChange={(e) => setImageLink(e.target.value)}
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Detailed Description *
                </label>
                <textarea
                  placeholder="Tell customers about features, sizing, quality..."
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg p-2.5 focus:outline-none"
                />
              </div>

              {/* Submit / Actions */}
              <div className="pt-4 flex gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary flex-1 py-2.5 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary flex-1 py-2.5 text-xs font-semibold"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                  ) : null}
                  {saving ? 'Saving catalog...' : 'Save Product'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProductManagement;
