'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ExchangeRates } from '@/lib/currency';

interface GeoState {
  country: string;
  countryName: string;
  currency: string;
  symbol: string;
  language: string;
  nativeCurrency: string | null;
  nativeSymbol: string | null;
  exchangeRates: ExchangeRates | null;
  setGeo: (geo: {
    country?: string;
    countryName?: string;
    currency?: string;
    symbol?: string;
    language?: string;
    nativeCurrency?: string;
    nativeSymbol?: string;
  }) => void;
  setRates: (rates: ExchangeRates) => void;
}

export const useGeoStore = create<GeoState>()(
  persist(
    (set) => ({
      country: 'US',
      countryName: 'United States',
      currency: 'USD',
      symbol: '$',
      language: 'en',
      nativeCurrency: null,
      nativeSymbol: null,
      exchangeRates: null,
      setGeo: (geo) => set((state) => {
        const nextState = { ...state, ...geo };
        if (typeof window !== 'undefined') {
          try {
            const cached = localStorage.getItem('idp_geo');
            const parsed = cached ? JSON.parse(cached) : {};
            localStorage.setItem(
              'idp_geo',
              JSON.stringify({
                ...parsed,
                country_code: nextState.country,
                country_name: nextState.countryName,
                currency: nextState.currency,
                symbol: nextState.symbol,
                language: nextState.language,
                nativeCurrency: nextState.nativeCurrency,
                nativeSymbol: nextState.nativeSymbol,
                fetchedAt: Date.now(),
              })
            );
          } catch (e) {
            // ignore errors
          }
        }
        return nextState;
      }),
      setRates: (rates) => set({ exchangeRates: rates }),
    }),
    { name: 'idp-geo' }
  )
);
