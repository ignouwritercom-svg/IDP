'use client';

import { useEffect } from 'react';
import { useGeoStore } from '@/store/geoStore';
import { FALLBACK_RATES } from '@/lib/currency';

const GEO_CACHE_KEY = 'idp_geo_v2';
const GEO_CACHE_TTL = 1 * 60 * 60 * 1000; // 1 hour

export function useGeo() {
  const { setGeo, setRates } = useGeoStore();

  useEffect(() => {
    async function init() {
      let cachedGeo: any = null;
      // 1. Check localStorage cache for instant display
      try {
        const cached = localStorage.getItem(GEO_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          cachedGeo = parsed;
          setGeo({
            country: parsed.country_code,
            countryName: parsed.country_name,
            currency: parsed.currency,
            symbol: parsed.symbol,
            language: parsed.language,
            nativeCurrency: parsed.nativeCurrency || parsed.currency,
            nativeSymbol: parsed.nativeSymbol || parsed.symbol,
          });
          fetchAndSetRates(parsed.currency, setRates);
          
          // If the cache is extremely fresh (less than 10s), skip background check
          if (Date.now() - parsed.fetchedAt < 10000) {
            return;
          }
        }
      } catch {
        // Ignore localStorage errors
      }

      // 2. Fetch fresh geo from our API in the background
      try {
        const res = await fetch('/api/geo', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          
          // If country code changed (e.g. VPN connected/disconnected), update store
          if (!cachedGeo || cachedGeo.country_code !== data.country_code) {
            setGeo({
              country: data.country_code,
              countryName: data.country_name,
              currency: data.currency,
              symbol: data.symbol,
              language: data.language,
              nativeCurrency: data.currency,
              nativeSymbol: data.symbol,
            });
            fetchAndSetRates(data.currency, setRates);
          }
          
          // Update the cache timestamp and contents
          localStorage.setItem(
            GEO_CACHE_KEY,
            JSON.stringify({ 
              ...data, 
              nativeCurrency: data.currency, 
              nativeSymbol: data.symbol, 
              fetchedAt: Date.now() 
            })
          );
        }
      } catch {
        // Geo API failed — set fallback rates if no cache exists
        if (!cachedGeo) {
          setRates(FALLBACK_RATES);
        }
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
