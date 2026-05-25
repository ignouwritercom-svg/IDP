import { prisma } from "@/lib/prisma";
import { CountriesClient } from "@/components/admin/CountriesClient";

export default async function AdminCountriesPage() {
  const countries = await prisma.country.findMany({
    orderBy: { name: "asc" },
  });

  return <CountriesClient countries={countries} />;
}
