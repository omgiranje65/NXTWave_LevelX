import React, { useState } from 'react';
import { formatINR } from '../data/products';
import { optimizeCart } from '../services/aiAssistant';
import { useStore } from '../context/StoreContext';

function getEstimatedDelivery() {
  const date = new Date();
  date.setDate(date.getDate() + 4);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export default function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cartTab,
    setCartTab,
    cartItems,
    cartCount,
    wishlistProducts,
    updateCartQty,
    removeFromCart,
    moveToWishlist,
    toggleWishlist,
    addToCart,
    swapCartItem,
    clearCart,
  } = useStore();

  const [step, setStep] = useState('bag'); // 'bag' | 'checkout' | 'done'
  const [optimization, setOptimization] = useState(null);
  const [address, setAddress] = useState({ name: '', phone: '', city: '', pincode: '' });
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [orderInfo, setOrderInfo] = useState(null);

  if (!cartOpen) return null;

  const totalMrp = cartItems.reduce((sum, item) => sum + item.mrp * item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalDiscount = totalMrp - subtotal;
  const deliveryCharges = subtotal === 0 || subtotal >= 499 ? 0 : 40;
  const smartSavings = optimization ? optimization.potentialSavings : 0;
  const finalAmount = subtotal + deliveryCharges;

  const handleClose = () => {
    setStep('bag');
    setOrderInfo(null);
    setOptimization(null);
    setCartOpen(false);
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    const orderId = `MSB${Math.floor(10000000 + Math.random() * 90000000)}`;
    setOrderInfo({
      orderId,
      deliveryDate: getEstimatedDelivery(),
      paid: finalAmount,
      itemCount: cartCount,
      paymentMethod,
      city: address.city || 'India',
    });
    clearCart();
    setOptimization(null);
    setStep('done');
  };

  return (
    <div className="drawer-backdrop" onClick={handleClose} role="dialog" aria-modal="true">
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3>
            {step === 'done'
              ? 'Order Confirmed'
              : step === 'checkout'
              ? 'Checkout'
              : 'My ShoppingBag'}
          </h3>
          <button type="button" className="drawer-close" onClick={handleClose}>
            ✕
          </button>
        </div>

        {step === 'bag' && (
          <div className="drawer-tabs">
            <button
              type="button"
              className={`drawer-tab ${cartTab === 'cart' ? 'active' : ''}`}
              onClick={() => setCartTab('cart')}
            >
              🛒 Cart ({cartCount})
            </button>
            <button
              type="button"
              className={`drawer-tab ${cartTab === 'wishlist' ? 'active' : ''}`}
              onClick={() => setCartTab('wishlist')}
            >
              ♥ Wishlist ({wishlistProducts.length})
            </button>
          </div>
        )}

        <div className="drawer-body">
          {step === 'done' && orderInfo ? (
            <div className="order-confirm-card">
              <div className="order-check">✓</div>
              <h3>Order Placed Successfully!</h3>
              <p style={{ fontSize: 13.5, color: '#6b7280', marginTop: 4 }}>
                Thank you for shopping with My ShoppingBag.
              </p>
              <div className="order-meta">
                <div><strong>Order ID:</strong> {orderInfo.orderId}</div>
                <div><strong>Items Ordered:</strong> {orderInfo.itemCount}</div>
                <div><strong>Payment:</strong> {orderInfo.paymentMethod}</div>
                <div><strong>Amount Payable:</strong> {formatINR(orderInfo.paid)}</div>
                <div><strong>Delivery To:</strong> {orderInfo.city}</div>
                <div><strong>Estimated Delivery:</strong> {orderInfo.deliveryDate}</div>
              </div>
              <button type="button" className="checkout-btn" onClick={handleClose}>
                Continue Shopping
              </button>
            </div>
          ) : step === 'checkout' ? (
            <form className="checkout-form" onSubmit={handlePlaceOrder}>
              <div className="price-details-card">
                <h4>Delivery Address</h4>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={address.name}
                  onChange={(e) => setAddress({ ...address, name: e.target.value })}
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                />
                <div className="checkout-row">
                  <input
                    type="text"
                    required
                    placeholder="City"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Pincode"
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                  />
                </div>
              </div>

              <div className="price-details-card">
                <h4>Payment Method</h4>
                {['UPI', 'Credit / Debit Card', 'Cash on Delivery (COD)'].map((m) => (
                  <label key={m} className="filter-option">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === m}
                      onChange={() => setPaymentMethod(m)}
                    />
                    <span>{m}</span>
                  </label>
                ))}
              </div>

              <div className="price-details-card">
                <div className="price-line total" style={{ borderTop: 'none', paddingTop: 0 }}>
                  <span>Total Payable</span>
                  <span>{formatINR(finalAmount)}</span>
                </div>
              </div>

              <div className="checkout-actions">
                <button type="button" className="btn-outline" onClick={() => setStep('bag')}>
                  ← Back
                </button>
                <button type="submit" className="checkout-btn">
                  CONFIRM ORDER
                </button>
              </div>
            </form>
          ) : cartTab === 'wishlist' ? (
            wishlistProducts.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: 42 }}>♡</div>
                <h4>Your wishlist is empty</h4>
                <p>Tap the heart icon on any product to save it for later.</p>
              </div>
            ) : (
              wishlistProducts.map((item) => (
                <div key={item.id} className="cart-item-card">
                  <img src={item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <div className="cart-item-title">{item.name}</div>
                    <div className="price-row" style={{ marginBottom: 6 }}>
                      <span className="price-current">{formatINR(item.price)}</span>
                      <span className="price-off">{item.discount}% off</span>
                    </div>
                    <div className="cart-item-controls">
                      <button
                        type="button"
                        className="ai-mini-add"
                        onClick={() => {
                          addToCart(item);
                          toggleWishlist(item);
                        }}
                      >
                        Move to Cart
                      </button>
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => toggleWishlist(item)}
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )
          ) : cartItems.length === 0 ? (
            <div className="empty-state">
              <div style={{ fontSize: 44 }}>🛒</div>
              <h4>Your bag is empty!</h4>
              <p>Add items or ask the AI Copilot to build a smart starter kit.</p>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="btn-optimize-ai"
                onClick={() => setOptimization(optimizeCart(cartItems))}
              >
                ✨ Optimize My Cart with AI
              </button>

              {optimization && (
                <div className="optimizer-card">
                  <div className="optimizer-head">
                    <span>AI Cart Value Score</span>
                    <strong>{optimization.valueScore}/100</strong>
                  </div>
                  <p className="optimizer-tip">{optimization.tip}</p>
                  {optimization.swaps.map((s) => (
                    <div key={s.original.id} className="swap-row">
                      <div className="swap-info">
                        <strong>{s.alternative.brand}</strong> instead of {s.original.brand}
                        <span>{s.reason}</span>
                      </div>
                      <button
                        type="button"
                        className="swap-btn"
                        onClick={() => {
                          swapCartItem(s.original.id, s.alternative);
                          setOptimization(null);
                        }}
                      >
                        Swap &amp; Save {formatINR(s.savings)}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {cartItems.map((item) => (
                <div key={item.id} className="cart-item-card">
                  <img src={item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <div className="cart-item-title">{item.name}</div>
                    <div className="price-row" style={{ marginBottom: 4 }}>
                      <span className="price-current">{formatINR(item.price)}</span>
                      <span className="price-mrp">{formatINR(item.mrp)}</span>
                      <span className="price-off">{item.discount}% off</span>
                    </div>
                    <div className="cart-item-controls">
                      <div className="qty-box">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQty(item.id, item.qty - 1)}
                        >
                          −
                        </button>
                        <strong>{item.qty}</strong>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQty(item.id, item.qty + 1)}
                        >
                          +
                        </button>
                      </div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button
                          type="button"
                          className="save-later-btn"
                          onClick={() => moveToWishlist(item)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => removeFromCart(item.id)}
                        >
                          REMOVE
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="price-details-card">
                <h4>Price Details</h4>
                <div className="price-line">
                  <span>Total MRP ({cartCount} items)</span>
                  <span>{formatINR(totalMrp)}</span>
                </div>
                <div className="price-line discount">
                  <span>Product Discount</span>
                  <span>− {formatINR(totalDiscount)}</span>
                </div>
                {smartSavings > 0 && (
                  <div className="price-line discount">
                    <span>AI Smart Swap Available</span>
                    <span>Up to − {formatINR(smartSavings)}</span>
                  </div>
                )}
                <div className="price-line">
                  <span>Delivery Charges</span>
                  <span style={{ color: deliveryCharges === 0 ? '#388e3c' : undefined }}>
                    {deliveryCharges === 0 ? 'FREE' : formatINR(deliveryCharges)}
                  </span>
                </div>
                <div className="price-line total">
                  <span>Final Payable Amount</span>
                  <span>{formatINR(finalAmount)}</span>
                </div>
                <div className="savings-banner">
                  You save {formatINR(totalDiscount)} on this order
                  {subtotal < 499 && (
                    <span style={{ color: '#6b7280', fontWeight: 500 }}>
                      {' '}
                      • Add {formatINR(499 - subtotal)} more for FREE delivery
                    </span>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {step === 'bag' && cartTab === 'cart' && cartItems.length > 0 && (
          <div className="drawer-footer">
            <button type="button" className="checkout-btn" onClick={() => setStep('checkout')}>
              PROCEED TO CHECKOUT • {formatINR(finalAmount)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
