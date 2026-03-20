/**
 * Exchange Rate Service
 * Fetches live rates from exchangerate-api.com
 * Caches rates in memory for 1 hour to avoid hitting API limits
 * Base currency: PHP
 */

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

let cache = {
  rates: null,
  fetchedAt: null,
};

const fetchRates = async () => {
  const apiKey = process.env.EXCHANGE_RATE_API_KEY;
  const base = process.env.BASE_CURRENCY || 'PHP';

  if (!apiKey) {
    console.warn('EXCHANGE_RATE_API_KEY not set. Using fallback rates.');
    return getFallbackRates();
  }

  try {
    const res = await fetch(
      `https://v6.exchangerate-api.com/v6/${apiKey}/latest/${base}`
    );
    const data = await res.json();

    if (data.result !== 'success') {
      console.warn('Exchange rate API error:', data['error-type']);
      return getFallbackRates();
    }

    return data.conversion_rates;
  } catch (err) {
    console.warn('Failed to fetch exchange rates:', err.message);
    return getFallbackRates();
  }
};

const getFallbackRates = () => ({
  PHP: 1,
  USD: 0.0175,
  EUR: 0.016,
  GBP: 0.014,
  JPY: 2.65,
  CAD: 0.024,
  AUD: 0.027,
  SGD: 0.024,
  HKD: 0.137,
  CNY: 0.127,
});

const getRates = async () => {
  const now = Date.now();
  if (cache.rates && cache.fetchedAt && now - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.rates;
  }
  const rates = await fetchRates();
  cache = { rates, fetchedAt: now };
  return rates;
};

/**
 * Convert amount from any currency to PHP
 * rates are PHP-based (1 PHP = X foreign)
 * so to convert USD -> PHP: amount / rates[USD]
 */
const toBaseCurrency = async (amount, fromCurrency) => {
  if (!fromCurrency || fromCurrency === 'PHP') return amount;
  const rates = await getRates();
  const rate = rates[fromCurrency];
  if (!rate) return amount;
  return amount / rate;
};

/**
 * Convert PHP to any currency
 */
const fromBaseCurrency = async (amountInPHP, toCurrency) => {
  if (!toCurrency || toCurrency === 'PHP') return amountInPHP;
  const rates = await getRates();
  const rate = rates[toCurrency];
  if (!rate) return amountInPHP;
  return amountInPHP * rate;
};

/**
 * Get rate: 1 unit of currency = X PHP
 */
const getRateToPHP = async (currency) => {
  if (!currency || currency === 'PHP') return 1;
  const rates = await getRates();
  const rate = rates[currency];
  if (!rate) return 1;
  return 1 / rate;
};

export default { getRates, toBaseCurrency, fromBaseCurrency, getRateToPHP };