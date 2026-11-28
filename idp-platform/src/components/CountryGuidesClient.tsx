"use client";
import { CountryExplorer } from './country-explorer/CountryExplorer';
import type { CountryGuideItem } from '@/lib/countryGuides';
export function CountryGuidesClient({ guides }: { guides: CountryGuideItem[] }) {
  return <div className="dia-countries cg-container" style={{paddingBlock:40}}><CountryExplorer guides={guides}/></div>;
}
