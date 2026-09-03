import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    const countryCount = await prisma.country.count();
    console.log('Country count in DB:', countryCount);
    
    const destCount = await prisma.destinationPage.count();
    console.log('DestinationPage count in DB:', destCount);
    
    const countries = await prisma.country.findMany({
      select: { name: true, slug: true },
      orderBy: { name: 'asc' }
    });
    console.log('DB Country names:', JSON.stringify(countries.map(c => c.name)));

    const destPages = await prisma.destinationPage.findMany({
      select: { country: true, pageType: true }
    });
    const destCountries = Array.from(new Set(destPages.map(d => d.country)));
    console.log('DB DestinationPage distinct countries count:', destCountries.length);
  } catch (e) {
    console.error('DB Error:', e);
  } finally {
    await prisma.$disconnect();
  }
}

main();
