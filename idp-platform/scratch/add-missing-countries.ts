import { PrismaClient } from '@prisma/client';
import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';

const prisma = new PrismaClient();

const MISSING_COUNTRIES = [
  {
    name: 'Belize',
    slug: 'belize',
    flag: '🇧🇿',
    continent: 'Americas',
    convention: '1949 Geneva Convention',
    drivingSide: 'RIGHT',
    heroImageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=400&q=80',
    notes: 'IDP required for foreign drivers in Belize.'
  },
  {
    name: 'Faroe Islands',
    slug: 'faroe-islands',
    flag: '🇫🇴',
    continent: 'Europe',
    convention: '1968 Vienna Convention',
    drivingSide: 'RIGHT',
    heroImageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400&q=80',
    notes: 'IDP recommended along with your national driving license.'
  },
  {
    name: 'French Polynesia',
    slug: 'french-polynesia',
    flag: '🇵🇫',
    continent: 'Oceania',
    convention: '1968 Vienna Convention',
    drivingSide: 'RIGHT',
    heroImageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80',
    notes: 'IDP recommended for driving in Tahiti and Moorea.'
  },
  {
    name: 'Gambia',
    slug: 'gambia',
    flag: '🇬🇲',
    continent: 'Africa',
    convention: '1949 Geneva Convention',
    drivingSide: 'RIGHT',
    heroImageUrl: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',
    notes: 'IDP required for driving in Gambia.'
  },
  {
    name: 'Kosovo',
    slug: 'kosovo',
    flag: '🇽🇰',
    continent: 'Europe',
    convention: '1968 Vienna Convention',
    drivingSide: 'RIGHT',
    heroImageUrl: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',
    notes: 'IDP recommended for foreign license holders.'
  },
  {
    name: 'Macau',
    slug: 'macau',
    flag: '🇲🇴',
    continent: 'Asia',
    convention: '1949 Geneva Convention',
    drivingSide: 'LEFT',
    heroImageUrl: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=400&q=80',
    notes: 'IDP required for foreign license holders in Macau.'
  },
  {
    name: 'Mauritania',
    slug: 'mauritania',
    flag: '🇲🇷',
    continent: 'Africa',
    convention: '1949 Geneva Convention',
    drivingSide: 'RIGHT',
    heroImageUrl: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',
    notes: 'IDP required for driving in Mauritania.'
  },
  {
    name: 'Nepal',
    slug: 'nepal',
    flag: '🇳🇵',
    continent: 'Asia',
    convention: '1949 Geneva Convention',
    drivingSide: 'LEFT',
    heroImageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=400&q=80',
    notes: 'IDP required for foreign drivers in Nepal.'
  },
  {
    name: 'Suriname',
    slug: 'suriname',
    flag: '🇸🇷',
    continent: 'Americas',
    convention: '1949 Geneva Convention',
    drivingSide: 'LEFT',
    heroImageUrl: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=400&q=80',
    notes: 'IDP required for driving in Suriname.'
  }
];

