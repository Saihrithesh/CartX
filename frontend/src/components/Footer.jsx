import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-4">
            <span className="text-xl font-extrabold text-white tracking-wider">
              CartX
            </span>
            <p className="text-sm">
              Discover the ultimate shopping experience with our curated premium tech, decor, and fashion goods.
            </p>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 tracking-wider uppercase mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Shop All Products</Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white transition-colors">My Cart</Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-white transition-colors">My Orders</Link>
              </li>
            </ul>
          </div>

          {/* Categories Column */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 tracking-wider uppercase mb-4">
              Categories
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/?category=Electronics" className="hover:text-white transition-colors">Electronics</Link>
              </li>
              <li>
                <Link to="/?category=Accessories" className="hover:text-white transition-colors">Accessories</Link>
              </li>
              <li>
                <Link to="/?category=Home%20Decor" className="hover:text-white transition-colors">Home Decor</Link>
              </li>
              <li>
                <Link to="/?category=Sports" className="hover:text-white transition-colors">Sports</Link>
              </li>
            </ul>
          </div>

          {/* Support Column */}
          <div>
            <h3 className="text-sm font-semibold text-slate-200 tracking-wider uppercase mb-4">
              Support
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="text-sm">Email: support@cartx.com</li>
              <li className="text-sm">Phone: +1 (555) 019-2834</li>
              <li className="text-sm">Address: 100 Innovation Way, Tech District</li>
            </ul>
          </div>
        </div>

        <hr className="border-slate-800 my-8" />

        <div className="flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CartX Inc. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <a href="#" className="hover:text-slate-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
