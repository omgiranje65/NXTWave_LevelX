import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { PRODUCTS } from '../data/products';

const StoreContext = createContext(null);

const CART_KEY = 'msb_cart_v1';
const WISHLIST_KEY = 'msb_wishlist_v1';
const CHAT_KEY = 'msb_ai_chat_v1';

const DEFAULT_MESSAGES = [
  {
    id: 'welcome',
    role: 'assistant',
    text: 'Hi! I’m your **My ShoppingBag AI Copilot**. Ask me to find phones under a budget, build a college starter kit, compare earbuds, or optimize your cart!',
    products: [],
  },
];

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => readStorage(CART_KEY, []));
  const [wishlistIds, setWishlistIds] = useState(() => readStorage(WISHLIST_KEY, []));
  const [compareIds, setCompareIds] = useState([]);
  const [recentIds, setRecentIds] = useState([]);
  const [chatMessages, setChatMessages] = useState(() =>
    readStorage(CHAT_KEY, DEFAULT_MESSAGES)
  );

  const [activeProduct, setActiveProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartTab, setCartTab] = useState('cart'); // 'cart' | 'wishlist'
  const [compareOpen, setCompareOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiFocusProduct, setAiFocusProduct] = useState(null);
  const [aiPendingPrompt, setAiPendingPrompt] = useState('');
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(chatMessages.slice(-30)));
    } catch {}
  }, [chatMessages]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2300);
  };

  const addToCart = (product) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
    showToast(`Added ${product.brand} to bag`);
  };

  const swapCartItem = (originalId, alternative) => {
    setCartItems((prev) => {
      const target = prev.find((i) => i.id === originalId);
      const qty = target ? target.qty : 1;
      const filtered = prev.filter((i) => i.id !== originalId);
      const existingAlt = filtered.find((i) => i.id === alternative.id);
      if (existingAlt) {
        return filtered.map((i) =>
          i.id === alternative.id ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...filtered, { ...alternative, qty }];
    });
    showToast(`Swapped to ${alternative.brand} & saved!`);
  };

  const updateCartQty = (id, qty) => {
    if (qty <= 0) setCartItems((prev) => prev.filter((i) => i.id !== id));
    else setCartItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty } : i)));
  };

  const removeFromCart = (id) => setCartItems((prev) => prev.filter((i) => i.id !== id));
  const clearCart = () => setCartItems([]);

  const toggleWishlist = (product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      showToast(exists ? 'Removed from Wishlist' : `Saved ${product.brand} to Wishlist`);
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  };

  const moveToWishlist = (product) => {
    if (!wishlistIds.includes(product.id)) {
      setWishlistIds((prev) => [...prev, product.id]);
    }
    removeFromCart(product.id);
    showToast(`Moved ${product.brand} to Wishlist`);
  };

  const toggleCompare = (product) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) {
        return prev.filter((id) => id !== product.id);
      }
      if (prev.length >= 3) {
        showToast('You can compare up to 3 products');
        return prev;
      }
      showToast(`Added ${product.brand} to Compare`);
      return [...prev, product.id];
    });
  };

  const openProductDetail = (product) => {
    setActiveProduct(product);
    setRecentIds((prev) => [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 6));
  };

  const askAiAboutProduct = (product) => {
    setAiFocusProduct(product);
    setAiPendingPrompt(`Should I buy ${product.name}? Tell me the pros & cons.`);
    setActiveProduct(null);
    setAiOpen(true);
  };

  const openCompareWithProduct = (product) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) return prev;
      if (prev.length >= 3) return [prev[1], prev[2], product.id];
      return [...prev, product.id];
    });
    setCompareOpen(true);
  };

  const wishlistProducts = useMemo(
    () => wishlistIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean),
    [wishlistIds]
  );

  const compareProducts = useMemo(
    () => compareIds.map((id) => PRODUCTS.find((p) => p.id === id)).filter(Boolean),
    [compareIds]
  );

  const aiPicks = useMemo(() => {
    const activeCats = new Set([
      ...cartItems.map((i) => i.category),
      ...recentIds.map((id) => PRODUCTS.find((p) => p.id === id)?.category).filter(Boolean),
    ]);
    if (activeCats.size === 0) {
      return [...PRODUCTS].sort((a, b) => b.rating * b.discount - a.rating * a.discount).slice(0, 6);
    }
    return PRODUCTS.filter((p) => activeCats.has(p.category) || p.discount >= 40)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 6);
  }, [cartItems, recentIds]);

  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        cartItems,
        cartCount,
        addToCart,
        swapCartItem,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlistIds,
        wishlistProducts,
        toggleWishlist,
        moveToWishlist,
        compareIds,
        compareProducts,
        toggleCompare,
        compareOpen,
        setCompareOpen,
        openCompareWithProduct,
        activeProduct,
        openProductDetail,
        closeProductDetail: () => setActiveProduct(null),
        cartOpen,
        setCartOpen,
        cartTab,
        setCartTab,
        aiOpen,
        setAiOpen,
        aiFocusProduct,
        aiPendingPrompt,
        setAiPendingPrompt,
        askAiAboutProduct,
        chatMessages,
        setChatMessages,
        aiPicks,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);
