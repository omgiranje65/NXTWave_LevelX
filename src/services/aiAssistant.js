import { PRODUCTS, formatINR } from '../data/products';

/**
 * My ShoppingBag — Modular AI Assistant Service
 * -------------------------------------------------
 * Works 100% out-of-the-box using local NLP/intent/attribute scoring.
 * Plug in a Gemini API key via `VITE_GEMINI_API_KEY` (or `REACT_APP_GEMINI_API_KEY`)
 * for live LLM responses.
 */

const GEMINI_API_KEY =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.REACT_APP_GEMINI_API_KEY)) ||
  '';

export const QUICK_PROMPTS = [
  'Best phone under ₹20,000',
  'Build a college starter kit under ₹5,000',
  'Analyze my cart & save money',
  'Compare top 2 earbuds',
];

function parsePriceBounds(query) {
  const q = query.toLowerCase().replace(/,/g, '');

  // Range: "between 500 and 1500" or "500 to 1500"
  const rangeMatch = q.match(
    /(?:between|from)?\s*(?:₹|rs\.?|inr)?\s*(\d+)\s*(k)?\s*(?:and|to|-)\s*(?:₹|rs\.?|inr)?\s*(\d+)\s*(k)?/i
  );
  if (rangeMatch && /between|from|\bto\b|-/.test(q)) {
    const min = Number(rangeMatch[1]) * (rangeMatch[2] ? 1000 : 1);
    const max = Number(rangeMatch[3]) * (rangeMatch[4] ? 1000 : 1);
    if (min < max) return { minPrice: min, maxPrice: max };
  }

  // Max: "under 20000" / "below 15k"
  const maxMatch = q.match(
    /(?:under|below|less than|within|budget|max|upto|up to)\s*(?:₹|rs\.?|inr)?\s*(\d+)\s*(k)?/i
  );
  if (maxMatch) {
    return { minPrice: null, maxPrice: Number(maxMatch[1]) * (maxMatch[2] ? 1000 : 1) };
  }

  return { minPrice: null, maxPrice: null };
}

function extractMinRating(query) {
  const match = query.match(/(\d(?:\.\d)?)\s*(?:\+|plus|★|star|stars|and above|above)/i);
  if (match) {
    const val = Number(match[1]);
    if (val >= 1 && val <= 5) return val;
  }
  if (/top rated|best rated|highest rated/i.test(query)) return 4.4;
  return null;
}

/**
 * Generates an AI Review Digest (Pros / Cons / Best For) for a product.
 */
export function generateReviewDigest(product) {
  if (!product) return null;
  const bestForList = (product.useCases || [])
    .map((u) => u.charAt(0).toUpperCase() + u.slice(1))
    .join(', ');
  return {
    pros: product.pros || ['Great customer ratings', 'Strong value for money'],
    cons: product.cons || ['Limited stock during sale events'],
    bestFor: bestForList || product.category,
    summary: `Rated ${product.rating.toFixed(1)}★ by ${product.reviewCount.toLocaleString(
      'en-IN'
    )} shoppers. Strong pick in ${product.category} at ${product.discount}% off.`,
  };
}

/**
 * Analyzes cart items, computes a Value Score (0-100), and suggests Smart Swaps.
 */
export function optimizeCart(cartItems = []) {
  if (!cartItems.length) {
    return { valueScore: 0, potentialSavings: 0, swaps: [], tip: 'Add items to optimize your cart.' };
  }

  const avgDiscount =
    cartItems.reduce((sum, i) => sum + i.discount, 0) / cartItems.length;
  const avgRating =
    cartItems.reduce((sum, i) => sum + i.rating, 0) / cartItems.length;
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const swaps = [];
  let potentialSavings = 0;

  for (const item of cartItems) {
    if (item.budgetAltId) {
      const alt = PRODUCTS.find((p) => p.id === item.budgetAltId);
      if (alt && alt.price < item.price) {
        const savePerUnit = item.price - alt.price;
        swaps.push({
          original: item,
          alternative: alt,
          savings: savePerUnit * item.qty,
          reason: `Save ${formatINR(savePerUnit)} per unit with ${alt.rating}★ rating & ${alt.discount}% off.`,
        });
        potentialSavings += savePerUnit * item.qty;
      }
    }
  }

  const freeDeliveryBonus = subtotal >= 499 ? 10 : 0;
  const rawScore = Math.round(avgRating * 14 + avgDiscount * 0.65 + freeDeliveryBonus);
  const valueScore = Math.min(99, Math.max(52, rawScore));

  let tip =
    subtotal < 499
      ? `Add ${formatINR(499 - subtotal)} more to unlock FREE delivery (save ₹40).`
      : swaps.length > 0
      ? `You can save ${formatINR(potentialSavings)} right now with ${swaps.length} smart swap${
          swaps.length > 1 ? 's' : ''
        }.`
      : 'Awesome cart! You already have strong ratings, discounts, and FREE delivery.';

  return { valueScore, potentialSavings, swaps, tip };
}

