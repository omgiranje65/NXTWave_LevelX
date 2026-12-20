import React, { useState, useRef, useEffect } from 'react';
import { formatINR, SEARCH_HINTS } from '../data/products';
import { useStore } from '../context/StoreContext';

export default function Navbar({
  products,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onGoHome,
}) {
  const {
    cartCount,
    wishlistIds,
    compareIds,
    setCompareOpen,
    setCartOpen,
    setCartTab,
    openProductDetail,
  } = useStore();

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const searchRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = searchQuery.trim()
    ? products
        .filter((p) => {
          const q = searchQuery.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.tags.some((t) => t.includes(q))
          );
        })
        .slice(0, 6)
    : [];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button className="brand-btn" onClick={onGoHome} aria-label="My ShoppingBag Home">
          <span className="brand-logo">🛍️ My ShoppingBag</span>
          <span className="brand-tagline">
            Smart Shopping, <span className="brand-plus">Powered by AI ✦</span>
          </span>
        </button>

        <div className="search-wrap" ref={searchRef}>
          <form
            className="search-form"
            onSubmit={(e) => {
              e.preventDefault();
              setShowSuggestions(false);
              onSearchSubmit(searchQuery);
            }}
          >
            <input
              type="text"
              className="search-input"
              placeholder='Try: "best laptop under ₹50,000 for coding"'
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setShowSuggestions(true);
              }}
            />
            <button type="submit" className="search-submit" aria-label="Search">
              🔍
            </button>
          </form>

          {showSuggestions && (
            <div className="search-dropdown">
              {!searchQuery.trim() ? (
                <div className="search-hints-box">
                  <div className="search-hints-title">✨ Try AI Natural-Language Search</div>
                  {SEARCH_HINTS.map((hint) => (
                    <button
                      key={hint}
                      type="button"
                      className="search-hint-btn"
                      onClick={() => {
                        onSearchChange(hint);
                        setShowSuggestions(false);
                        onSearchSubmit(hint);
                      }}
                    >
                      🔎 {hint}
                    </button>
                  ))}
                </div>
              ) : suggestions.length > 0 ? (
                suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="search-suggestion"
                    onClick={() => {
                      setShowSuggestions(false);
                      openProductDetail(item);
                    }}
                  >
                    <img src={item.image} alt={item.name} />
                    <div className="search-sug-info">
                      <div className="search-sug-title">{item.name}</div>
                      <div className="search-sug-meta">
                        {item.brand} • {item.category} • {item.rating}★
                      </div>
                    </div>
                    <span className="search-sug-price">{formatINR(item.price)}</span>
                  </button>
                ))
              ) : (
                <div className="search-empty-hint">
                  Press Enter to run AI intent search for “{searchQuery}”
                </div>
              )}
            </div>
          )}
        </div>

        <div className="nav-actions">
          {compareIds.length > 0 && (
            <button
              type="button"
              className="nav-icon-btn"
              onClick={() => setCompareOpen(true)}
              aria-label="Compare products"
            >
              <span className="cart-icon-wrap">
                ⚖️
                <span className="cart-badge">{compareIds.length}</span>
              </span>
              <span className="hide-sm">Compare</span>
            </button>
          )}

          <button
            type="button"
            className="nav-icon-btn"
            onClick={() => {
              setCartTab('wishlist');
              setCartOpen(true);
            }}
            aria-label="Open wishlist"
          >
            <span className="cart-icon-wrap">
              ♡
              {wishlistIds.length > 0 && (
                <span className="cart-badge">{wishlistIds.length}</span>
              )}
            </span>
            <span className="hide-sm">Wishlist</span>
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            onClick={() => {
              setCartTab('cart');
              setCartOpen(true);
            }}
            aria-label="Open cart"
          >
            <span className="cart-icon-wrap">
              🛒
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </span>
            <span className="hide-sm">Cart</span>
          </button>

          <div className="user-menu-wrap" ref={userRef}>
            <button
              type="button"
              className="login-btn"
              onClick={() => setUserMenuOpen((prev) => !prev)}
            >
              {loggedInUser ? `Hi, ${loggedInUser}` : 'Login'}
            </button>

            {userMenuOpen && (
              <div className="user-dropdown">
                <div className="user-dropdown-header">
                  {loggedInUser ? `Signed in as ${loggedInUser}` : 'New to My ShoppingBag?'}
                </div>
                {!loggedInUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      setLoggedInUser('Aarav');
                      setUserMenuOpen(false);
                    }}
                  >
                    👤 Sign in as Demo User
                  </button>
                ) : (
                  <>
                    <button type="button" onClick={() => setUserMenuOpen(false)}>
                      📦 My Orders
                    </button>
                    <button type="button" onClick={() => setUserMenuOpen(false)}>
                      ✨ AI Smart Preferences
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoggedInUser(null);
                        setUserMenuOpen(false);
                      }}
                    >
                      🚪 Logout
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
