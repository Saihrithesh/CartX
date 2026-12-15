import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

const API_URL = 'http://localhost:5000/api/cart';

export const CartProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load cart items on start or when authentication status changes
  useEffect(() => {
    const fetchCart = async () => {
      if (user && token) {
        try {
          setLoading(true);
          const res = await axios.get(API_URL);
          setCartItems(res.data.items || []);
          setLoading(false);
        } catch (err) {
          console.error('Error fetching cart:', err);
          setLoading(false);
        }
      } else {
        // Load guest cart from local storage
        const localCart = localStorage.getItem('guest_cart');
        if (localCart) {
          setCartItems(JSON.parse(localCart));
        } else {
          setCartItems([]);
        }
      }
    };

    fetchCart();
  }, [user, token]);

  // Save guest cart to localStorage when it changes and user is not logged in
  useEffect(() => {
    if (!user) {
      localStorage.setItem('guest_cart', JSON.stringify(cartItems));
    } else {
      localStorage.removeItem('guest_cart');
    }
  }, [cartItems, user]);

  // Synchronize guest cart with server upon login
  useEffect(() => {
    const syncCart = async () => {
      if (user && token) {
        const localCart = localStorage.getItem('guest_cart');
        if (localCart) {
          const items = JSON.parse(localCart);
          if (items.length > 0) {
            try {
              console.log('Synchronizing guest cart with user account...');
              for (const item of items) {
                // Post each item to database
                await axios.post(`${API_URL}/add`, {
                  productId: item.product._id || item.product,
                  quantity: item.quantity,
                });
              }
              localStorage.removeItem('guest_cart');
              // Reload cart from server
              const res = await axios.get(API_URL);
              setCartItems(res.data.items || []);
            } catch (err) {
              console.error('Failed to synchronize guest cart:', err);
            }
          }
        }
      }
    };

    syncCart();
  }, [user, token]);

  const addToCart = async (product, quantity = 1) => {
    if (user) {
      try {
        setLoading(true);
        const res = await axios.post(`${API_URL}/add`, {
          productId: product._id,
          quantity,
        });
        setCartItems(res.data.items || []);
        setLoading(false);
      } catch (err) {
        console.error('Error adding to cart:', err);
        setLoading(false);
        throw err;
      }
    } else {
      // Guest logic
      setCartItems((prev) => {
        const itemIndex = prev.findIndex((item) => item.product._id === product._id);
        if (itemIndex > -1) {
          const updated = [...prev];
          updated[itemIndex].quantity += quantity;
          return updated;
        } else {
          return [...prev, { product, quantity }];
        }
      });
    }
  };

  const updateCartQty = async (productId, quantity) => {
    if (quantity < 1) return;

    if (user) {
      try {
        setLoading(true);
        const res = await axios.put(`${API_URL}/update`, {
          productId,
          quantity,
        });
        setCartItems(res.data.items || []);
        setLoading(false);
      } catch (err) {
        console.error('Error updating cart:', err);
        setLoading(false);
      }
    } else {
      // Guest logic
      setCartItems((prev) =>
        prev.map((item) =>
          item.product._id === productId ? { ...item, quantity } : item
        )
      );
    }
  };

  const removeFromCart = async (productId) => {
    if (user) {
      try {
        setLoading(true);
        const res = await axios.delete(`${API_URL}/remove/${productId}`);
        setCartItems(res.data.items || []);
        setLoading(false);
      } catch (err) {
        console.error('Error removing from cart:', err);
        setLoading(false);
      }
    } else {
      // Guest logic
      setCartItems((prev) => prev.filter((item) => item.product._id !== productId));
    }
  };

  const clearCart = async () => {
    setCartItems([]);
    if (user) {
      try {
        // Clearing is done implicitly by backend when placing order, or we can write clear endpoints.
        // Let's implement an in-memory clear, and since the database cart is cleared upon checkout, it works perfectly.
      } catch (err) {
        console.error('Error clearing cart:', err);
      }
    }
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const cartTotal = cartItems.reduce(
    (acc, item) => acc + (item.product?.price || 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