/**
 * Generates an AI Verdict comparing 2-3 products side-by-side.
 */
export function generateComparisonVerdict(items = []) {
  if (items.length < 2) return null;
  const bestBudget = [...items].sort((a, b) => a.price - b.price)[0];
  const bestRated = [...items].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)[0];
  const bestValue = [...items].sort((a, b) => b.discount * b.rating - a.discount * a.rating)[0];

  return {
    bestBudget,
    bestRated,
    bestValue,
    summary: `Pick **${bestValue.brand}** for overall value (${bestValue.discount}% off), **${bestRated.brand}** for top-rated specs (${bestRated.rating}★), or **${bestBudget.brand}** to save the most (${formatINR(bestBudget.price)}).`,
  };
}

/**
 * Smart Natural-Language Product Matcher
 */
export function searchByNaturalLanguage(query, allProducts = PRODUCTS) {
  const q = query.toLowerCase();
  const { minPrice, maxPrice } = parsePriceBounds(q);
  const minRating = extractMinRating(q);

  const keywordGroups = [
    { match: /phone|mobile|smartphone|5g|iphone|redmi|realme|samsung|oneplus|poco/i, filter: (p) => p.category === 'Mobiles' },
    { match: /laptop|macbook|hp|lenovo|coding|programming/i, filter: (p) => p.category === 'Laptops' },
    { match: /earbud|tws|headphone|audio|anc|boat|sony/i, filter: (p) => p.tags.includes('audio') },
    { match: /shoe|sneaker|running|footwear|nike|adidas|puma/i, filter: (p) => p.tags.includes('shoes') },
    { match: /watch|smartwatch|fossil|titan|noise/i, filter: (p) => p.tags.includes('watch') },
    { match: /tv|television|lg/i, filter: (p) => p.tags.includes('tv') },
    { match: /kitchen|air fryer|mixer|philips|prestige|appliance/i, filter: (p) => p.category === 'Appliances' },
    { match: /chair|lamp|furniture|decor|home|wakefit/i, filter: (p) => p.category === 'Home & Furniture' },
    { match: /tea|coffee|grocery/i, filter: (p) => p.category === 'Grocery' },
    { match: /beauty|skin|serum|minimalist/i, filter: (p) => p.category === 'Beauty' },
  ];

  let results = [...allProducts];
  const matched = [];

  for (const group of keywordGroups) {
    if (group.match.test(q)) {
      results = results.filter(group.filter);
      matched.push('category');
      break;
    }
  }

  const useCases = ['gaming', 'coding', 'gym', 'office', 'travel', 'college', 'budget', 'camera'];
  const activeUseCase = useCases.find((u) => q.includes(u));
  if (activeUseCase) {
    const ucFiltered = results.filter(
      (p) => (p.useCases || []).includes(activeUseCase) || p.tags.includes(activeUseCase)
    );
    if (ucFiltered.length) {
      results = ucFiltered;
      matched.push(activeUseCase);
    }
  }

  if (minPrice !== null) {
    results = results.filter((p) => p.price >= minPrice);
    matched.push(`≥ ${formatINR(minPrice)}`);
  }
  if (maxPrice !== null) {
    results = results.filter((p) => p.price <= maxPrice);
    matched.push(`≤ ${formatINR(maxPrice)}`);
  }
  if (minRating !== null) {
    results = results.filter((p) => p.rating >= minRating);
    matched.push(`${minRating}★+`);
  }

  results.sort((a, b) => b.rating - a.rating || b.discount - a.discount);
  return { results, matched };
}