async function main() {
  console.log('1. Loading country requirements...');
  const reqsData = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'scratch', 'country-requirements.json'), 'utf-8'));

  console.log('2. Upserting 9 missing countries into Prisma `Country` model...');
  for (const c of MISSING_COUNTRIES) {
    const data = reqsData[c.name] || {};
    const isPhysical = !data.digital_accepted;
    const maxVal = data.validity_years && data.validity_years.length > 0
      ? Math.max(...data.validity_years)
      : 3;

    const payload = {
      name: c.name,
      flag: c.flag,
      requiresPhysical: isPhysical,
      maxValidity: maxVal,
      status: 'ACCEPTED',
      isActive: true,
      
      idpValid: data.idp_valid ?? true,
      category: data.category ?? 'STANDARD',
      validityYears: JSON.stringify(data.validity_years ?? [1, 2, 3]),
      format: data.format ?? 'Physical + Digital',
      physicalAccepted: data.physical_accepted ?? true,
      digitalAccepted: data.digital_accepted ?? true,
      alertColor: data.alert_color ?? 'green',
      websiteTitle: data.website_title ?? `IDP for ${c.name}`,
      websiteMessage: data.website_message ?? `International Driving Permit guidelines for ${c.name}`,
      dualConventionLine: data.dual_convention_line ?? null,
      showChat: data.show_chat ?? false,
      notes: c.notes,
      heroImageUrl: c.heroImageUrl
    };

    await prisma.country.upsert({
      where: { slug: c.slug },
      update: payload,
      create: {
        slug: c.slug,
        continent: c.continent,
        convention: c.convention,
        drivingSide: c.drivingSide,
        seoTitle: `International Driving Permit for ${c.name} | DIA`,
        seoDescription: `Apply for an International Driving Permit in ${c.name}. Complete foreign driver information, road rules, speed limits, and requirements.`,
        ...payload,
      },
    });
    console.log(`   ✓ Country upserted: ${c.name} (${c.slug})`);
  }

  console.log('3. Seeding/Upserting Destination Pages from Excel...');
  const excelPath = 'C:\\Users\\ASUS\\Downloads\\DIA Master AllPages 575 (1).xlsx';
  const workbook = XLSX.readFile(excelPath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet) as Record<string, string>[];

  const validRows = rows.filter(row =>
    row['Page URL Slug'] &&
    String(row['Page URL Slug']).startsWith('/')
  );

  console.log(`   Processing ${validRows.length} destination pages from Excel...`);
  let upsertCount = 0;

  for (const row of validRows) {
    const urlPath = String(row['Page URL Slug']).trim();
    const slug = urlPath.replace('/', '');
    const pageType = String(row['Page Type'] ?? '').trim().toLowerCase() === 'hub' ? 'HUB' : 'CITY';

    const linkText = String(row['Internal Link Logic'] ?? '');
    const linkMatches = linkText.match(/\/idp-[a-z-]+/g) ?? [];
    const internalLinks = JSON.stringify([...new Set(linkMatches)]);

    const metaTitle = String(row['Meta Title (≤60 chars)'] ?? row['Meta Title'] ?? '').trim();
    const metaDescription = String(row['Meta Description (≤160 chars)'] ?? row['Meta Description'] ?? '').trim();

    await prisma.destinationPage.upsert({
      where: { slug },
      create: {
        slug,
        urlPath,
        pageType,
        region: String(row['Region'] ?? 'General').trim(),
        country: String(row['Country'] ?? '').trim(),
        cityName: String(row['City / Hub Name'] ?? '').trim(),
        metaTitle,
        metaDescription,
        h1: String(row['H1 Heading'] ?? '').trim(),
        bodyContent: String(row['Main Content Body'] ?? '').trim(),
        insiderTip: String(row['Local Insider Tip'] ?? '').trim(),
        internalLinks,
        disclaimer: String(row['Disclaimer / Compliance Note'] ?? '').trim(),
        isActive: true,
      },
      update: {
        metaTitle,
        metaDescription,
        h1: String(row['H1 Heading'] ?? '').trim(),
        bodyContent: String(row['Main Content Body'] ?? '').trim(),
        insiderTip: String(row['Local Insider Tip'] ?? '').trim(),
        internalLinks,
        isActive: true,
      },
    });
    upsertCount++;
  }

  console.log(`   ✅ Successfully upserted ${upsertCount} destination pages!`);

  const finalCountryCount = await prisma.country.count();
  const finalDestCount = await prisma.destinationPage.count();
  console.log(`\nFinal Database Counts:`);
  console.log(` - Total Countries: ${finalCountryCount}`);
  console.log(` - Total DestinationPages: ${finalDestCount}`);
}

main()
  .catch((e) => {
    console.error('Error during execution:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
