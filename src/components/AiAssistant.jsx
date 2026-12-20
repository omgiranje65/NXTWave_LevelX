import React, { useState, useRef, useEffect } from 'react';
import { askShoppingAssistant, QUICK_PROMPTS } from '../services/aiAssistant';
import { formatINR } from '../data/products';
import { useStore } from '../context/StoreContext';

export default function AiAssistant() {
  const {
    cartItems,
    addToCart,
    openProductDetail,
    openCompareWithProduct,
    aiOpen,
    setAiOpen,
    aiFocusProduct,
    aiPendingPrompt,
    setAiPendingPrompt,
    chatMessages,
    setChatMessages,
  } = useStore();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    if (aiOpen) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, aiOpen, loading]);

  const handleSend = async (promptText) => {
    const query = (promptText ?? input).trim();
    if (!query || loading) return;

    setChatMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: query, products: [] },
    ]);
    setInput('');
    setLoading(true);

    try {
      const response = await askShoppingAssistant(query, cartItems, aiFocusProduct);
      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: response.text,
          products: response.products || [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (aiOpen && aiPendingPrompt) {
      const q = aiPendingPrompt;
      setAiPendingPrompt('');
      handleSend(q);
    }
  }, [aiOpen, aiPendingPrompt]);

  return (
    <>
      {aiOpen && (
        <aside className="ai-panel" aria-label="AI Shopping Copilot">
          <div className="ai-header">
            <div>
              <div className="ai-header-title">✨ My ShoppingBag Copilot</div>
              <div className="ai-header-sub">Smart Finder • Optimizer • Comparison</div>
            </div>
            <button
              type="button"
              className="drawer-close"
              onClick={() => setAiOpen(false)}
              aria-label="Close AI Copilot"
            >
              ✕
            </button>
          </div>

          <div className="ai-messages">
            {chatMessages.map((msg) => (
              <div key={msg.id} className={`ai-msg ${msg.role}`}>
                <div className="ai-bubble">{msg.text}</div>

                {msg.products && msg.products.length > 0 && (
                  <div className="ai-mini-list">
                    {msg.products.map((product) => (
                      <div key={product.id} className="ai-mini-card">
                        <img
                          src={product.image}
                          alt={product.name}
                          onClick={() => openProductDetail(product)}
                        />
                        <div className="ai-mini-info">
                          <div
                            className="ai-mini-name"
                            onClick={() => openProductDetail(product)}
                            title={product.name}
                          >
                            {product.name}
                          </div>
                          <div className="ai-mini-meta">
                            <span className="ai-mini-price">{formatINR(product.price)}</span>
                            <span style={{ color: '#388e3c', fontWeight: 700 }}>
                              {product.rating.toFixed(1)} ★
                            </span>
                          </div>
                        </div>
                        <div className="ai-mini-actions">
                          <button
                            type="button"
                            className="ai-mini-add"
                            onClick={() => addToCart(product)}
                          >
                            + Cart
                          </button>
                          <button
                            type="button"
                            className="ai-mini-cmp"
                            onClick={() => openCompareWithProduct(product)}
                          >
                            Compare
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="ai-msg assistant">
                <div className="ai-bubble" style={{ color: '#6b7280' }}>
                  Thinking &amp; scoring best picks…
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="ai-chips">
            {QUICK_PROMPTS.map((chip) => (
              <button key={chip} type="button" className="ai-chip" onClick={() => handleSend(chip)}>
                {chip}
              </button>
            ))}
          </div>

          <form
            className="ai-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              placeholder="Ask AI anything about products..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="ai-send-btn" disabled={loading}>
              Send
            </button>
          </form>
        </aside>
      )}

      <button
        type="button"
        className="ai-fab"
        onClick={() => setAiOpen((prev) => !prev)}
        aria-label="Toggle AI Shopping Copilot"
      >
        <span>{aiOpen ? '✕' : '✨'}</span>
        <span>{aiOpen ? 'Close AI' : 'Ask AI'}</span>
      </button>
    </>
  );
}