function localRespond(userQuery, cartItems = [], focusProduct = null) {
  const q = userQuery.toLowerCase();

  // 1. Starter Kit / Bundle Builder
  if (/starter kit|bundle|college kit|kit under/i.test(q)) {
    const { maxPrice } = parsePriceBounds(q);
    const budget = maxPrice || 5000;
    const candidates = ['p9', 'p15', 'p19', 'p24', 'p23']
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
    const bundle = [];
    let total = 0;
    for (const item of candidates) {
      if (total + item.price <= budget) {
        bundle.push(item);
        total += item.price;
      }
    }
    return {
      text: `Here’s a curated College Starter Kit totaling ${formatINR(total)} (within your ${formatINR(budget)} budget):`,
      products: bundle.length ? bundle : candidates.slice(0, 3),
    };
  }

  // 2. Analyze / Optimize Cart
  if (/analyze\s*(my\s*)?cart|optimize|save money|summarize\s*(my\s*)?cart|my cart/i.test(q)) {
    if (!cartItems.length) {
      return {
        text: 'Your cart is empty right now. Add a couple of items and I’ll calculate your Value Score and find Smart Swaps to save you money!',
        products: [...PRODUCTS].sort((a, b) => b.discount - a.discount).slice(0, 3),
      };
    }
    const analysis = optimizeCart(cartItems);
    const total = cartItems.reduce((s, i) => s + i.price * i.qty, 0);
    const swapLines = analysis.swaps
      .map((s) => `• Swap **${s.original.brand}** → **${s.alternative.brand}** to save ${formatINR(s.savings)}`)
      .join('\n');
    return {
      text: `Cart Value Score: ${analysis.valueScore}/100 • Total: ${formatINR(total)}\n${analysis.tip}${
        swapLines ? `\n\n${swapLines}` : ''
      }`,
      products: analysis.swaps.length
        ? analysis.swaps.map((s) => s.alternative)
        : cartItems.slice(0, 3),
    };
  }

  // 3. Compare top 2 earbuds / products
  if (/compare/i.test(q)) {
    const audio = PRODUCTS.filter((p) => p.tags.includes('earbuds')).slice(0, 2);
    if (/earbud|tws|audio/i.test(q) || cartItems.length < 2) {
      const v = generateComparisonVerdict(audio);
      return {
        text: `Top 2 Earbuds Comparison:\n• ${audio[0].name} — ${formatINR(audio[0].price)} (${audio[0].rating}★)\n• ${audio[1].name} — ${formatINR(audio[1].price)} (${audio[1].rating}★)\n\nVerdict: ${v.bestBudget.brand} wins on budget, ${v.bestRated.brand} wins on ANC & sound.`,
        products: audio,
      };
    }
    const pair = cartItems.slice(0, 2);
    const v = generateComparisonVerdict(pair);
    return {
      text: `Comparing two items from your cart:\nVerdict: ${v.bestBudget.brand} saves the most (${formatINR(v.bestBudget.price)}), while ${v.bestRated.brand} has the highest rating (${v.bestRated.rating}★).`,
      products: pair,
    };
  }

  // 4. Context-aware question about a specific product
  if (focusProduct && /this product|should i buy|worth it|pros|cons|tell me about/i.test(q)) {
    const digest = generateReviewDigest(focusProduct);
    return {
      text: `Quick AI take on **${focusProduct.name}**:\n${digest.summary}\nPros: ${digest.pros.slice(0, 2).join(', ')}.\nWatch out: ${digest.cons[0]}.`,
      products: focusProduct.budgetAltId
        ? [focusProduct, PRODUCTS.find((p) => p.id === focusProduct.budgetAltId)].filter(Boolean)
        : [focusProduct],
    };
  }

  // 5. Natural Language Search
  const { results, matched } = searchByNaturalLanguage(q, PRODUCTS);
  if (results.length > 0 && matched.length > 0) {
    return {
      text: `I found ${results.length} smart match${results.length > 1 ? 'es' : ''} (${matched.join(
        ', '
      )}). Here are the top picks:`,
      products: results.slice(0, 4),
    };
  }

  return {
    text: 'Here are today’s highest-value deals on My ShoppingBag. Try asking: "Best phone under ₹20,000", "Build a college starter kit under ₹5,000", or "earbuds between ₹1000 and ₹5000".',
    products: [...PRODUCTS].sort((a, b) => b.discount - a.discount).slice(0, 3),
  };
}

export async function askShoppingAssistant(userQuery, cartItems = [], focusProduct = null) {
  const local = localRespond(userQuery, cartItems, focusProduct);

  if (!GEMINI_API_KEY) {
    await new Promise((r) => setTimeout(r, 380));
    return { ...local, source: 'local' };
  }

  try {
    const productContext = local.products
      .map((p) => `${p.name} (${formatINR(p.price)}, ${p.discount}% off, ${p.rating}★)`)
      .join('; ');
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are the concise AI Shopping Copilot for "My ShoppingBag". User asked: "${userQuery}". Top catalog matches: ${productContext}. Cart items: ${cartItems.length}. Reply in 2-3 friendly sentences in INR.`,
                },
              ],
            },
          ],
        }),
      }
    );
    if (!res.ok) throw new Error('Gemini API error');
    const data = await res.json();
    const llmText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return { text: llmText || local.text, products: local.products, source: 'gemini' };
  } catch {
    return { ...local, source: 'local' };
  }
}
