'use client';

import { useEffect } from 'react';
import { useGeoStore } from '@/store/geoStore';
import { FALLBACK_RATES } from '@/lib/currency';

const GEO_CACHE_KEY = 'idp_geo';
const GEO_CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

export function useGeo() {
  const { setGeo, setRates } = useGeoStore();

  useEffect(() => {
    async function init() {
      // 1. Check localStorage cache
      try {
        const cached = localStorage.getItem(GEO_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.fetchedAt < GEO_CACHE_TTL) {
            setGeo({
              country: parsed.country_code,
              countryName: parsed.country_name,
              currency: parsed.currency,
              symbol: parsed.symbol,
              language: parsed.language,
              nativeCurrency: parsed.nativeCurrency || parsed.currency,
              nativeSymbol: parsed.nativeSymbol || parsed.symbol,
            });
            // Fetch rates in background even if geo is cached
            fetchAndSetRates(parsed.currency, setRates);
            return;
          }
        }
      } catch {
        // Ignore localStorage errors
      }

      // 2. Fetch fresh geo from our API
      try {
        const res = await fetch('/api/geo', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setGeo({
            country: data.country_code,
            countryName: data.country_name,
            currency: data.currency,
            symbol: data.symbol,
            language: data.language,
            nativeCurrency: data.currency,
            nativeSymbol: data.symbol,
          });
          // Cache to localStorage
          localStorage.setItem(
            GEO_CACHE_KEY,
            JSON.stringify({ ...data, nativeCurrency: data.currency, nativeSymbol: data.symbol, fetchedAt: Date.now() })
          );
          fetchAndSetRates(data.currency, setRates);
        }
      } catch {
        // Geo API failed — use defaults, set fallback rates
        setRates(FALLBACK_RATES);
      }
    }

    init();
  }, [setGeo, setRates]);
}

async function fetchAndSetRates(
  currency: string,
  setRates: (rates: Record<string, number>) => void
) {
  try {
    const res = await fetch('/api/geo/rates', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      setRates(data.rates ?? FALLBACK_RATES);
    } else {
      setRates(FALLBACK_RATES);
    }
  } catch {
    setRates(FALLBACK_RATES);
  }
}
