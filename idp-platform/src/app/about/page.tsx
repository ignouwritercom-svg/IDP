import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import {
  ShieldCheck,
  Zap,
  Lock,
  MessageSquare,
  Globe,
  Scale,
  Phone,
  Mail,
  Award,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  BookOpen,
  FileText
} from "lucide-react";

export const metadata = {
  title: "About Us — Driving International Association",
  description: "Learn about Driving International Association — the fastest way to get your IDP online.",
};

export default function AboutPage() {
  return (
    <main className="flex-1 flex flex-col bg-bg-custom">
      <Header />

      {/* Hero Section */}
      <section className="hero-gradient pt-24 pb-32 px-4 text-center text-white relative">
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="glass-pill inline-flex items-center gap-2 px-4.5 py-1.5 rounded-full mb-6 uppercase tracking-wider text-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            A Global IDP Assistance Organisation
          </div>
          
          <h1 className="font-sora text-4xl md:text-5xl lg:text-6xl font-black mb-6 leading-tight tracking-tight">
            Driving Your Global Journey <br />
            with <span className="text-[#FFD700]">Confidence</span>
          </h1>
          
          <p className="text-white/90 text-base md:text-lg max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            Driving International Association is a private international organisation dedicated to making global driving accessibility a reality. We provide fast, reliable International Driving Permit (IDP) assistance and multilingual driving documentation services to travellers worldwide.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 px-4 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left: Text Content */}
          <div className="space-y-6">
            <span className="eyebrow-pill">Our Mission</span>
            
            <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
              Making Global Driving <br />
              <em className="text-blue not-italic">Accessible to Everyone</em>
            </h2>
            
            <p className="text-slate-700 leading-relaxed text-sm md:text-base">
              At Driving International Association, our mission is straightforward: to ensure that every traveller who needs to drive abroad can do so with complete confidence, legal clarity, and without administrative difficulty.
            </p>
            
            <p className="text-slate-700 leading-relaxed text-sm md:text-base">
              We believe that international mobility should be simple. Language barriers, unfamiliar documentation requirements, and complex rental counter procedures should never stand between a traveller and their destination. We exist to eliminate those barriers.
            </p>
            
            <p className="text-slate-700 leading-relaxed text-sm md:text-base">
              Through our International Driving Permit (IDP) assistance services, we provide a globally recognised multilingual travel document that allows holders to drive and rent vehicles at all major international car rental agencies in 189+ countries — all through a fast, fully online application process.
            </p>
          </div>

          {/* Right: Global Reach Stats Card */}
          <div className="bg-gradient-to-br from-[#001A66] to-[#0033CC] rounded-3xl p-8 md:p-10 text-white shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="font-sora text-xs font-black uppercase tracking-wider text-white/60 mb-6">
              Our Global Reach &amp; Scale
            </div>
            
            <div className="grid grid-cols-2 gap-6 md:gap-8">
              <div>
                <div className="font-sora text-4xl md:text-5xl font-black text-[#FFD700] leading-none">
                  189<span className="text-lg md:text-2xl font-bold">+</span>
                </div>
                <div className="text-xs md:text-sm text-white/80 font-bold mt-2">Countries Recognised</div>
              </div>
              
              <div>
                <div className="font-sora text-4xl md:text-5xl font-black text-[#FFD700] leading-none">
                  50K<span className="text-lg md:text-2xl font-bold">+</span>
                </div>
                <div className="text-xs md:text-sm text-white/80 font-bold mt-2">IDPs Issued</div>
              </div>
              
              <div>
                <div className="font-sora text-4xl md:text-5xl font-black text-[#FFD700] leading-none">
                  8<span className="text-lg md:text-xl font-bold"> min</span>
                </div>
                <div className="text-xs md:text-sm text-white/80 font-bold mt-2">Avg. Application</div>
              </div>
              
              <div>
                <div className="font-sora text-4xl md:text-5xl font-black text-[#FFD700] leading-none">
                  24/7
                </div>
                <div className="text-xs md:text-sm text-white/80 font-bold mt-2">Support Available</div>
              </div>
            </div>

            {/* Guarantee Callout Box */}
            <div className="mt-8 bg-white/10 border border-white/15 rounded-2xl p-5 text-sm leading-relaxed text-white/90 shadow-inner">
              <strong className="text-[#FFD700] flex items-center gap-1.5 mb-1.5 font-black text-sm">
                🛡️ Our Guarantee:
              </strong>
              If your IDP is not accepted anywhere in the world, we offer a 100% full refund — no questions asked.
            </div>
          </div>

        </div>
      </section>

      {/* Dual Association Section */}
      <section className="bg-slate-50 border-y border-slate-200/60 py-20 px-4 w-full">
        <div className="max-w-6xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
            <span className="eyebrow-pill">Our Partnerships</span>
            <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
              Two Global Associations. <br className="hidden md:block" />
              <em className="text-blue not-italic">One Shared Purpose.</em>
            </h2>
            <p className="text-slate-500 text-sm md:text-base leading-relaxed">
              Our IDP services are delivered through a joint operational framework between two internationally active private associations, combining global reach with specialist expertise in driving documentation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Card 1: DIA */}
            <div className="bg-gradient-to-br from-[#001A66] to-[#0044dd] rounded-3xl p-8 md:p-10 text-white shadow-lg relative overflow-hidden flex flex-col justify-between group hover:shadow-xl hover:shadow-blue-900/10 transition-all duration-300">
              <div>
                <div className="inline-block bg-white/15 border border-white/20 text-white/95 text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full mb-6">
                  🌐 International Private Association
                </div>
                <h3 className="font-sora text-2xl font-black text-[#FFD700] mb-4 leading-tight">
                  Driving International <br /> Association
                </h3>
                <p className="text-white/80 text-sm leading-relaxed mb-6">
                  Driving International Association (DIA) is the primary service brand and the registered name under which our International Driving Permit assistance services are delivered globally. DIA focuses on providing fast, reliable, and widely recognised IDP documentation to travellers worldwide.
                </p>
              </div>
              
              <ul className="space-y-3.5 border-t border-white/10 pt-6">
                {[
                  "Primary IDP issuance and documentation services",
                  "Global IDP acceptance and rental agency partnerships",
                  "NFC Smart Kit and Digital IDP delivery",
                  "Road safety education and global driving accessibility",
                  "Trademark registered brand — Application No. 7625715",
                  "Copyright registered logo — Diary No. AT-15238/2026-CO"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-white/90">
                    <span className="text-green-400 font-black mt-0.5">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Card 2: CIA */}
            <div className="bg-gradient-to-br from-[#0a4a2e] to-[#16803d] rounded-3xl p-8 md:p-10 text-white shadow-lg relative overflow-hidden flex flex-col justify-between group hover:shadow-xl hover:shadow-green-900/10 transition-all duration-300">
              <div>
                <div className="inline-block bg-white/15 border border-white/20 text-white/95 text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full mb-6">
                  🌿 International Private Association
                </div>
                <h3 className="font-sora text-2xl font-black text-[#FFD700] mb-4 leading-tight">
                  Conduccion International <br /> Association
                </h3>
                <p className="text-white/80 text-sm leading-relaxed mb-6">
                  Conduccion International Association is our partner organisation with operational expertise across international driving documentation, multilingual translation standards, and cross-border road compliance. &quot;Conduccion&quot; — the international term for driving and road conduct — reflects our commitment to universal driving accessibility.
                </p>
              </div>

              <ul className="space-y-3.5 border-t border-white/10 pt-6">
                {[
                  "International driving documentation expertise",
                  "Multilingual translation and documentation standards",
                  "Cross-border road compliance and driver guidance",
                  "Global partner network and outreach programmes",
                  "Road safety awareness and driver education campaigns",
                  "International travel documentation advisory services"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-white/90">
                    <span className="text-green-400 font-black mt-0.5">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Collaborative Framework Banner */}
          <div className="bg-blue-50/50 border-2 border-blue-100/50 rounded-2xl p-6 md:p-8 max-w-4xl mx-auto mt-12 text-center shadow-sm">
            <h3 className="font-sora text-lg font-black text-navy mb-2 flex items-center justify-center gap-1.5">
              <span>🤝</span> Joint Operational Framework
            </h3>
            <p className="text-slate-600 text-xs md:text-sm leading-relaxed max-w-2xl mx-auto">
              Driving International Association and Conduccion International Association operate under a collaborative joint framework. Together, we combine our respective expertise in global driving documentation, road safety, and international travel assistance to deliver the most comprehensive and widely recognised IDP service available to travellers worldwide. Our shared goal: making international driving simple, fast, and accessible for every traveller.
            </p>
          </div>

        </div>
      </section>

      {/* Core Values Section */}
      <section className="py-20 px-4 max-w-6xl mx-auto w-full">
        
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <span className="eyebrow-pill">Our Values</span>
          <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
            What We Stand For
          </h2>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed">
            Every aspect of our service is guided by a core set of principles that put travellers first.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: <Zap className="w-6 h-6 text-blue" />,
              title: "Speed & Convenience",
              desc: "We believe your IDP should arrive before you need to pack. Our streamlined online application and fast digital delivery means you receive your document within hours — not days."
            },
            {
              icon: <ShieldCheck className="w-6 h-6 text-blue" />,
              title: "Reliability & Trust",
              desc: "Your IDP is only valuable if it is accepted. We ensure every document we provide meets the requirements of car rental agencies and road authorities in 189+ countries."
            },
            {
              icon: <Lock className="w-6 h-6 text-blue" />,
              title: "Security & Privacy",
              desc: "All applications are processed through SSL-secured, 256-bit encrypted systems. Your personal information is handled with the highest standards of data security and privacy."
            },
            {
              icon: <MessageSquare className="w-6 h-6 text-blue" />,
              title: "Exceptional Support",
              desc: "Travel does not stop at 5pm. Our 24/7 WhatsApp support team is available around the clock to assist with applications, queries and any concerns before or during your journey."
            },
            {
              icon: <Globe className="w-6 h-6 text-blue" />,
              title: "Global Accessibility",
              desc: "Our mission is rooted in the belief that language and documentation barriers should never prevent anyone from driving safely and legally in a foreign country."
            },
            {
              icon: <Award className="w-6 h-6 text-blue" />,
              title: "Transparency",
              desc: "We operate with complete transparency — clear pricing, no hidden charges, and straightforward documentation. What you see is exactly what you receive."
            }
          ].map((val, idx) => (
            <div key={idx} className="feature-card p-6 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-blue/8 rounded-xl flex items-center justify-center mb-5">
                  {val.icon}
                </div>
                <h3 className="font-sora text-base md:text-lg font-black text-navy mb-2.5">
                  {val.title}
                </h3>
                <p className="text-slate-500 text-xs md:text-sm leading-relaxed">
                  {val.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* Services & Objectives Section (MOA Objects) */}
      <section className="bg-slate-50 border-y border-slate-200/60 py-20 px-4 w-full">
        <div className="max-w-6xl mx-auto">
          
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
            <span className="eyebrow-pill">Our Services &amp; Objectives</span>
            <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
              What Driving International Association <br className="hidden md:block" />
              <em className="text-blue not-italic">Does</em>
            </h2>
            <p className="text-slate-500 text-sm md:text-base leading-relaxed">
              Our organisation pursues a clear set of objectives centred on global driving accessibility, road safety, and international travel documentation assistance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                emoji: "🪪",
                title: "International Driving Permit (IDP) Assistance",
                desc: "We provide assistance services for obtaining International Driving Permits — including documentation support, preparation and processing of IDP applications, and multilingual translation of driving authorisation documents for international use."
              },
              {
                emoji: "🌐",
                title: "Global Driving Accessibility",
                desc: "We work to facilitate the translation of domestic driving authorisations into universally understood multilingual formats — enabling drivers to travel freely and safely across international borders with recognised documentation."
              },
              {
                emoji: "🛣️",
                title: "Road Safety Education",
                desc: "We provide guidance on road safety, international traffic rules, and country-specific driving regulations — helping travellers understand the rules of the road before driving in an unfamiliar country."
              },
              {
                emoji: "📋",
                title: "International Travel Documentation",
                desc: "We offer travel-related information and guidance on international documentation requirements — including advisory services for destination-specific driving requirements and documentation compliance for international road travel."
              },
              {
                emoji: "✅",
                title: "Verification & Facilitation",
                desc: "We provide verification and facilitation of driving documentation for international travel — including cross-border driving compliance guidance, consultancy services related to international driving requirements, and document processing support."
              },
              {
                emoji: "💡",
                title: "Driving Education & Awareness",
                desc: "We educate travellers about safe international driving practices, conduct road safety awareness campaigns, and provide practical guidance on driving abroad — including vehicle categories, rental procedures, and destination-specific regulations."
              }
            ].map((obj, idx) => (
              <div key={idx} className="custom-card p-6.5 flex flex-col justify-between">
                <div>
                  <div className="text-3xl mb-4.5">{obj.emoji}</div>
                  <h4 className="font-sora text-sm md:text-base font-black text-navy mb-2 leading-tight">
                    {obj.title}
                  </h4>
                  <p className="text-slate-500 text-xs md:text-sm leading-relaxed">
                    {obj.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Legal & Credentials Section */}
      <section id="legal" className="py-20 px-4 max-w-6xl mx-auto w-full">
        
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <span className="eyebrow-pill">Legal &amp; Credentials</span>
          <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
            Our Legal Foundation &amp; <br />
            <em className="text-blue not-italic">Registered Credentials</em>
          </h2>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed">
            Driving International Association operates with full commitment to transparency, legal compliance, and the highest standards of service integrity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Trademark Registry Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 flex flex-col justify-between shadow-sm hover:border-blue transition-colors duration-200">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-blue/8 rounded-xl flex items-center justify-center">
                  <Award className="w-5.5 h-5.5 text-blue" />
                </div>
                <h3 className="font-sora text-lg font-black text-navy">™ Trademark Registration</h3>
              </div>
              <p className="text-slate-500 text-xs md:text-sm leading-relaxed mb-6">
                The brand name &quot;Driving International Association&quot; has been submitted for trademark protection with the Office of the Controller General of Patents, Designs &amp; Trade Marks (CGPDTM), Government of India — covering the full scope of our IDP assistance services.
              </p>
              
              <div className="space-y-2.5">
                {[
                  { label: "Application Number", val: "7625715" },
                  { label: "Class 39", val: "Travel Assistance & Documentation Services" },
                  { label: "Class 45", val: "Private Non-Governmental IDP Assistance" },
                  { label: "Application Date", val: "30 March 2026" },
                  { label: "Status", val: "Vienna Codification" }
                ].map((row, idx) => (
                  <div key={idx} className="flex justify-between border-b border-slate-100 pb-2 text-xs">
                    <span className="text-slate-400 font-medium">{row.label}</span>
                    <span className="font-bold text-navy text-right">{row.val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 flex-wrap mt-6">
              <span className="bg-blue-50/70 border border-blue-100/50 text-blue font-bold text-[10px] px-3 py-1 rounded-lg">
                ™ Trademark Applied
              </span>
              <span className="bg-blue-50/70 border border-blue-100/50 text-blue font-bold text-[10px] px-3 py-1 rounded-lg">
                Class 39 &amp; 45
              </span>
            </div>
          </div>

          {/* Copyright Registry Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 flex flex-col justify-between shadow-sm hover:border-blue transition-colors duration-200">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-blue/8 rounded-xl flex items-center justify-center">
                  <FileText className="w-5.5 h-5.5 text-blue" />
                </div>
                <h3 className="font-sora text-lg font-black text-navy">© Copyright Registration</h3>
              </div>
              <p className="text-slate-500 text-xs md:text-sm leading-relaxed mb-6">
                Our artistic brand identity — the name and logo of &quot;Driving International Association&quot; — has been formally submitted for copyright registration with the Copyright Office, Department for Promotion of Industry &amp; Internal Trade, Government of India.
              </p>

              <div className="space-y-2.5">
                {[
                  { label: "Diary Number", val: "AT-15238/2026-CO" },
                  { label: "Registration Type", val: "Artistic Work" },
                  { label: "Work Title", val: "Driving International Association" },
                  { label: "Submission Date", val: "03 April 2026" },
                  { label: "Filed Through", val: "Authorised Legal Representative" }
                ].map((row, idx) => (
                  <div key={idx} className="flex justify-between border-b border-slate-100 pb-2 text-xs">
                    <span className="text-slate-400 font-medium">{row.label}</span>
                    <span className="font-bold text-navy text-right">{row.val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 flex-wrap mt-6">
              <span className="bg-blue-50/70 border border-blue-100/50 text-blue font-bold text-[10px] px-3 py-1 rounded-lg">
                © Copyright Filed
              </span>
              <span className="bg-blue-50/70 border border-blue-100/50 text-blue font-bold text-[10px] px-3 py-1 rounded-lg">
                Artistic Work
              </span>
            </div>
          </div>

        </div>

        {/* Detailed Legal Basis Box */}
        <div className="bg-blue-50/50 border border-blue-100 rounded-3xl p-6 md:p-8 max-w-6xl mx-auto mt-10 shadow-inner">
          <h3 className="font-sora text-lg font-black text-navy mb-3 flex items-center gap-1.5">
            <Scale className="w-5 h-5 text-blue" />
            ⚖️ Our Legal Basis for IDP Services
          </h3>
          <p className="text-slate-700 text-xs md:text-sm leading-relaxed mb-4">
            The International Driving Permits provided by Driving International Association are issued in accordance with the principles of the <strong>United Nations Geneva Convention on Road Traffic, 1949</strong>, and the <strong>Vienna Convention on Road Traffic, 1968</strong>, which authorise the issuance of IDPs by competent associations duly authorised under Article 41. As a duly authorised private association, we provide internationally recognised multilingual IDP documents that serve as translations of domestic driving authorisations.
          </p>
          <p className="text-slate-700 text-xs md:text-sm leading-relaxed">
            All services provided by Driving International Association are delivered as <strong>private, non-governmental assistance services</strong> — as described under our trademark application (Class 45: providing assistance services for obtaining International Driving Permits; documentation support services; preparation and processing of IDP applications; consultancy services relating to international driving requirements; all the aforesaid services being provided as private, non-governmental assistance services). We are not affiliated with, endorsed by, or connected to any government authority, road transport department, or licensing body.
          </p>
        </div>

      </section>

      {/* Contact Section */}
      <section className="bg-slate-50 border-t border-slate-200/60 py-20 px-4 w-full">
        <div className="max-w-4xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-4">
            <span className="eyebrow-pill">Get in Touch</span>
            <h2 className="font-sora text-3xl md:text-4xl font-black text-navy leading-tight">
              Contact <em className="text-blue not-italic">Driving International Association</em>
            </h2>
            <p className="text-slate-500 text-sm leading-relaxed">
              Our team is available 24/7 to assist with IDP applications, order status checks, and global driving documentation queries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* WhatsApp Contact */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6.5 text-center flex flex-col justify-between items-center group hover:border-[#25D366] transition-colors duration-200 shadow-sm">
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 bg-[#25D366]/10 rounded-full flex items-center justify-center mb-4">
                  <MessageSquare className="w-7 h-7 text-[#25D366]" />
                </div>
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                  WhatsApp Support (24/7)
                </div>
                <div className="font-sora text-lg md:text-xl font-black text-navy mb-2">
                  +66 934 531 077
                </div>
                <p className="text-slate-500 text-xs leading-relaxed max-w-[240px] mb-6">
                  Chat around the clock for immediate IDP application help or tracking updates.
                </p>
              </div>
              <Link
                href="https://wa.me/66934531077"
                target="_blank"
                className="bg-[#25D366] hover:bg-[#128C7E] text-white font-bold text-xs md:text-sm py-3 px-6 rounded-xl flex items-center gap-2 transition-colors duration-200 cursor-pointer shadow-md shadow-[#25D366]/10"
              >
                <MessageSquare className="w-4 h-4" />
                Chat on WhatsApp
              </Link>
            </div>

            {/* Email Contact */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6.5 text-center flex flex-col justify-between items-center group hover:border-blue transition-colors duration-200 shadow-sm">
              <div className="flex flex-col items-center">
                <div className="w-14 h-14 bg-blue/8 rounded-full flex items-center justify-center mb-4">
                  <Mail className="w-7 h-7 text-blue" />
                </div>
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                  Email Support
                </div>
                <div className="font-sora text-sm md:text-base font-black text-navy mb-2 truncate max-w-full">
                  support@drivinginternationalassociation.com
                </div>
                <p className="text-slate-500 text-xs leading-relaxed max-w-[240px] mb-6">
                  For official inquiries, bulk/partner programs, and application modifications.
                </p>
              </div>
              <Link
                href="mailto:support@drivinginternationalassociation.com"
                className="bg-blue hover:bg-navy text-white font-bold text-xs md:text-sm py-3 px-6 rounded-xl flex items-center gap-2 transition-colors duration-200 cursor-pointer shadow-md shadow-blue/10"
              >
                <Mail className="w-4 h-4" />
                Send Email Enquiry
              </Link>
            </div>

          </div>

          {/* Bottom Secure Online Portal Box */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 text-center mt-6 shadow-sm">
            <h3 className="font-sora text-sm md:text-base font-black text-navy mb-2 flex items-center justify-center gap-1.5">
              <Globe className="w-4 h-4 text-blue" /> Secure Online Portal
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed max-w-lg mx-auto mb-5">
              Apply for your International Driving Permit, upload documents, and download your verified Digital permit instantly through our encrypted web server.
            </p>
            <Link
              href="/apply"
              className="bg-green hover:bg-green-600 text-white font-black text-xs md:text-sm py-3 px-6 rounded-xl inline-flex items-center gap-2 transition-colors shadow-md shadow-green/20"
            >
              Apply for IDP Online <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

        </div>
      </section>

      {/* Hero CTA Block at the bottom */}
      <section className="bg-gradient-to-br from-[#001A66] to-[#0033CC] text-white py-20 px-4 text-center relative overflow-hidden w-full">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_80%)] pointer-events-none" />
        <div className="max-w-2xl mx-auto relative z-10 space-y-6">
          <h2 className="font-sora text-3xl md:text-4xl lg:text-5xl font-black leading-tight">
            Ready to Drive <br className="hidden md:block" />
            <em className="text-[#FFD700] not-italic">Abroad with Confidence?</em>
          </h2>
          <p className="text-white/80 text-sm md:text-base max-w-lg mx-auto leading-relaxed">
            Apply for your International Driving Permit online today. Fast delivery, recognised in 189+ countries, and backed by our 100% money-back guarantee.
          </p>
          <Link
            href="/apply"
            className="bg-green hover:bg-green-600 text-white font-black text-sm md:text-base py-4.5 px-8.5 rounded-2xl shadow-xl shadow-green-500/35 hover:-translate-y-0.5 transition-all inline-block"
          >
            Apply for IDP Now <span className="ml-1">→</span>
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
