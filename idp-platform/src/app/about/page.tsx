import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import Link from "next/link";

export const metadata = {
  title: "About Us — Driving International Association",
  description: "Learn about Driving International Association — the fastest way to get your IDP online.",
};

const stats = [
  { value: "150,000+", label: "IDPs Issued" },
  { value: "150+", label: "Countries Covered" },
  { value: "4.9/5", label: "Customer Rating" },
  { value: "99.9%", label: "Acceptance Rate" },
];

const values = [
  { icon: "⚡", title: "Speed", desc: "Digital IDPs issued within 2–4 hours. No bureaucracy, no waiting weeks." },
  { icon: "🛡️", title: "Trust", desc: "100% money-back guarantee. If not accepted anywhere, we refund in full." },
  { icon: "🌍", title: "Global", desc: "Recognized in 150+ countries under Geneva 1949 and Vienna 1968 conventions." },
  { icon: "🔒", title: "Security", desc: "QR verification on every IDP. Rental companies and police can verify instantly." },
];

export default function AboutPage() {
  return (
    <main className="flex-1 flex flex-col">
      <Header />

      {/* Hero */}
      <section className="hero-gradient pt-20 pb-36 px-4 text-center">
        <span className="glass-pill inline-flex px-4 py-1.5 rounded-full mb-6 text-white uppercase tracking-widest">
          Our Story
        </span>
        <h1 className="font-sora text-4xl md:text-5xl font-black text-white mb-4">
          Driving International <em className="text-gold not-italic">Association</em>
        </h1>
        <p className="text-white/80 text-lg max-w-2xl mx-auto">
          We&apos;re a team of travelers, lawyers, and engineers who got tired of the slow, confusing process of getting an IDP — so we built a better way.
        </p>
      </section>

      <div className="max-w-5xl mx-auto px-4 -mt-16 pb-20 w-full space-y-16">
        {/* Stats */}
        <div className="bg-white border border-border-custom rounded-3xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="font-sora font-black text-3xl text-navy mb-1">{value}</div>
              <div className="text-xs font-bold text-muted uppercase tracking-wider">{label}</div>
            </div>
          ))}
        </div>

        {/* Mission */}
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="eyebrow-pill mb-4">Our Mission</span>
            <h2 className="section-heading mt-3 mb-4 text-3xl">Making international driving <em>accessible to everyone</em></h2>
            <p className="text-muted leading-relaxed mb-4">
              The International Driving Permit is a legal requirement in most countries when driving with a foreign license. Yet for years, obtaining one meant visiting government offices, waiting weeks, and paying inflated fees.
            </p>
            <p className="text-muted leading-relaxed mb-6">
              We changed that. Our platform lets you apply online in 5 minutes, upload your documents, pay securely, and receive your IDP digitally within hours — or have a physical kit shipped to your door.
            </p>
            <Link href="/apply" className="btn-primary px-8 py-3 inline-block">
              Apply Now →
            </Link>
          </div>
          <div className="bg-navy rounded-3xl p-8 text-white space-y-4">
            <h3 className="font-sora font-black text-lg mb-2">Legal Basis</h3>
            <p className="text-white/70 text-sm leading-relaxed">
              Our IDPs are issued in compliance with the <strong className="text-white">1949 Geneva Convention on Road Traffic</strong> and the <strong className="text-white">1968 Vienna Convention on Road Traffic</strong> — the two international treaties that govern IDP recognition globally.
            </p>
            <p className="text-white/70 text-sm leading-relaxed">
              Every IDP carries a unique IDP number, QR verification code, and is valid for up to 3 years from the date of issue.
            </p>
            <div className="border-t border-white/15 pt-4">
              <p className="text-xs text-white/40">An IDP must always be carried alongside the original valid domestic driving license.</p>
            </div>
          </div>
        </div>

        {/* Values */}
        <div>
          <h2 className="section-heading text-center mb-10 text-3xl">Our Values</h2>
          <div className="grid md:grid-cols-4 gap-4">
            {values.map(({ icon, title, desc }) => (
              <div key={title} className="custom-card p-6 text-center">
                <div className="text-4xl mb-4">{icon}</div>
                <h3 className="font-sora font-black text-navy mb-2">{title}</h3>
                <p className="text-muted text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
