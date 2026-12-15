import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Loader2, ArrowRight } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all credentials');
      return;
    }

    try {
      setSubmitting(true);
      const data = await login(email, password);
      setSubmitting(false);
      
      // Redirect based on role
      if (data.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Incorrect email or password.');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-extrabold text-slate-800">Welcome Back</h1>
          <p className="text-slate-400 text-xs font-semibold">
            Sign in to check out and track your orders.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 p-3 rounded-lg text-xs font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                placeholder="john@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white"
              />
              <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full text-sm bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white"
              />
              <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-primary py-3 rounded-lg text-sm font-bold mt-2"
          >
            {submitting ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin mr-2" />
            ) : null}
            {submitting ? 'Authenticating...' : 'Sign In'}
            {!submitting && <ArrowRight className="h-4.5 w-4.5 ml-2" />}
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-slate-400">
          <span>Don't have an account? </span>
          <Link to="/register" className="text-purple-600 font-bold hover:underline">
            Register now
          </Link>
        </div>

        {/* Mock accounts helper */}
        <div className="bg-purple-50/50 rounded-xl p-3 border border-purple-100 text-[10px] space-y-1.5 text-slate-500 leading-relaxed">
          <p className="font-bold text-purple-700 uppercase tracking-wider">Demo User Credentials:</p>
          <p><strong>Customer:</strong> john@gmail.com / password123</p>
          <p><strong>Administrator:</strong> admin@cartx.com / admin123</p>
        </div>

      </div>
    </div>
  );
};

export default Login;
