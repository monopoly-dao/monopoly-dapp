'use client';

import { useEffect, useState } from 'react';

import {
  parseSilverQuote,
  SilverQuote,
  SILVER_REFRESH_MS,
} from '@/lib/silver-spot';

export default function useSilverSpot() {
  const [quote, setQuote] = useState<SilverQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkedAt, setCheckedAt] = useState(0);
  useEffect(() => {
    let active = true;
    let inFlight = false;
    const controller = new AbortController();
    async function refresh() {
      if (inFlight) return;
      inFlight = true;
      try {
        const response = await fetch('/api/silver-spot', {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Unavailable');
        const data = await response.json();
        const value = parseSilverQuote({
          price: data.priceChf,
          exchangeRate: data.chfPerUsd,
          updatedAt: data.updatedAt,
          symbol: 'XAG',
          currency: 'CHF',
        });
        if (active) setQuote(value);
      } catch {
        // Preserve a dated valid quote already displayed during this session.
      } finally {
        inFlight = false;
        if (active) {
          setCheckedAt(Date.now());
          setLoading(false);
        }
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, SILVER_REFRESH_MS);
    // Recalculate the age of the last quote even while a tab is open.
    const clock = window.setInterval(() => setCheckedAt(Date.now()), 60_000);
    function onVisible() {
      if (document.visibilityState === 'visible') void refresh();
    }
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      active = false;
      controller.abort();
      window.clearInterval(timer);
      window.clearInterval(clock);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  return { quote, loading, checkedAt };
}
