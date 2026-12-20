import { useState, useCallback, useMemo, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { AppContext } from './useApp';
import {
  apiFetch,
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
} from '../services/api';

const getInitialCart = () => {
  try {
    const raw = localStorage.getItem('agrilens_cart');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getStoredToken());
  const [cart, setCart] = useState(() => getInitialCart());
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken('');
      setUser(null);
      showToast('Sesi login berakhir atau belum aktif. Silakan login kembali.', 'info');
    };

    window.addEventListener('agrilens:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('agrilens:unauthorized', handleUnauthorized);
  }, [showToast]);

  useEffect(() => {
    const existingToken = getStoredToken();
    if (!existingToken) return;

    let active = true;
    apiFetch('/api/me')
      .then((res) => {
        if (active && res?.user) {
          localStorage.setItem('user', JSON.stringify(res.user));
          setUser(res.user);
        }
      })
      .catch(() => {
        // 401 handled globally by agrilens:unauthorized listener
      });

    return () => {
      active = false;
    };
  }, []);

  const loginAuth = useCallback((newToken, newUser) => {
    setStoredAuth(newToken, newUser);
    setToken(newToken);
    setUser(newUser);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, []);

  const logoutAuth = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await apiFetch('/api/logout', { method: 'POST' });
      }
    } catch {
      // Ignore logout network failure
    } finally {
      clearStoredAuth();
      setToken('');
      setUser(null);
    }
  }, []);

  const saveCart = useCallback((nextCart) => {
    setCart(nextCart);
    localStorage.setItem('agrilens_cart', JSON.stringify(nextCart));
  }, []);

  const addToCart = useCallback(
    (product, qty = 1) => {
      if (user && user.role !== 'buyer') {
        showToast('Fitur keranjang dan pembelian hanya tersedia untuk akun Buyer.', 'info');
        return;
      }
      setCart((prev) => {
        const existingIdx = prev.findIndex((item) => item.product.id === product.id);
        let next;
        if (existingIdx > -1) {
          next = prev.map((item, idx) =>
            idx === existingIdx
              ? { ...item, quantity: Math.min(product.stock, item.quantity + qty) }
              : item
          );
        } else {
          next = [...prev, { product, quantity: Math.min(product.stock, qty) }];
        }
        localStorage.setItem('agrilens_cart', JSON.stringify(next));
        return next;
      });
      showToast(`${product.name} ditambahkan ke keranjang`, 'success');
    },
    [showToast, user]
  );

  const updateCartQty = useCallback(
    (productId, quantity) => {
      if (quantity <= 0) {
        saveCart(cart.filter((i) => i.product.id !== productId));
        return;
      }
      saveCart(
        cart.map((i) =>
          i.product.id === productId
            ? { ...i, quantity: Math.min(i.product.stock, quantity) }
            : i
        )
      );
    },
    [cart, saveCart]
  );

  const removeFromCart = useCallback(
    (productId) => {
      saveCart(cart.filter((i) => i.product.id !== productId));
    },
    [cart, saveCart]
  );

  const clearCart = useCallback(() => {
    saveCart([]);
  }, [saveCart]);

  const cartCount = useMemo(
    () => (user && user.role !== 'buyer' ? 0 : cart.reduce((sum, item) => sum + item.quantity, 0)),
    [cart, user]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loginAuth,
      updateUser,
      logoutAuth,
      cart,
      cartCount,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      showToast,
    }),
    [user, token, loginAuth, updateUser, logoutAuth, cart, cartCount, addToCart, updateCartQty, removeFromCart, clearCart, showToast]
  );

  return (
    <AppContext.Provider value={value}>
      {children}

      {/* Global Toast Container */}
      <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-fade-up flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white border shadow-[0_8px_24px_rgba(29,41,34,0.10)] text-[#1D2922] ${
              toast.type === 'error'
                ? 'border-rose-200'
                : toast.type === 'info'
                  ? 'border-sky-200'
                  : 'border-[#DCEBDD]'
            }`}
          >
            <span
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                toast.type === 'error'
                  ? 'bg-rose-50 text-rose-600'
                  : toast.type === 'info'
                    ? 'bg-sky-50 text-sky-600'
                    : 'bg-[#DCEBDD] text-[#246B45]'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertTriangle className="w-4 h-4" />
              ) : toast.type === 'info' ? (
                <Info className="w-4 h-4" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
            </span>
            <p className="text-sm font-medium flex-1 leading-snug text-[#1D2922]">{toast.message}</p>
            <button
              onClick={() => dismissToast(toast.id)}
              className="p-1 rounded-lg text-[#78847B] hover:text-[#1D2922] hover:bg-[#F7F9F5] transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
};

