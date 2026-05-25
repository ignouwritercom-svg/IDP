import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CountryList } from "@/components/CountryList";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const countries = await prisma.country.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' }
  });

  return (
    <main className="flex-1 flex flex-col">
      <Header />
      
      {/* Hero Section */}
      <section className="hero-gradient pt-16 pb-28 px-4 text-center">
        <div className="max-w-3xl mx-auto relative z-10">
          <div className="glass-pill inline-flex px-4 py-1.5 rounded-full mb-6 text-white uppercase tracking-widest">
            Recognized in 150+ Countries
          </div>
          <h1 className="font-sora text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 leading-tight">
            International Driving Permit <br className="hidden md:block"/>
            <em className="text-gold not-italic">— By Country</em>
          </h1>
          <p className="text-white/80 text-lg max-w-2xl mx-auto mb-10">
            Find country-specific IDP rules, requirements, and driving tips for every destination worldwide.
          </p>
          
          <div className="flex justify-center gap-4 flex-wrap">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-6 py-3 text-center">
              <div className="text-gold font-black text-2xl">101</div>
              <div className="text-white/70 text-xs font-bold uppercase tracking-wider mt-1">Geneva 1949</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-6 py-3 text-center">
              <div className="text-gold font-black text-2xl">86</div>
              <div className="text-white/70 text-xs font-bold uppercase tracking-wider mt-1">Vienna 1968</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-6 py-3 text-center">
              <div className="text-gold font-black text-2xl">Global</div>
              <div className="text-white/70 text-xs font-bold uppercase tracking-wider mt-1">All Licenses</div>
            </div>
          </div>
        </div>
      </section>

      {/* Country List */}
      <div className="-mt-16 relative z-20">
        <CountryList countries={countries} />
      </div>

      <Footer />
    </main>
  );
}
